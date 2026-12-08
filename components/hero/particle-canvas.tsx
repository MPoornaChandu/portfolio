"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  MathUtils,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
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

export default function ParticleCanvas({
  active,
  image,
  mobile,
  reduced,
  motion,
  overscan,
  input,
  onReady,
  onFailure,
}: ParticleCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [portrait, setPortrait] = useState<Portrait>();
  const stateRef = useRef({ active, mobile, reduced, overscan });
  stateRef.current = { active, mobile, reduced, overscan };
  const motionRef = useRef(motion);
  motionRef.current = motion;
  const syncLoopRef = useRef<(() => void) | null>(null);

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

  useEffect(() => {
    const host = hostRef.current;
    if (!portrait || !host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: stateRef.current.mobile ? "low-power" : "high-performance",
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

    const geometry = new BufferGeometry();
    const rippleOffsets = new BufferAttribute(new Float32Array(portrait.signals.length), 2).setUsage(DynamicDrawUsage);
    const rippleVelocities = new Float32Array(portrait.signals.length);
    geometry.setAttribute("position", new BufferAttribute(portrait.positions, 3));
    geometry.setAttribute("aScatter", new BufferAttribute(portrait.scatter, 3));
    geometry.setAttribute("aSignal", new BufferAttribute(portrait.signals, 2));
    geometry.setAttribute("aColor", new BufferAttribute(portrait.colors, 4, true));
    geometry.setAttribute("aRipple", rippleOffsets);

    const uniforms = {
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
    };

    const material = new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const points = new Points(geometry, material);
    points.frustumCulled = false;

    const scene = new Scene();
    scene.add(points);

    const camera = new PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    let sizeWidth = 0;
    let sizeHeight = 0;
    let currentDpr = 1;
    let frameId = 0;
    let lastTime = performance.now();
    let firstFrame = true;
    let assemblyStart: number | null = null;
    let idleTime = 0;
    let rippling = false;

    function updateViewportSize() {
      const rect = host!.getBoundingClientRect();
      sizeWidth = Math.round(rect.width);
      sizeHeight = Math.round(rect.height);
      if (!sizeWidth || !sizeHeight) return;
      const maxDpr = stateRef.current.mobile ? 1.15 : 1.55;
      currentDpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), maxDpr);
      renderer.setPixelRatio(currentDpr);
      renderer.setSize(sizeWidth, sizeHeight, false);
      camera.aspect = sizeWidth / sizeHeight;
      camera.updateProjectionMatrix();
    }

    function renderFrame(now: number) {
      if (!sizeWidth || !sizeHeight) return;
      const { mobile: isMobile, reduced: isReduced, overscan: edge } = stateRef.current;
      const currentMotion = motionRef.current;
      const delta = Math.min((now - lastTime) / 1000, 0.10);
      lastTime = now;

      const extent = 1 + 2 * edge;
      const pixelsX = sizeWidth / (extent * portrait!.aspect);
      const pixelsY = sizeHeight / extent;
      uniforms.uScale.value.set(2 / (extent * portrait!.aspect), 2 / extent);
      uniforms.uPixels.value.set(pixelsX, pixelsY);
      uniforms.uPointScale.value = currentDpr * MathUtils.clamp(sizeHeight / 700, 0.88, 1.27) * (isMobile ? 1.14 : 1);
      uniforms.uExposure.value = isMobile ? 1.08 : 1;

      if (isReduced) {
        uniforms.uTime.value = 0;
        uniforms.uAssembly.value = 1;
        uniforms.uDissolve.value = 0;
        uniforms.uScanY.value = -2;
        uniforms.uLens.value.set(4, 4);
        uniforms.uShockCount.value = 0;
      } else {
        uniforms.uTime.value += delta;
        if (currentMotion.started && uniforms.uAssembly.value < 1) {
          assemblyStart ??= now;
          uniforms.uAssembly.value = Math.min(1, (now - assemblyStart) / 1450);
        }
        uniforms.uDissolve.value = currentMotion.dissolve;

        const { hover, shocks } = input.current;
        const lens = !isMobile && hover;
        const lensX = lens ? (lens.x - 0.5) * portrait!.aspect : 4;
        const lensY = lens ? 0.5 - lens.y : 4;
        uniforms.uLens.value.set(lensX, lensY);
        if (lens || rippling) {
          rippling = stepRipple(
            portrait!.positions,
            portrait!.scatter,
            rippleOffsets,
            rippleVelocities,
            lensX,
            lensY,
            pixelsX,
            pixelsY,
            delta,
          );
        }

        while (shocks.length && now - shocks[0].time >= 1400) shocks.shift();
        uniforms.uShockCount.value = shocks.length;
        for (let i = 0; i < shocks.length; i++) {
          const shock = shocks[i];
          uniforms.uShocks.value[i].set((shock.x - 0.5) * portrait!.aspect, 0.5 - shock.y, (now - shock.time) / 1000);
        }

        if (lens || shocks.length || uniforms.uAssembly.value < 1 || currentMotion.dissolve > 0.25) idleTime = 0;
        else idleTime += delta;
        const scan = idleTime % 6 - 4.8;
        uniforms.uScanY.value = scan < 0 ? -2 : 0.5 - scan / 1.2;
      }

      renderer.render(scene, camera);

      if (firstFrame) {
        firstFrame = false;
        onReady(true);
      }
    }

    function loop(now: number) {
      frameId = 0;
      if (!stateRef.current.active || stateRef.current.reduced) return;
      renderFrame(now);
      frameId = requestAnimationFrame(loop);
    }

    function syncLoop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
      if (!stateRef.current.active) return;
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
      if (stateRef.current.reduced && stateRef.current.active) {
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
  }, [input, onFailure, onReady, portrait]);

  useEffect(() => {
    syncLoopRef.current?.();
  }, [active, reduced, mobile, overscan]);

  if (!portrait) return null;

  return <div ref={hostRef} aria-hidden="true" style={{ width: "100%", height: "100%" }} />;
}
