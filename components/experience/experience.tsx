"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionTitle } from "@/components/section-title";
import styles from "./experience.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Experience({ certificateUrl }: { certificateUrl?: string }) {
  const timeline = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(progress.current, { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: timeline.current, start: "top 82%", end: "bottom 62%", scrub: true },
      });
    });
    return () => media.revert();
  }, { scope: timeline });

  return (
    <section id="experience" className="section-stage" aria-labelledby="experience-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.frame}`}>
        <SectionTitle id="experience-title">Experience</SectionTitle>
        <div className={styles.timeline} ref={timeline}>
          <div className={styles.track} aria-hidden="true"><span ref={progress} /></div>
          <ol className={styles.entries}>
            <li className={styles.entry}>
              <p className={`${styles.date} font-mono`}><time dateTime="2026-06">Jun 2026</time> · Remote</p>
              <div>
                <h3>Full Stack AI Native Intern</h3>
                <p className={styles.organization}>Eagle Box Cricket</p>
                <ul className={styles.highlights}>
                  <li>Built a fixture and points-table manager for Eagle Box Cricket.</li>
                  <li>Developed a responsive dashboard with Next.js, TypeScript, Tailwind CSS, and Framer Motion.</li>
                  <li>Shipped the project in one month using AI-assisted development.</li>
                </ul>
                {certificateUrl && <a href={certificateUrl} className={`${styles.certificate} font-mono`}>Internship certificate</a>}
              </div>
            </li>
            <li className={styles.entry}>
              <p className={`${styles.date} font-mono`}><time dateTime="2025">2025</time>–<time dateTime="2029">2029</time></p>
              <div>
                <h3>Education</h3>
                <p className={styles.organization}>NIAT</p>
                <p className={styles.detail}>B.Tech CSE (Generative AI)</p>
              </div>
            </li>
            <li className={styles.entry}>
              <p className={`${styles.date} font-mono`}><time dateTime="2026">2026</time></p>
              <div>
                <h3>Certifications</h3>
                <p className={styles.organization}>University of Washington via Coursera</p>
                <p className={styles.detail}>Public Speaking · 3 courses</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
