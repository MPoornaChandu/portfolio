"use client";

import Image from "next/image";
import { Fragment, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionTitle } from "@/components/section-title";
import styles from "./about.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const about = "I'm a second-year Computer Science student specialising in Generative AI. I work AI-first: I design, build and ship real products fast — multi-agent research tools, document assistants that answer from your PDFs, stock-analysis dashboards and browser automation agents. Right now I'm sharpening my Python and TypeScript fundamentals and looking for AI-training work, internships and freelance projects.";
const words = about.split(" ");
const facts = ["6 live projects", "1 internship", "Telugu · English"];

export function About() {
  const section = useRef<HTMLElement>(null);
  const paragraph = useRef<HTMLParagraphElement>(null);
  const portrait = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, ({ conditions }) => {
      if (conditions?.reduce) {
        gsap.from([paragraph.current, portrait.current], {
          opacity: 0,
          duration: 0.32,
          stagger: 0.08,
          clearProps: "opacity",
          scrollTrigger: { trigger: paragraph.current, start: "top 94%", once: true },
        });
        return;
      }

      gsap.fromTo("[data-about-word]", { opacity: 0.15 }, {
        opacity: 1,
        ease: "none",
        duration: 0.12,
        stagger: { amount: 0.88 },
        scrollTrigger: { trigger: paragraph.current, start: "top 87%", end: "bottom 44%", scrub: true },
      });
      gsap.fromTo(portrait.current, { clipPath: "inset(0 100% 0 0)" }, {
        clipPath: "inset(0 0% 0 0)",
        ease: "power3.inOut",
        duration: 0.95,
        clearProps: "clipPath",
        scrollTrigger: { trigger: portrait.current, start: "top 85%", once: true },
      });
    }, section);
    return () => media.revert();
  }, { scope: section });

  return (
    <section ref={section} id="about" className="section-stage" aria-labelledby="about-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.frame}`}>
        <SectionTitle id="about-title">About</SectionTitle>
        <div className={styles.layout}>
          <p className={styles.copy} ref={paragraph}>
            {words.map((word, index) => (
              <Fragment key={index}>{index > 0 && " "}<span data-about-word>{word}</span></Fragment>
            ))}
          </p>
          <div className={styles.side}>
            <div ref={portrait} className={styles.portrait}>
              <Image
                fill
                src="/poorna-cutout-color.png"
                sizes="(max-width: 767px) 90vw, (max-width: 1200px) 37vw, 460px"
                alt="Colour portrait of Poorna Chandu Moida"
              />
            </div>
            <ul className={`${styles.facts} font-mono`} aria-label="Quick facts">
              {facts.map((fact) => <li key={fact}>{fact}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
