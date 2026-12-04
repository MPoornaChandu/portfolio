"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Vector2, type ShaderMaterial } from "three";
import { samplePortrait } from "./sample-portrait";

export type PortraitMotion = { dissolve: number; started: boolean };

type ParticleCanvasProps = {
  image: HTMLImageElement;
  mobile: boolean;
  active: boolean;
  motion: PortraitMotion;
  overscan: number;
  onReady: (ready: boolean) => void;
  onFailure: () => void;
};

const vertexShader = /* glsl */ `
  attribute vec3 aScatter;
  attribute vec2 aSignal;

  uniform vec2 uScale;
  uniform vec2 uPointer;
  uniform vec2 uPointerTrail;
  uniform vec2 uSpotlightPointer;
  uniform float uPointerForce;
  uniform float uPixelsPerUnit;
  uniform float uPointScale;
  uniform float uTime;
  uniform float uAssembly;
  uniform float uDissolve;

  varying vec3 vColor;
  varying float vOpacity;

  vec2 repel(vec2 point, vec2 center) {
    vec2 offset = point - center;
    float distanceToPointer = length(offset);
    float falloff = 1.0 - smoothstep(0.012, 0.155, distanceToPointer);
    return falloff * offset / max(distanceToPointer, 0.013);
  }

  void main() {
    float seed = aScatter.z;
    float brightness = pow(aSignal.x, 0.76);
    float assemble = smoothstep(0.0, 1.0, clamp((uAssembly - seed * 0.27) / 0.73, 0.0, 1.0));
    float scatter = smoothstep(0.0, 1.0, clamp((uDissolve - seed * 0.33) / 0.67, 0.0, 1.0));

    vec2 point = position.xy * (1.0 + sin(uTime * 1.45) * 0.007);
    point += vec2(sin(uTime * 0.92 + position.y * 19.0 + seed * 3.0),
                  cos(uTime * 1.16 + position.x * 20.0 + seed * 3.0)) * 0.003;
    vec2 cloud = aScatter.xy * vec2(0.53, 0.59) + vec2(-0.02, 0.04);
    point = mix(cloud, point, assemble);
    point += (repel(point, uPointer) - 0.33 * repel(point, uPointerTrail)) * uPointerForce * 0.085 * assemble * (1.0 - scatter);

    vec2 drift = vec2(aScatter.x * 0.50 - 0.09, aScatter.y * 0.25 - 0.42);
    point += drift * scatter + vec2(sin(uTime * 1.7 + seed * 41.0), cos(uTime + seed * 22.0)) * 0.022 * scatter;
    gl_Position = vec4(point * uScale, 0.0, 1.0);
    gl_PointSize = mix(1.0, 3.16, brightness) * (0.82 + seed * 0.32) * uPointScale * (1.0 - 0.32 * scatter);

    float gray = mix(0.29, 1.0, brightness);
    float pointerDistance = length(point - uSpotlightPointer) * uPixelsPerUnit;
    float spotlight = (1.0 - smoothstep(8.0, 120.0, pointerDistance)) * uPointerForce * assemble * (1.0 - scatter);
    vColor = mix(vec3(gray), vec3(200.0, 255.0, 61.0) / 255.0, spotlight);
    float shoulderFade = mix(0.06, 1.0, smoothstep(-0.50, -0.22, position.y));
    vOpacity = aSignal.y * mix(0.46, 0.98, brightness) * mix(0.33, 1.0, assemble);
    vOpacity *= mix(shoulderFade, 1.0, (1.0 - assemble) + assemble * scatter) * (1.0 - smoothstep(0.35, 1.0, scatter));
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float radius = length(gl_PointCoord - 0.5);
    if (radius > 0.5) discard;
    float opacity = vOpacity * (1.0 - smoothstep(0.18, 0.5, radius));
    gl_FragColor = vec4(vColor, opacity);
  }
`;

type Portrait = NonNullable<ReturnType<typeof samplePortrait>>;

function PortraitPoints({ portrait, mobile, motion, overscan, onReady, onFailure }: Omit<ParticleCanvasProps, "active" | "image"> & { portrait: Portrait }) {
  const gl = useThree((state) => state.gl);
  const material = useRef<ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0, present: false });
  const firstFrame = useRef(true);
  const assemblyStart = useRef<number | null>(null);
  const initialUniforms = useMemo(() => ({
    uScale: { value: new Vector2() },
    uPointer: { value: new Vector2(3, 3) },
    uPointerTrail: { value: new Vector2(3, 3) },
    uSpotlightPointer: { value: new Vector2(3, 3) },
    uPointerForce: { value: 0 },
    uPixelsPerUnit: { value: 0 },
    uPointScale: { value: 1 },
    uTime: { value: 0 },
    uAssembly: { value: 0 },
    uDissolve: { value: 0 },
  }), []);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onFailure);

    function move(event: PointerEvent) {
      pointer.current = { x: event.clientX, y: event.clientY, present: event.pointerType === "mouse" };
    }

    function leave() {
      pointer.current.present = false;
    }

    function exitWindow(event: PointerEvent) {
      if (!event.relatedTarget) leave();
    }

    if (!mobile) {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerout", exitWindow);
      window.addEventListener("blur", leave);
    } else {
      leave();
    }

    return () => {
      canvas.removeEventListener("webglcontextlost", onFailure);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", exitWindow);
      window.removeEventListener("blur", leave);
    };
  }, [gl, mobile, onFailure]);

  useFrame(({ size, viewport }, elapsed) => {
    if (!material.current) return;
    // Fiber copies the uniform entries when it applies ShaderMaterial props.
    const uniforms = material.current.uniforms as typeof initialUniforms;
    const delta = Math.min(elapsed, 0.05);
    const extent = 1 + 2 * overscan;
    const scaleX = 2 / (extent * portrait.aspect);
    const scaleY = 2 / extent;
    uniforms.uScale.value.set(scaleX, scaleY);
    uniforms.uPixelsPerUnit.value = size.height * scaleY / 2;
    uniforms.uPointScale.value = viewport.dpr * MathUtils.clamp(size.height / 700, 0.88, 1.27);
    uniforms.uTime.value += delta;
    if (motion.started && uniforms.uAssembly.value < 1) {
      const now = performance.now();
      assemblyStart.current ??= now;
      uniforms.uAssembly.value = Math.min(1, (now - assemblyStart.current) / 1450);
    }
    uniforms.uDissolve.value = motion.dissolve;

    let hovering = false;
    if (!mobile && pointer.current.present && motion.started) {
      const rect = gl.domElement.getBoundingClientRect();
      const x = (pointer.current.x - rect.left) / rect.width;
      const y = (pointer.current.y - rect.top) / rect.height;
      hovering = x >= 0 && x <= 1 && y >= 0 && y <= 1;

      if (hovering) {
        const cursorX = (x * 2 - 1) / scaleX;
        const cursorY = (1 - y * 2) / scaleY;
        uniforms.uSpotlightPointer.value.set(cursorX, cursorY);
        if (uniforms.uPointerForce.value < 0.02) {
          uniforms.uPointer.value.set(cursorX, cursorY);
          uniforms.uPointerTrail.value.set(cursorX, cursorY);
        } else {
          const follow = 1 - Math.exp(-24 * delta);
          uniforms.uPointer.value.set(
            MathUtils.lerp(uniforms.uPointer.value.x, cursorX, follow),
            MathUtils.lerp(uniforms.uPointer.value.y, cursorY, follow),
          );
          uniforms.uPointerTrail.value.lerp(uniforms.uPointer.value, 1 - Math.exp(-7 * delta));
        }
      }
    }
    uniforms.uPointerForce.value = MathUtils.damp(uniforms.uPointerForce.value, Number(hovering), 8.5, delta);

    if (firstFrame.current) {
      firstFrame.current = false;
      onReady(true);
    }
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[portrait.positions, 3]} />
        <bufferAttribute attach="attributes-aScatter" args={[portrait.scatter, 3]} />
        <bufferAttribute attach="attributes-aSignal" args={[portrait.signals, 2]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={initialUniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthTest={false} depthWrite={false} />
    </points>
  );
}

export default function ParticleCanvas({ active, image, ...props }: ParticleCanvasProps) {
  const { mobile, onFailure } = props;
  const [portrait, setPortrait] = useState<Portrait>();

  useEffect(() => {
    let cancelled = false;

    async function preparePortrait() {
      try {
        await image.decode();
        if (cancelled) return;
        const samples = samplePortrait(image, mobile ? 7_200 : 32_000);
        if (samples) setPortrait(samples);
        else onFailure();
      } catch {
        if (!cancelled) onFailure();
      }
    }

    void preparePortrait();
    return () => { cancelled = true; };
  }, [image, mobile, onFailure]);

  if (!portrait) return null;

  return (
    <Canvas
      aria-hidden="true"
      frameloop={active ? "always" : "never"}
      dpr={props.mobile ? [1, 1.25] : [1, 1.55]}
      gl={{ alpha: true, antialias: false, depth: false, stencil: false, powerPreference: props.mobile ? "low-power" : "high-performance" }}
      fallback={null}
    >
      <PortraitPoints portrait={portrait} {...props} />
    </Canvas>
  );
}
