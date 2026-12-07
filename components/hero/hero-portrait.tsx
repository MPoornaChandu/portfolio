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
  const [image, setImage] = useState<HTMLImageElement>();
  const [allowed, setAllowed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const { active } = useSceneVisibility(hero);
  const [visited, setVisited] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = useRef<PortraitInput>({ hover: null, shocks: [], lastShock: -Infinity });
  const lens = useRef<HTMLSpanElement>(null);
  const fail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 768px), (pointer: coarse)");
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
    if (!active || !allowed || visited || failed || !image) return;
    const root = document.documentElement;
    let timer = 0;
    let idle = 0;

    function load() {
      if (supportsWebGL()) setVisited(true);
      else fail();
    }

    const observer = new MutationObserver(schedule);
    function schedule() {
      if (root.hasAttribute("data-intro")) return;
      observer.disconnect();
      timer = window.setTimeout(() => {
        if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(load, { timeout: 750 });
        else load();
      }, 260);
    }

    observer.observe(root, { attributes: true, attributeFilter: ["data-intro"] });
    schedule();
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, [active, allowed, fail, failed, image, visited]);

  const showCanvas = Boolean(allowed && visited && !failed && image);
  const interactive = showCanvas && ready;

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
    <div className={styles.portrait} data-renderer={interactive ? "particles" : "image"}>
      <Image
        alt="Black-and-white portrait of Poorna Chandu Moida"
        className={styles.image}
        src="/poorna-cutout-bw.png"
        fill
        priority
        fetchPriority="high"
        sizes="(max-width: 639px) 88vw, (max-width: 1200px) 39vw, 528px"
        onLoad={(event) => setImage(event.currentTarget)}
      />
      {showCanvas && image && (
        <div aria-hidden="true" className={styles.canvas} style={{ inset: `${-100 * overscan}%` }}>
          <SceneBoundary onFailure={fail}>
            <ParticleCanvas
              image={image}
              mobile={mobile}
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
