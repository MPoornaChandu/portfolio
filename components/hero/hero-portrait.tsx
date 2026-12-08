"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { SceneBoundary } from "@/components/scene-boundary";
import { supportsWebGL } from "@/components/webgl-support";
import { useSceneVisibility } from "@/hooks/use-scene-visibility";
import type { PortraitInput, PortraitMotion } from "./particle-canvas";
import styles from "./hero.module.css";

const ParticleCanvas = dynamic(() => import("./particle-canvas"), { ssr: false });
const overscan = 0.14;

function portraitPoint({ currentTarget, clientX, clientY }: MouseEvent<HTMLButtonElement>) {
  const bounds = currentTarget.getBoundingClientRect();
  return { x: (clientX - bounds.left) / bounds.width, y: (clientY - bounds.top) / bounds.height };
}

export function HeroPortrait({ hero, motion }: { hero: RefObject<HTMLElement | null>; motion: PortraitMotion }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [image, setImage] = useState<HTMLImageElement>();
  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(false);
  const { active } = useSceneVisibility(hero);
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = useRef<PortraitInput>({ hover: null, shocks: [], lastShock: -Infinity });
  const lens = useRef<HTMLSpanElement>(null);
  const fail = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);

  useEffect(() => {
    const el = imgRef.current;
    if (el?.complete && el.naturalWidth > 0) setImage(el);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 768px), (pointer: coarse)");
    const update = () => {
      setReduced(reduce.matches);
      setMobile(compact.matches);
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
    if (!active || failed || webglReady !== null) return;
    if ("WebGL2RenderingContext" in window && supportsWebGL()) setWebglReady(true);
    else {
      setWebglReady(false);
      fail();
    }
  }, [active, fail, failed, webglReady]);

  const showCanvas = Boolean(webglReady && !failed && image);
  const renderer = failed ? "fallback" : showCanvas && ready ? "particles" : "pending";
  const interactive = showCanvas && ready && !reduced;

  function move(event: PointerEvent<HTMLButtonElement>) {
    if (mobile || event.pointerType !== "mouse") return;
    const point = portraitPoint(event);
    input.current.hover = point;
    if (lens.current) {
      lens.current.style.left = `${point.x * 100}%`;
      lens.current.style.top = `${point.y * 100}%`;
      lens.current.dataset.visible = "";
    }
  }

  function clearHover() {
    input.current.hover = null;
    lens.current?.removeAttribute("data-visible");
  }

  function shock(event: MouseEvent<HTMLButtonElement>) {
    const time = performance.now();
    if (time - input.current.lastShock < 250) return;
    const point = event.detail === 0 ? { x: 0.58, y: 0.26 } : portraitPoint(event);
    input.current.lastShock = time;
    input.current.shocks.push({ ...point, time });
  }

  return (
    <div className={styles.portrait} data-renderer={renderer}>
      <Image
        ref={imgRef}
        alt="Black-and-white portrait of Poorna Chandu Moida"
        className={styles.image}
        src="/poorna-cutout-bw.png"
        fill
        priority
        fetchPriority="high"
        sizes="(max-width: 639px) 88vw, (max-width: 1200px) 39vw, 528px"
        onLoad={(event) => setImage(event.currentTarget)}
        onError={fail}
      />
      {showCanvas && image && (
        <div aria-hidden="true" className={styles.canvas} style={{ inset: `${-100 * overscan}%` }}>
          <SceneBoundary onFailure={fail}>
            <ParticleCanvas
              image={image}
              mobile={mobile}
              reduced={reduced}
              active={active}
              motion={motion}
              overscan={overscan}
              input={input}
              onReady={setReady}
              onFailure={fail}
            />
          </SceneBoundary>
        </div>
      )}
      {interactive && (
        <button
          aria-label="Send a shockwave through the portrait"
          className={styles.portraitControl}
          data-cursor="click"
          type="button"
          onPointerMove={move}
          onPointerLeave={clearHover}
          onClick={shock}
        />
      )}
      {interactive && !mobile && <span ref={lens} className={styles.lens} aria-hidden="true" />}
    </div>
  );
}
