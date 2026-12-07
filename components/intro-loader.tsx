"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ChromeText } from "@/components/chrome-text";
import { Monogram } from "@/components/monogram";

gsap.registerPlugin(useGSAP);

const name = "POORNA CHANDU";
const playbackRate = 1.6;

export function IntroLoader({ limitMs }: { limitMs: number }) {
  const scope = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const skip = useRef<(() => void) | null>(null);

  useGSAP(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "pending") return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) {
      delete root.dataset.intro;
      delete root.dataset.introStart;
      return;
    }

    const shell = document.getElementById("site-shell");
    const progress = { value: 0 };
    const timeline = gsap.timeline({ paused: true });
    if (shell) shell.inert = true;
    root.dataset.intro = "playing";

    function finish() {
      const returnFocus = scope.current?.contains(document.activeElement);
      window.clearTimeout(deadline);
      timeline.kill();
      delete root.dataset.intro;
      delete root.dataset.introStart;
      if (shell) shell.inert = false;
      if (returnFocus) document.getElementById("main")?.focus({ preventScroll: true });
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && root.dataset.intro === "playing") finish();
    }

    function onMotionChange() {
      if (preference.matches && root.dataset.intro === "playing") finish();
    }

    skip.current = finish;
    window.addEventListener("keydown", onEscape);
    preference.addEventListener("change", onMotionChange);

    timeline
      .to(".intro-dot", { scale: 1.5, duration: 0.23, ease: "sine.out" }, 0)
      .to(".intro-dot", { scale: 1, duration: 0.23, ease: "sine.inOut" }, 0.23)
      .to(".intro-glow", { opacity: 0.27, scale: 1, duration: 0.42, ease: "power2.out" }, 0.42)
      .to(".intro-seed", { opacity: 0, duration: 0.42 }, 0.69)
      .to(".intro-monogram", { opacity: 1, duration: 0.25 }, 0.86)
      .to(".intro-letter", { opacity: 1, yPercent: 0, duration: 0.32, stagger: 0.044, ease: "power3.out" }, 0.87)
      .to(".intro-counter", { opacity: 1, duration: 0.12 }, 1.69)
      .to(progress, {
        value: 100,
        duration: 0.48,
        ease: "none",
        onUpdate: () => {
          if (counter.current) counter.current.textContent = `${Math.floor(progress.value)}%`;
        },
      }, 1.7)
      .to(".intro-content", { opacity: 0, duration: 0.16 }, 2.23)
      .to(".intro-curtain--top", { yPercent: -100, duration: 0.49, ease: "power3.inOut" }, 2.24)
      .to(".intro-curtain--bottom", { yPercent: 100, duration: 0.49, ease: "power3.inOut" }, 2.24)
      .eventCallback("onComplete", finish);

    const elapsed = performance.now() - Number(root.dataset.introStart);
    const deadline = window.setTimeout(finish, Math.max(0, limitMs - elapsed));
    if (elapsed * playbackRate < timeline.duration() * 1000) {
      timeline.timeScale(playbackRate).seek(elapsed * playbackRate / 1000, false).play();
    } else {
      finish();
    }

    return () => {
      window.clearTimeout(deadline);
      window.removeEventListener("keydown", onEscape);
      preference.removeEventListener("change", onMotionChange);
      skip.current = null;
      if (shell) shell.inert = false;
      if (root.dataset.intro === "playing") root.dataset.intro = "pending";
    };
  }, { scope });

  return (
    <div className="intro" ref={scope}>
      <div className="intro-curtain intro-curtain--top" aria-hidden="true" />
      <div className="intro-curtain intro-curtain--bottom" aria-hidden="true" />
      <div className="intro-content" aria-hidden="true">
        <div className="intro-seed">
          <div className="intro-glow" />
          <div className="intro-dot" />
        </div>
        <Monogram className="intro-monogram" />
        <div className="intro-name">
          {Array.from(name, (letter, index) => letter === " " ? (
            <span key={index} className="intro-space" />
          ) : (
            <span key={index} className="intro-letter-mask">
              <ChromeText className="intro-letter">{letter}</ChromeText>
            </span>
          ))}
        </div>
        <span ref={counter} className="intro-counter font-mono">0%</span>
      </div>
      <button type="button" className="skip-link intro-skip" onClick={() => skip.current?.()}>Skip intro</button>
    </div>
  );
}
