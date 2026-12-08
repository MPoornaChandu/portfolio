"use client";

import Image from "next/image";
import { Fragment, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionTitle } from "@/components/section-title";
import styles from "./about.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const about = "I'm a second-year Computer Science student at NIAT, Hyderabad specialising in Generative AI. I work AI-first: I design, build and ship real systems — multi-agent research tools, OCR-powered document RAG assistants, financial indicator dashboards, and Playwright browser automation tools. Right now I'm sharpening my Python and TypeScript fundamentals and open to internships, AI-training work, and freelance projects.";
const words = about.split(" ");
const facts = ["6 projects built", "1 internship", "Telugu · English"];

export function About() {
  const section = useRef<HTMLElement>(null);
  const paragraph = useRef<HTMLParagraphElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const portraitArt = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const portraitFrame = portrait.current;
    if (!portraitFrame) return;

    const media = gsap.matchMedia();
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      reduce: "(prefers-reduced-motion: reduce)",
    }, ({ conditions }) => {
      if (conditions?.reduce) {
        for (const element of [paragraph.current, portraitFrame]) {
          gsap.from(element, {
            opacity: 0,
            duration: 0.32,
            clearProps: "opacity",
            scrollTrigger: { trigger: element, start: "top 94%", once: true },
          });
        }
        return;
      }

      gsap.to("[data-about-word]", {
        opacity: 1,
        ease: "none",
        duration: 0.12,
        stagger: { amount: 0.88 },
        scrollTrigger: { trigger: paragraph.current, start: "top 87%", end: "bottom 44%", scrub: true },
      });
      gsap.fromTo(portraitFrame, { clipPath: "inset(0 100% 0 0)" }, {
        clipPath: "inset(0 0% 0 0)",
        ease: "power3.inOut",
        duration: 0.95,
        clearProps: "clipPath",
        scrollTrigger: { trigger: portraitFrame, start: "top 85%", once: true },
      });

      // Match the portrait's vertical padding so the wipe never clips the parallax travel.
      const compact = matchMedia("(max-width: 768px), (pointer: coarse)");
      const travel = () => compact.matches ? 3 : Number.parseFloat(getComputedStyle(portraitFrame).paddingTop);
      gsap.fromTo(portraitArt.current, { y: () => -travel() }, {
        y: travel,
        ease: "none",
        scrollTrigger: {
          trigger: portraitFrame,
          start: "center 68%",
          end: "center 32%",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }, section);
    return () => media.revert();
  }, { scope: section });

  return (
    <section ref={section} id="about" className="section-stage" aria-labelledby="about-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.frame}`}>
        <SectionTitle id="about-title">About</SectionTitle>
        <div className={styles.layout}>
          <div className={styles.side}>
            <div ref={portrait} className={styles.portrait}>
              <div ref={portraitArt} className={styles.portraitArt}>
                <Image
                  src="/poorna-desk.png"
                  width={1605}
                  height={980}
                  sizes="(max-width: 767px) 88vw, (max-width: 1700px) 45vw, 760px"
                  alt="Poorna Chandu Moida at his desk with a laptop and mug"
                />
              </div>
            </div>
            <ul className={`${styles.facts} font-mono`} aria-label="Quick facts">
              {facts.map((fact) => <li key={fact}>{fact}</li>)}
            </ul>
          </div>
          <p className={styles.copy} ref={paragraph}>
            {words.map((word, index) => (
              <Fragment key={index}>{index > 0 && " "}<span data-about-word>{word}</span></Fragment>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
