"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { projectPreview } from "@/data/projects";
import styles from "./work.module.css";

export function WorkPreview({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState({ slug: "", open: false });

  useEffect(() => {
    if (!list.current || !card.current) return;
    const area = list.current;
    const panel = card.current;

    const pointer = window.matchMedia("(width > 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let active = "";
    let frame = 0;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let rotation = 0;

    const draw = () => {
      const gapX = targetX - x;
      const gapY = targetY - y;
      x += gapX * 0.17;
      y += gapY * 0.17;
      const targetRotation = Math.max(-6, Math.min(6, gapX * 0.085)) - 1.8;
      rotation += (targetRotation - rotation) * 0.18;
      panel.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;
      const moving = Math.hypot(gapX, gapY) > 0.3 || Math.abs(targetRotation - rotation) > 0.05;
      frame = moving ? requestAnimationFrame(draw) : 0;
    };

    function hide() {
      if (!active) return;
      active = "";
      cancelAnimationFrame(frame);
      frame = 0;
      setPreview((current) => ({ ...current, open: false }));
    }

    function follow(target: Element | null) {
      const row = target?.closest<HTMLElement>("[data-project-preview]");
      if (!pointer.matches || !row || !area.contains(row)) {
        hide();
        return;
      }

      const spacing = 26;
      const margin = 14;
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      const side = mouseX + spacing + width < window.innerWidth - margin ? mouseX + spacing : mouseX - spacing - width;
      targetX = Math.max(margin, Math.min(side, window.innerWidth - width - margin));
      targetY = Math.max(margin, Math.min(mouseY - height * 0.42, window.innerHeight - height - margin));

      if (!active) {
        x = targetX;
        y = targetY;
        rotation = -1.8;
      }
      if (active !== row.dataset.projectPreview) {
        active = row.dataset.projectPreview ?? "";
        setPreview({ slug: active, open: true });
      }
      if (!frame) draw();
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      follow(event.target instanceof Element ? event.target : null);
    }

    function update() {
      if (active) follow(document.elementFromPoint(mouseX, mouseY));
    }

    function bind() {
      if (!pointer.matches) {
        hide();
        return undefined;
      }
      area.addEventListener("pointermove", move, { passive: true });
      area.addEventListener("pointerleave", hide);
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      window.addEventListener("blur", hide);
      return () => {
        hide();
        area.removeEventListener("pointermove", move);
        area.removeEventListener("pointerleave", hide);
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
        window.removeEventListener("blur", hide);
      };
    }

    let unbind = bind();
    function onPointerChange() {
      unbind?.();
      unbind = bind();
    }

    pointer.addEventListener("change", onPointerChange);
    return () => {
      cancelAnimationFrame(frame);
      unbind?.();
      pointer.removeEventListener("change", onPointerChange);
    };
  }, []);

  return (
    <div ref={list}>
      {children}
      <div ref={card} className={styles.floating} data-open={preview.open} aria-hidden="true">
        <div className={styles.floatingImage}>
          {preview.slug && <Image key={preview.slug} src={projectPreview(preview.slug)} alt="" aria-hidden="true" fill sizes="(min-width: 1200px) 400px, 34vw" />}
        </div>
      </div>
    </div>
  );
}
