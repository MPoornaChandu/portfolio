"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent, type RefObject } from "react";
import { supportsWebGL } from "@/components/webgl-support";
import { useSceneVisibility } from "@/hooks/use-scene-visibility";
import type { CorePointer } from "./jarvis-core-canvas";
import type { CoreVoiceSignal } from "./use-twin-voice";
import styles from "./skills.module.css";

const CoreCanvas = dynamic(() => import("./jarvis-core-canvas"), { ssr: false });

function CoreFallback() {
  const id = useId();

  return (
    <svg className={styles.coreFallback} viewBox="0 0 400 400" fill="none" focusable="false">
      <defs>
        <radialGradient id={id}>
          <stop stopColor="#ffe7c2" />
          <stop offset=".14" stopColor="#ffb347" stopOpacity=".83" />
          <stop offset=".48" stopColor="#ff8c1a" stopOpacity=".28" />
          <stop offset="1" stopColor="#ff8c1a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="105" fill={`url(#${id})`} />
      <g stroke="#ffb347" opacity=".64" strokeLinecap="round">
        <circle cx="200" cy="200" r="91" strokeDasharray=".25 3" />
        <ellipse cx="200" cy="200" rx="111" ry="49" transform="rotate(-37 200 200)" strokeDasharray="2 3 .3 3" />
        <ellipse cx="200" cy="200" rx="135" ry="72" transform="rotate(24 200 200)" strokeDasharray=".4 3" />
        <ellipse cx="200" cy="200" rx="155" ry="129" transform="rotate(-23 200 200)" strokeDasharray="1 3 .2 4" />
        <ellipse cx="200" cy="200" rx="163" ry="156" strokeDasharray="34 21 8 18 60 31 13 37" opacity=".42" />
      </g>
    </svg>
  );
}

export function JarvisCore({ sound }: { sound: RefObject<CoreVoiceSignal> }) {
  const stage = useRef<HTMLDivElement>(null);
  const pointer = useRef<CorePointer>({ x: 0, y: 0, hovering: false });
  const [settings, setSettings] = useState({ mobile: false, reduced: false });
  const { active, visited } = useSceneVisibility(stage);
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);

  useEffect(() => {
    const compact = matchMedia("(max-width: 768px), (pointer: coarse)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setSettings({ mobile: compact.matches, reduced: motion.matches });
    };
    update();
    compact.addEventListener("change", update);
    motion.addEventListener("change", update);
    return () => {
      compact.removeEventListener("change", update);
      motion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if ((!visited && !active) || failed || webglReady !== null) return;
    if ("WebGL2RenderingContext" in window && supportsWebGL()) setWebglReady(true);
    else {
      setWebglReady(false);
      onFailure();
    }
  }, [active, failed, onFailure, visited, webglReady]);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || settings.reduced || settings.mobile) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointer.current.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    pointer.current.y = 1 - (event.clientY - bounds.top) / bounds.height * 2;
    pointer.current.hovering = true;
  }

  function leave() {
    pointer.current.x = 0;
    pointer.current.y = 0;
    pointer.current.hovering = false;
  }

  const showCanvas = Boolean(webglReady && !failed);
  const renderer = failed ? "fallback" : showCanvas && ready ? "particles" : "pending";

  return (
    <div
      ref={stage}
      className={styles.coreStage}
      aria-hidden="true"
      data-renderer={renderer}
      data-entered={visited ? "" : undefined}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {failed && <CoreFallback />}
      {showCanvas && (
        <CoreCanvas
          mobile={settings.mobile}
          reduced={settings.reduced}
          playing={active}
          pointer={pointer}
          sound={sound}
          onReady={onReady}
          onFailure={onFailure}
        />
      )}
    </div>
  );
}
