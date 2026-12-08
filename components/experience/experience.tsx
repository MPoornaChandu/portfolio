"use client";

import Link from "next/link";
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
              <p className={`${styles.date} font-mono`}><time dateTime="2026-06">Jun 2026</time> · 1 Month · Remote</p>
              <div>
                <h3>Full Stack AI Native Intern</h3>
                <p className={styles.organization}>Eagle Box Cricket</p>
                <p className={styles.problemNote}>
                  <strong>Business problem:</strong> Box cricket tournament operations needed one system to manage teams, schedule fixtures, validate ball-accurate cricket overs, compute Net Run Rate standings, and stream public scoreboards without exposing organizer scoring routes.
                </p>
                <ul className={styles.highlights}>
                  <li><strong>Responsibilities &amp; features contributed:</strong> Built team lifecycle, fixture scheduling, and match-result workflows with cricket overs validation (0–5 balls per over) and sortable NRR standings.</li>
                  <li><strong>Architecture &amp; stack:</strong> Implemented responsive Next.js, TypeScript, Tailwind CSS, and Framer Motion views backed by Supabase Realtime + 5s polling fallback, auth-guarded <code>/admin/*</code> routes, and CSV/print exports.</li>
                  <li><strong>Technical challenge solved:</strong> Replaced naive decimal overs arithmetic with exact ball-count conversion so scores like <code>18.4</code> overs compute run rates and NRR accurately.</li>
                  <li><strong>Outcome &amp; deliverables:</strong> Shipped the tournament manager workflow within the one-month internship using AI-assisted development, with full source code and SQL schema documented on GitHub.</li>
                </ul>
                <div className={styles.entryLinks}>
                  <Link href="/work/eagle-box-cricket" className={`${styles.certificate} font-mono`}>View Eagle Box Cricket case study →</Link>
                  {certificateUrl && <a href={certificateUrl} className={`${styles.certificate} font-mono`}>Internship certificate</a>}
                </div>
              </div>
            </li>
            <li className={styles.entry}>
              <p className={`${styles.date} font-mono`}><time dateTime="2025">2025</time>–<time dateTime="2029">2029</time></p>
              <div>
                <h3>Education</h3>
                <p className={styles.organization}>NxtWave Institute of Advanced Technologies (NIAT), Hyderabad</p>
                <p className={styles.detail}>B.Tech in Computer Science and Engineering (Generative AI) · 2nd Year</p>
              </div>
            </li>
            <li className={styles.entry}>
              <p className={`${styles.date} font-mono`}><time dateTime="2026-06">Jun 2026</time></p>
              <div>
                <h3>Certifications</h3>
                <p className={styles.organization}>University of Washington via Coursera</p>
                <p className={styles.detail}>Public Speaking · 3 courses (Introduction to Public Speaking, Speaking to Inform, Speaking to Persuade)</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
