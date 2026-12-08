"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, MathUtils, type Group, type ShaderMaterial } from "three";
import { SceneBoundary } from "@/components/scene-boundary";
import { createCoreParticles } from "./jarvis-core-particles";
import type { CoreVoiceSignal } from "./use-twin-voice";
import styles from "./skills.module.css";

export type CorePointer = { x: number; y: number; hovering: boolean };

type CoreProps = {
  mobile: boolean;
  reduced: boolean;
  playing: boolean;
  pointer: RefObject<CorePointer>;
  sound: RefObject<CoreVoiceSignal>;
  onReady: () => void;
  onFailure: () => void;
};

const vertexShader = /* glsl */ `
  attribute vec3 aCloud;
  attribute vec4 aDetail;
  attribute vec4 aOrbit;

  uniform float uTime;
  uniform float uOrbitTime;
  uniform float uMic;
  uniform float uSpeech;
  uniform float uAssembly;
  uniform float uHover;
  uniform float uPixelScale;

  varying vec3 vColor;
  varying float vOpacity;
  varying float vHalo;

  const vec3 amber = vec3(1.0, 0.702, 0.278);
  const vec3 orange = vec3(1.0, 0.549, 0.102);
  const vec3 white = vec3(1.0, 0.906, 0.761);

  vec2 rotate(vec2 xy, float angle) {
    float c = cos(angle), s = sin(angle);
    return vec2(c * xy.x - s * xy.y, s * xy.x + c * xy.y);
  }

  void main() {
    float kind = aDetail.x;
    float seed = aDetail.y;
    float size = aDetail.z;
    float light = aDetail.w;
    float phase = seed * 6.28318;
    float twinkle = 0.5 + 0.5 * sin(phase + uTime * (1.1 + seed * 3.4));
    vec3 point = position;
    vColor = mix(orange, amber, seed);
    vHalo = 0.0;

    if (kind < 0.5) {
      float radius = length(point);
      float heart = 1.0 - smoothstep(0.09, 0.60, radius);
      point.xz = rotate(point.xz, uTime * 0.19);
      point.xy = rotate(point.xy, -uTime * 0.085);
      point *= 1.0 + 0.018 * sin(uTime * 1.8 + radius * 5.0) + uMic * 0.065;
      float scan = exp(-abs(point.y - sin(uTime * 0.75) * 1.08) * 19.0);
      float glint = smoothstep(0.87, 1.0, seed);
      vColor = mix(vColor, white, max(heart * 0.82, glint * 0.54) + scan * 0.13);
      light *= (0.95 + twinkle * 0.34 + scan * 0.23 + glint * 0.38) * (0.84 + 0.16 * point.z);
      light *= 1.0 + uMic * 0.22 + uSpeech * 0.58;
    } else if (kind < 2.5) {
      float angle = position.y + uOrbitTime * aOrbit.w;
      float radius = position.x * (1.0 + uHover * 0.066);
      point = vec3(radius * vec2(cos(angle), sin(angle)), position.z);
      point.yz = rotate(point.yz, aOrbit.x);
      point.xz = rotate(point.xz, aOrbit.y);
      point.xy = rotate(point.xy, aOrbit.z + uOrbitTime * aOrbit.w * 0.075);
      float sweep = pow(0.5 + 0.5 * sin(angle * 2.0 - uTime * 0.98 + aOrbit.z * 3.0), 5.0);
      vColor = mix(vColor, white, sweep * 0.55);
      light *= (0.92 + sweep * 0.52) * (0.87 + 0.10 * point.z);
      if (kind > 1.5) {
        light *= 0.62 + 0.56 * smoothstep(0.37, 0.9, twinkle);
        vColor = mix(vColor, white, 0.46);
      }
    } else if (kind < 3.5) {
      point.xz = rotate(point.xz, uTime * (0.065 + 0.03 * seed));
      point.xy = rotate(point.xy, -uTime * 0.048);
      point += vec3(sin(phase + uTime * 0.57), cos(phase + uTime * 0.42), sin(phase + uTime * 0.68)) * 0.095;
      light *= 0.23 + 0.77 * twinkle * twinkle;
      vColor = mix(vColor, white, twinkle * 0.50);
    } else {
      vHalo = 1.0;
      vColor = size > 80.0 ? orange : white;
      light *= 0.83 + 0.17 * sin(uTime * 1.9 + 1.2) + uHover * 0.27 + uMic * 0.19 + uSpeech * 0.50;
      size *= 1.0 + 0.063 * sin(uTime * 1.9);
    }

    float arrived = smoothstep(seed * 0.38, 0.68 + seed * 0.31, uAssembly);
    point = mix(aCloud, point, arrived);
    vec4 view = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = max(1.0, size * uPixelScale * (8.4 / -view.z) * (1.0 + uHover * twinkle * 0.14));
    vOpacity = light * (0.19 + 0.81 * arrived) * (1.0 + uHover * (0.05 + 0.26 * twinkle));
    if (kind > 3.5) vOpacity *= arrived * arrived;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vOpacity;
  varying float vHalo;

  void main() {
    float radius = length(gl_PointCoord - 0.5) * 2.0;
    if (radius >= 1.0) discard;
    float sprite = exp(-2.7 * radius * radius) * (1.0 - smoothstep(0.55, 1.0, radius));
    if (vHalo > 0.5) sprite *= exp(-2.3 * radius * radius);
    gl_FragColor = vec4(vColor, sprite * vOpacity);
  }
`;

function CorePoints({ mobile, reduced, playing, pointer, sound, onReady, onFailure }: CoreProps) {
  const renderer = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const size = useThree((state) => state.size);
  const group = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const notified = useRef(false);
  const orbitSpeed = useRef(1);
  const particles = useMemo(() => createCoreParticles(mobile ? 4_200 : 18_000), [mobile]);
  const initialUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uOrbitTime: { value: 0 },
    uMic: { value: 0 },
    uSpeech: { value: 0 },
    uAssembly: { value: 0 },
    uHover: { value: 0 },
    uPixelScale: { value: 1 },
  }), []);

  useEffect(() => {
    const canvas = renderer.domElement;
    canvas.addEventListener("webglcontextlost", onFailure);
    return () => canvas.removeEventListener("webglcontextlost", onFailure);
  }, [onFailure, renderer]);

  useEffect(() => {
    if (reduced && playing) invalidate();
  }, [invalidate, playing, reduced, size.height, size.width]);

  useFrame(({ size, viewport }, delta) => {
    if (!material.current || !group.current) return;
    const uniforms = material.current.uniforms as typeof initialUniforms;
    uniforms.uPixelScale.value = viewport.dpr * MathUtils.clamp(size.height / 470, 0.68, 1.17) * (mobile ? 1.51 : 1.10);

    if (reduced) {
      uniforms.uTime.value = 0;
      uniforms.uOrbitTime.value = 0;
      uniforms.uMic.value = 0;
      uniforms.uSpeech.value = 0;
      uniforms.uAssembly.value = 1;
      uniforms.uHover.value = 0;
      group.current.rotation.set(0, 0, 0);
    } else if (playing) {
      const step = Math.min(delta, 0.05);
      uniforms.uTime.value += step;
      const { phase, readMicLevel, lastSpokenBoundary } = sound.current;
      orbitSpeed.current = MathUtils.damp(orbitSpeed.current, phase === "thinking" ? 3.4 : 1, 5.5, step);
      uniforms.uOrbitTime.value += step * orbitSpeed.current;
      const micLevel = phase === "listening" ? (readMicLevel?.() ?? 0) : 0;
      uniforms.uMic.value = MathUtils.damp(uniforms.uMic.value, micLevel, 13, step);
      // Speech synthesis exposes word boundaries but not an audio stream for metering.
      const accent = Math.exp(-(performance.now() - lastSpokenBoundary) / 115);
      const speechPulse = phase === "speaking" ? Math.max(accent, 0.16 + 0.19 * Math.sin(uniforms.uTime.value * 13)) : 0;
      uniforms.uSpeech.value = MathUtils.damp(uniforms.uSpeech.value, speechPulse, 18, step);
      uniforms.uAssembly.value = Math.min(1, uniforms.uAssembly.value + step / 1.48);
      const hovering = !mobile && pointer.current.hovering;
      uniforms.uHover.value = MathUtils.damp(uniforms.uHover.value, Number(hovering), 6.3, step);
      const x = hovering ? pointer.current.x : 0;
      const y = hovering ? pointer.current.y : 0;
      group.current.rotation.x = MathUtils.damp(group.current.rotation.x, -y * 0.30, 5.8, step);
      group.current.rotation.y = MathUtils.damp(group.current.rotation.y, x * 0.38, 5.8, step);
    }

    if (!notified.current) {
      notified.current = true;
      onReady();
    }
  });

  return (
    <group ref={group}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles.positions, 3]} />
          <bufferAttribute attach="attributes-aCloud" args={[particles.cloud, 3]} />
          <bufferAttribute attach="attributes-aDetail" args={[particles.details, 4]} />
          <bufferAttribute attach="attributes-aOrbit" args={[particles.orbits, 4]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={initialUniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          blending={AdditiveBlending}
          transparent
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

export default function JarvisCoreCanvas(props: CoreProps) {
  const { mobile, reduced, playing, onFailure } = props;

  return (
    <div className={styles.coreCanvas}>
      <SceneBoundary onFailure={onFailure}>
        <Canvas
          camera={{ position: [0, 0, 8.4], fov: 32, near: 0.1, far: 20 }}
          dpr={mobile ? [1, 1.25] : [1, 1.5]}
          frameloop={playing ? (reduced ? "demand" : "always") : "never"}
          gl={{ alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }}
        >
          <CorePoints {...props} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
