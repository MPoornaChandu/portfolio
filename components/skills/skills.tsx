"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionTitle } from "@/components/section-title";
import { skillGroups } from "@/data/skills";
import { NeuralCore } from "./neural-core";
import styles from "./skills.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Skills({ modelUrl }: { modelUrl: string | null }) {
  const section = useRef<HTMLElement>(null);
  const groups = useRef<HTMLDivElement>(null);
  const motion = useRef({ progress: 0 }).current;

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(motion, {
        progress: 1,
        ease: "none",
        scrollTrigger: { trigger: groups.current, start: "top 85%", end: "bottom 23%", scrub: true },
      });
    });

    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const area = groups.current;
      if (!area) return;
      const tags = Array.from(area.querySelectorAll<HTMLElement>("[data-skill-tag]")).map((tag) => ({
        tag,
        moveX: gsap.quickTo(tag.firstElementChild, "x", { duration: 0.42, ease: "power3.out" }),
        moveY: gsap.quickTo(tag.firstElementChild, "y", { duration: 0.42, ease: "power3.out" }),
      }));
      const radius = 90;
      let frame = 0;
      let x = 0;
      let y = 0;

      function repel() {
        for (const { tag, moveX, moveY } of tags) {
          const rect = tag.getBoundingClientRect();
          const offsetX = rect.left + rect.width / 2 - x;
          const offsetY = rect.top + rect.height / 2 - y;
          const distance = Math.hypot(offsetX, offsetY);
          const strength = 11 * Math.max(0, 1 - distance / radius) ** 2 / Math.max(12, distance);
          moveX(offsetX * strength);
          moveY(offsetY * strength);
        }
        frame = 0;
      }

      function handlePointer(event: PointerEvent) {
        if (event.pointerType !== "mouse") return;
        x = event.clientX;
        y = event.clientY;
        if (!frame) frame = requestAnimationFrame(repel);
      }

      function reset() {
        cancelAnimationFrame(frame);
        frame = 0;
        for (const { moveX, moveY } of tags) {
          moveX(0);
          moveY(0);
        }
      }

      area.addEventListener("pointermove", handlePointer, { passive: true });
      area.addEventListener("pointerleave", reset);
      return () => {
        cancelAnimationFrame(frame);
        area.removeEventListener("pointermove", handlePointer);
        area.removeEventListener("pointerleave", reset);
      };
    });
    return () => media.revert();
  }, { scope: section });

  return (
    <section ref={section} id="skills" className="section-stage" aria-labelledby="skills-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.frame}`}>
        <SectionTitle id="skills-title">Skills</SectionTitle>
        <div className={styles.layout}>
          <figure className={styles.pinned}>
            <NeuralCore modelUrl={modelUrl} motion={motion} />
            <figcaption className={`${styles.caption} font-mono`}>Neural Core</figcaption>
          </figure>

          <div ref={groups} className={styles.groups}>
            {skillGroups.map(({ title, id, tags }) => (
              <section className={styles.group} key={id} aria-labelledby={`skill-group-${id}`}>
                <h3 id={`skill-group-${id}`}>{title}</h3>
                <ul className={`${styles.tags} font-mono`}>
                  {tags.map((tag) => (
                    <li key={tag} data-skill-tag>
                      <span className={styles.tagMotion}><span className={styles.tag}>{tag}</span></span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
