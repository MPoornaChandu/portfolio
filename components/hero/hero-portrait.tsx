"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useState, type RefObject } from "react";
import { SceneBoundary } from "@/components/scene-boundary";
import type { PortraitMotion } from "./particle-canvas";
import styles from "./hero.module.css";

const ParticleCanvas = dynamic(() => import("./particle-canvas"), { ssr: false });
const overscan = 0.14;

export function HeroPortrait({ hero, motion }: { hero: RefObject<HTMLElement | null>; motion: PortraitMotion }) {
  const [image, setImage] = useState<HTMLImageElement>();
  const [allowed, setAllowed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [visible, setVisible] = useState(false);
  const [visited, setVisited] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(width < 768px), (pointer: coarse)");
    const update = () => {
      const canAnimate = !reduce.matches && "WebGL2RenderingContext" in window;
      setAllowed(canAnimate);
      setMobile(compact.matches);
      if (!canAnimate) setReady(false);
    };

    update();
    reduce.addEventListener("change", update);
    compact.addEventListener("change", update);
    return () => {
      reduce.removeEventListener("change", update);
      compact.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!hero.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setVisited(true);
    });
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, [hero]);

  const showCanvas = Boolean(allowed && visited && !failed && image);

  return (
    <div className={styles.portrait} data-renderer={showCanvas && ready ? "particles" : "image"}>
      <Image
        alt="Black-and-white portrait of Poorna Chandu Moida"
        className={styles.image}
        src="/poorna-cutout-bw.png"
        fill
        priority
        sizes="(max-width: 767px) min(92vw, 53svh), min(54vw, 76svh, 816px)"
        onLoad={(event) => setImage(event.currentTarget)}
      />
      {showCanvas && image && (
        <div aria-hidden="true" className={styles.canvas} style={{ inset: `${-100 * overscan}%` }}>
          <SceneBoundary onFailure={fail}>
            <ParticleCanvas
              image={image}
              mobile={mobile}
              active={visible}
              motion={motion}
              overscan={overscan}
              onReady={setReady}
              onFailure={fail}
            />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
