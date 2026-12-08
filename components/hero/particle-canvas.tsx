"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { getImageProps } from "next/image";
import { BufferAttribute, DynamicDrawUsage, MathUtils, Vector2, Vector3, type ShaderMaterial } from "three";
import { stepRipple } from "./portrait-ripple";
import { fragmentShader, vertexShader } from "./portrait-shaders";
import { samplePortrait } from "./sample-portrait";

type PortraitPoint = { x: number; y: number };

export type PortraitMotion = { dissolve: number; started: boolean };
export type PortraitInput = {
  hover: PortraitPoint | null;
  shocks: Array<PortraitPoint & { time: number }>;
  lastShock: number;
};

type ParticleCanvasProps = {
  image: HTMLImageElement;
  mobile: boolean;
  reduced: boolean;
  active: boolean;
  motion: PortraitMotion;
  overscan: number;
  input: RefObject<PortraitInput>;
  onReady: (ready: boolean) => void;
  onFailure: () => void;
};

type Portrait = NonNullable<ReturnType<typeof samplePortrait>>;
type PointProps = Omit<ParticleCanvasProps, "image"> & { portrait: Portrait };

function PortraitPoints({ portrait, mobile, reduced, active, motion, overscan, input, onReady, onFailure }: PointProps) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const size = useThree((state) => state.size);
  const material = useRef<ShaderMaterial>(null);
  const firstFrame = useRef(true);
  const assemblyStart = useRef<number | null>(null);
  const idleTime = useRef(0);
  const rippling = useRef(false);
  const ripple = useMemo(() => {
    const length = portrait.signals.length;
    return {
      offsets: new BufferAttribute(new Float32Array(length), 2).setUsage(DynamicDrawUsage),
      velocities: new Float32Array(length),
    };
  }, [portrait]);
  const initialUniforms = useMemo(() => ({
    uScale: { value: new Vector2() },
    uPixels: { value: new Vector2(1, 1) },
    uLens: { value: new Vector2(4, 4) },
    uShocks: { value: Array.from({ length: 6 }, () => new Vector3()) },
    uShockCount: { value: 0 },
    uScanY: { value: -2 },
    uPointScale: { value: 1 },
    uExposure: { value: 1 },
    uTime: { value: 0 },
    uAssembly: { value: 0 },
    uDissolve: { value: 0 },
  }), []);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onFailure);
    return () => canvas.removeEventListener("webglcontextlost", onFailure);
  }, [gl, onFailure]);

  useEffect(() => {
    if (reduced && active) invalidate();
  }, [active, invalidate, reduced, size.height, size.width]);

  useFrame(({ size, viewport }, elapsed) => {
    if (!material.current || !size.width || !size.height) return;
    const uniforms = material.current.uniforms as typeof initialUniforms;
    const now = performance.now();
    const delta = Math.min(elapsed, 0.10);
    const extent = 1 + 2 * overscan;
    const pixelsX = size.width / (extent * portrait.aspect);
    const pixelsY = size.height / extent;
    uniforms.uScale.value.set(2 / (extent * portrait.aspect), 2 / extent);
    uniforms.uPixels.value.set(pixelsX, pixelsY);
    uniforms.uPointScale.value = viewport.dpr * MathUtils.clamp(size.height / 700, 0.88, 1.27) * (mobile ? 1.14 : 1);
    uniforms.uExposure.value = mobile ? 1.08 : 1;

    if (reduced) {
      uniforms.uTime.value = 0;
      uniforms.uAssembly.value = 1;
      uniforms.uDissolve.value = 0;
      uniforms.uScanY.value = -2;
      uniforms.uLens.value.set(4, 4);
      uniforms.uShockCount.value = 0;
    } else {
      uniforms.uTime.value += delta;
      if (motion.started && uniforms.uAssembly.value < 1) {
        assemblyStart.current ??= now;
        uniforms.uAssembly.value = Math.min(1, (now - assemblyStart.current) / 1450);
      }
      uniforms.uDissolve.value = motion.dissolve;

      const { hover, shocks } = input.current;
      const lens = !mobile && hover;
      const lensX = lens ? (lens.x - 0.5) * portrait.aspect : 4;
      const lensY = lens ? 0.5 - lens.y : 4;
      uniforms.uLens.value.set(lensX, lensY);
      if (lens || rippling.current) {
        rippling.current = stepRipple(portrait.positions, portrait.scatter, ripple.offsets, ripple.velocities, lensX, lensY, pixelsX, pixelsY, delta);
      }

      while (shocks.length && now - shocks[0].time >= 1400) shocks.shift();
      uniforms.uShockCount.value = shocks.length;
      for (let i = 0; i < shocks.length; i++) {
        const shock = shocks[i];
        uniforms.uShocks.value[i].set((shock.x - 0.5) * portrait.aspect, 0.5 - shock.y, (now - shock.time) / 1000);
      }

      if (lens || shocks.length || uniforms.uAssembly.value < 1 || motion.dissolve > 0.25) idleTime.current = 0;
      else idleTime.current += delta;
      const scan = idleTime.current % 6 - 4.8;
      uniforms.uScanY.value = scan < 0 ? -2 : 0.5 - scan / 1.2;
    }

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
        <bufferAttribute attach="attributes-aColor" args={[portrait.colors, 4, true]} />
        <primitive attach="attributes-aRipple" object={ripple.offsets} />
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
        const color = mobile ? undefined : new Image();
        if (color) color.src = getImageProps({ src: "/poorna-cutout-color.png", alt: "", width: 384, height: 467 }).props.src;
        const [, decodedColor] = await Promise.all([image.decode(), color?.decode().then(() => color, () => undefined)]);
        if (cancelled) return;
        if (mobile) await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
        if (cancelled) return;
        const samples = samplePortrait(image, mobile ? 3_200 : 28_000, decodedColor);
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
      frameloop={active ? (props.reduced ? "demand" : "always") : "never"}
      dpr={props.mobile ? [1, 1.15] : [1, 1.55]}
      gl={{ alpha: true, antialias: false, depth: false, stencil: false, powerPreference: props.mobile ? "low-power" : "high-performance" }}
      fallback={null}
    >
      <PortraitPoints portrait={portrait} active={active} {...props} />
    </Canvas>
  );
}
