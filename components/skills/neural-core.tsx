"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { SceneBoundary } from "@/components/scene-boundary";
import type { CoreMotion } from "./neural-core-canvas";
import styles from "./skills.module.css";

const NeuralCoreCanvas = dynamic(() => import("./neural-core-canvas"), { ssr: false });

export function NeuralCore({ modelUrl, motion }: { modelUrl: string | null; motion: CoreMotion }) {
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [visited, setVisited] = useState(false);
  const [compact, setCompact] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(width < 768px), (pointer: coarse)");
    function update() {
      const canAnimate = !reduced.matches && "WebGL2RenderingContext" in window;
      setAllowed(canAnimate);
      setCompact(mobile.matches);
      if (!canAnimate) setReady(false);
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setVisited(true);
    });

    update();
    reduced.addEventListener("change", update);
    mobile.addEventListener("change", update);
    observer.observe(node);
    return () => {
      reduced.removeEventListener("change", update);
      mobile.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  const showCanvas = allowed && visited && !failed;

  return (
    <div className={styles.coreStage} ref={stage} aria-hidden="true" data-core={showCanvas && ready ? "webgl" : "static"}>
      <div className={styles.coreFallback}><span /></div>
      {showCanvas && (
        <div className={styles.coreCanvas}>
          <SceneBoundary onFailure={fail}>
            <NeuralCoreCanvas modelUrl={modelUrl} motion={motion} compact={compact} active={visible} onReady={setReady} onFailure={fail} />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
