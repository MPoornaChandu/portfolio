"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  MathUtils,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";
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

export default function JarvisCoreCanvas({
  mobile,
  reduced,
  playing,
  pointer,
  sound,
  onReady,
  onFailure,
}: CoreProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ mobile, reduced, playing });
  stateRef.current = { mobile, reduced, playing };
  const syncLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      });
      renderer.setClearColor(0x000000, 0);
    } catch {
      onFailure();
      return;
    }

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    host.appendChild(canvas);

    function onContextLost(event: Event) {
      event.preventDefault();
      onFailure();
    }
    canvas.addEventListener("webglcontextlost", onContextLost);

    const particles = createCoreParticles(mobile ? 4_200 : 18_000);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(particles.positions, 3));
    geometry.setAttribute("aCloud", new BufferAttribute(particles.cloud, 3));
    geometry.setAttribute("aDetail", new BufferAttribute(particles.details, 4));
    geometry.setAttribute("aOrbit", new BufferAttribute(particles.orbits, 4));

    const uniforms = {
      uTime: { value: 0 },
      uOrbitTime: { value: 0 },
      uMic: { value: 0 },
      uSpeech: { value: 0 },
      uAssembly: { value: 0 },
      uHover: { value: 0 },
      uPixelScale: { value: 1 },
    };

    const material = new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      blending: AdditiveBlending,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });

    const points = new Points(geometry, material);
    points.frustumCulled = false;

    const group = new Group();
    group.add(points);

    const scene = new Scene();
    scene.add(group);

    const camera = new PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 0, 8.4);

    let sizeHeight = 0;
    let currentDpr = 1;
    let frameId = 0;
    let lastTime = performance.now();
    let notified = false;
    let orbitSpeed = 1;

    function updateViewportSize() {
      const rect = host!.getBoundingClientRect();
      const width = Math.round(rect.width);
      sizeHeight = Math.round(rect.height);
      if (!width || !sizeHeight) return;
      const maxDpr = stateRef.current.mobile ? 1.25 : 1.5;
      currentDpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), maxDpr);
      renderer.setPixelRatio(currentDpr);
      renderer.setSize(width, sizeHeight, false);
      camera.aspect = width / sizeHeight;
      camera.updateProjectionMatrix();
    }

    function renderFrame(now: number) {
      if (!sizeHeight) return;
      const { mobile: isMobile, reduced: isReduced, playing: isPlaying } = stateRef.current;
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      uniforms.uPixelScale.value = currentDpr * MathUtils.clamp(sizeHeight / 470, 0.68, 1.17) * (isMobile ? 1.51 : 1.10);

      if (isReduced) {
        uniforms.uTime.value = 0;
        uniforms.uOrbitTime.value = 0;
        uniforms.uMic.value = 0;
        uniforms.uSpeech.value = 0;
        uniforms.uAssembly.value = 1;
        uniforms.uHover.value = 0;
        group.rotation.set(0, 0, 0);
      } else if (isPlaying) {
        uniforms.uTime.value += delta;
        const { phase, readMicLevel, lastSpokenBoundary } = sound.current;
        orbitSpeed = MathUtils.damp(orbitSpeed, phase === "thinking" ? 3.4 : 1, 5.5, delta);
        uniforms.uOrbitTime.value += delta * orbitSpeed;
        const micLevel = phase === "listening" ? (readMicLevel?.() ?? 0) : 0;
        uniforms.uMic.value = MathUtils.damp(uniforms.uMic.value, micLevel, 13, delta);
        const accent = Math.exp(-(performance.now() - lastSpokenBoundary) / 115);
        const speechPulse = phase === "speaking" ? Math.max(accent, 0.16 + 0.19 * Math.sin(uniforms.uTime.value * 13)) : 0;
        uniforms.uSpeech.value = MathUtils.damp(uniforms.uSpeech.value, speechPulse, 18, delta);
        uniforms.uAssembly.value = Math.min(1, uniforms.uAssembly.value + delta / 1.48);
        const hovering = !isMobile && pointer.current.hovering;
        uniforms.uHover.value = MathUtils.damp(uniforms.uHover.value, Number(hovering), 6.3, delta);
        const x = hovering ? pointer.current.x : 0;
        const y = hovering ? pointer.current.y : 0;
        group.rotation.x = MathUtils.damp(group.rotation.x, -y * 0.30, 5.8, delta);
        group.rotation.y = MathUtils.damp(group.rotation.y, x * 0.38, 5.8, delta);
      }

      renderer.render(scene, camera);

      if (!notified) {
        notified = true;
        onReady();
      }
    }

    function loop(now: number) {
      frameId = 0;
      if (!stateRef.current.playing || stateRef.current.reduced) return;
      renderFrame(now);
      frameId = requestAnimationFrame(loop);
    }

    function syncLoop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
      if (!stateRef.current.playing) return;
      lastTime = performance.now();
      if (stateRef.current.reduced) {
        renderFrame(lastTime);
      } else {
        frameId = requestAnimationFrame(loop);
      }
    }

    syncLoopRef.current = syncLoop;
    updateViewportSize();
    const resizeObserver = new ResizeObserver(() => {
      updateViewportSize();
      if (stateRef.current.reduced && stateRef.current.playing) {
        renderFrame(performance.now());
      }
    });
    resizeObserver.observe(host);
    syncLoop();

    return () => {
      syncLoopRef.current = null;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (canvas.parentNode === host) host.removeChild(canvas);
    };
  }, [mobile, onFailure, onReady, pointer, sound]);

  useEffect(() => {
    syncLoopRef.current?.();
  }, [playing, reduced, mobile]);

  return <div ref={hostRef} className={styles.coreCanvas} />;
}
