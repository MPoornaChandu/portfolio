"use client";

import { useEffect, useRef } from "react";

const hoverTargets = "a[href], button, [role='button'], [role='link']";

export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dotElement = dot.current;
    const ringElement = ring.current;
    if (!dotElement || !ringElement) return;

    const root = document.documentElement;
    const pointer = window.matchMedia("(width > 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let x = 0;
    let y = 0;
    let ringX = 0;
    let ringY = 0;

    function getMode(target: EventTarget | null) {
      if (!(target instanceof Element)) return "default";
      const control = target.closest(hoverTargets);
      if (!control) return "default";
      if (control.matches('[data-cursor="click"]')) return "click";
      return control.closest('[data-cursor="view"]') ? "view" : "hover";
    }

    function drawRing() {
      ringX += (x - ringX) * 0.2;
      ringY += (y - ringY) * 0.2;
      ringElement!.style.translate = `${ringX}px ${ringY}px`;
      frame = Math.hypot(x - ringX, y - ringY) > 0.1 ? requestAnimationFrame(drawRing) : 0;
    }

    function hideCursor() {
      delete root.dataset.cursor;
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function moveCursor(event: PointerEvent) {
      if (!pointer.matches || event.pointerType !== "mouse") {
        hideCursor();
        return;
      }

      x = event.clientX;
      y = event.clientY;
      if (!root.dataset.cursor) {
        ringX = x;
        ringY = y;
        ringElement!.style.translate = `${x}px ${y}px`;
      }
      dotElement!.style.translate = `${x}px ${y}px`;
      root.dataset.cursor = getMode(event.target);
      if (!frame) frame = requestAnimationFrame(drawRing);
    }

    function updateTarget() {
      if (root.dataset.cursor) root.dataset.cursor = getMode(document.elementFromPoint(x, y));
    }

    function leaveWindow(event: PointerEvent) {
      if (!event.relatedTarget) hideCursor();
    }

    function bind() {
      if (!pointer.matches) {
        hideCursor();
        return undefined;
      }
      window.addEventListener("pointermove", moveCursor, { passive: true });
      window.addEventListener("pointerout", leaveWindow);
      window.addEventListener("blur", hideCursor);
      window.addEventListener("scroll", updateTarget, { passive: true });
      return () => {
        hideCursor();
        window.removeEventListener("pointermove", moveCursor);
        window.removeEventListener("pointerout", leaveWindow);
        window.removeEventListener("blur", hideCursor);
        window.removeEventListener("scroll", updateTarget);
      };
    }

    let unbind = bind();
    function onPointerChange() {
      unbind?.();
      unbind = bind();
    }

    pointer.addEventListener("change", onPointerChange);
    return () => {
      unbind?.();
      pointer.removeEventListener("change", onPointerChange);
    };
  }, []);

  return (
    <>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
      <div ref={ring} className="cursor-ring" aria-hidden="true"><span>VIEW</span><span>CLICK</span></div>
    </>
  );
}
