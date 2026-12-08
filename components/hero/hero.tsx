"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChromeText } from "@/components/chrome-text";
import { HeroPortrait } from "./hero-portrait";
import { HyderabadClock } from "@/components/hyderabad-clock";
import { AI_TWIN_DIALOG_ID, openTwin } from "@/components/twin/open-twin";
import styles from "./hero.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);


export function Hero() {
  const section = useRef<HTMLElement>(null);
  const titleLayer = useRef<HTMLDivElement>(null);
  const portraitLayer = useRef<HTMLDivElement>(null);
  const motion = useRef({ dissolve: 0, started: false }).current;

  useGSAP(() => {
    const root = document.documentElement;
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const entrance = gsap.timeline({ paused: true });
      const words = gsap.utils.toArray<HTMLElement>("[data-hero-reveal]", section.current);
      gsap.set(words, { yPercent: 120 });
      entrance
        .to(words.slice(0, 3), { yPercent: 0, duration: 0.79, stagger: 0.095, ease: "power4.out", clearProps: "transform" })
        .to(words.slice(3), { yPercent: 0, duration: 0.62, stagger: 0.062, ease: "power3.out", clearProps: "transform" }, 0.3);

      const intro = new MutationObserver(startEntrance);
      function startEntrance() {
        if (root.hasAttribute("data-intro")) return;
        intro.disconnect();
        gsap.set(words, { yPercent: 120 });
        delete root.dataset.heroReveal;
        motion.started = true;
        entrance.play();
      }

      intro.observe(root, { attributes: true, attributeFilter: ["data-intro"] });
      startEntrance();

      const compact = window.matchMedia("(max-width: 768px), (pointer: coarse)");
      const scroll = gsap.timeline({
        defaults: { duration: 1, ease: "none" },
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
      scroll
        .to(titleLayer.current, { y: () => (compact.matches ? 14 : 120) }, 0)
        .to(portraitLayer.current, { y: () => (compact.matches ? 6 : 62) }, 0)
        .to(document.body, { "--hero-grain-shift": () => (compact.matches ? "0px" : "-36px") }, 0)
        .to(motion, { dissolve: 1 }, 0);
      return () => {
        intro.disconnect();
        motion.started = false;
        motion.dissolve = 0;
      };
    });

    return () => media.revert();
  }, { scope: section });

  return (
    <section ref={section} id="hero" className={`section-stage ${styles.hero}`} aria-labelledby="hero-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.frame}`}>
        <div className={styles.location}>
          <p data-hero-reveal className="font-mono">[ HYDERABAD · B.TECH CSE (GEN AI) @ NIAT ]</p>
        </div>

        <div ref={titleLayer} className={styles.heading}>
          <h1 id="hero-title" className={styles.title}>
            <span className={styles.titleMask}><ChromeText data-hero-reveal>AI</ChromeText></span>{" "}
            <span className={styles.titleMask}><ChromeText data-hero-reveal>Engineer</ChromeText></span>
          </h1>
        </div>

        <div ref={portraitLayer} className={styles.portraitLayer}>
          <HeroPortrait hero={section} motion={motion} />
        </div>

        <div className={styles.copy}>
          <div className={styles.copyMask}><p data-hero-reveal className={styles.name}>Poorna Chandu Moida</p></div>
          <div className={styles.copyMask}><p data-hero-reveal className={styles.tagline}>I build AI agents, RAG apps and automations that actually ship.</p></div>
          <div className={styles.actions}>
            <a className={`${styles.action} ${styles.primary}`} href="#work">See my work</a>
            <button
              className={styles.action}
              type="button"
              aria-haspopup="dialog"
              aria-controls={AI_TWIN_DIALOG_ID}
              onClick={openTwin}
            >
              Ask my AI twin
            </button>
          </div>
        </div>

        <div className={`${styles.footer} font-mono`}>
          <a className={styles.scroll} href="#about">
            <svg viewBox="0 0 16 20" width="16" height="20" fill="none" aria-hidden="true">
              <path d="M8 2v15m-5-5 5 5 5-5" stroke="currentColor" />
            </svg>
            Scroll
          </a>
          <HyderabadClock />
        </div>
      </div>
    </section>
  );
}
