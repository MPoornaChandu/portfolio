"use client";

import { useEffect, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopPointer = window.matchMedia("(width > 768px) and (hover: hover) and (pointer: fine)");
    let disconnect: (() => void) | undefined;

    function syncMotionPreference() {
      disconnect?.();
      disconnect = undefined;
      if (preference.matches || !desktopPointer.matches) return;

      const lenis = new Lenis({ autoRaf: false });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);

      function followAnchor(event: MouseEvent) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        if (!(event.target instanceof Element)) return;
        const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link || link.target || link.hasAttribute("download")) return;
        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;

        event.preventDefault();
        if (window.location.hash !== link.hash) window.history.pushState(null, "", link.hash);
        target.focus({ preventScroll: true });
        lenis.scrollTo(target);
      }

      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      document.addEventListener("click", followAnchor);

      disconnect = () => {
        document.removeEventListener("click", followAnchor);
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    }

    syncMotionPreference();
    preference.addEventListener("change", syncMotionPreference);
    desktopPointer.addEventListener("change", syncMotionPreference);
    return () => {
      preference.removeEventListener("change", syncMotionPreference);
      desktopPointer.removeEventListener("change", syncMotionPreference);
      disconnect?.();
    };
  }, []);

  return children;
}
