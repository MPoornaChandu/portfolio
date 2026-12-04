"use client";

import { useEffect, useRef } from "react";
import { motion, useSpring } from "framer-motion";

export function ResumeControl({ available, magnetic = false }: { available: boolean; magnetic?: boolean }) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const x = useSpring(0, { stiffness: 390, damping: 27 });
  const y = useSpring(0, { stiffness: 390, damping: 27 });

  useEffect(() => {
    if (!magnetic) return;
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

    function reset() {
      x.set(0);
      y.set(0);
    }

    function move(event: PointerEvent) {
      if (!pointer.matches || event.pointerType !== "mouse") {
        reset();
        return;
      }
      const rect = (anchor.current ?? button.current)?.getBoundingClientRect();
      if (!rect?.width || rect.bottom <= 0) {
        reset();
        return;
      }
      const distanceX = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const distanceY = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      if (Math.hypot(distanceX, distanceY) > 80) {
        reset();
        return;
      }

      x.set(Math.max(-12, Math.min(12, (event.clientX - rect.left - rect.width / 2) * 0.15)));
      y.set(Math.max(-8, Math.min(8, (event.clientY - rect.top - rect.height / 2) * 0.15)));
    }

    function leaveWindow(event: PointerEvent) {
      if (!event.relatedTarget) reset();
    }

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leaveWindow);
    window.addEventListener("blur", reset);
    pointer.addEventListener("change", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leaveWindow);
      window.removeEventListener("blur", reset);
      pointer.removeEventListener("change", reset);
    };
  }, [magnetic, x, y]);

  const label = (
    <motion.span className="resume-face" style={magnetic ? { x, y } : undefined}>
      Resume <span aria-hidden="true">↓</span>
    </motion.span>
  );

  return available ? (
    <a ref={anchor} className="resume-control font-mono" href="/resume.pdf" download>{label}</a>
  ) : (
    <button ref={button} className="resume-control font-mono" type="button" aria-disabled="true" title="Resume coming later">
      {label}
    </button>
  );
}
