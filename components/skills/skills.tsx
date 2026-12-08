"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SectionTitle } from "@/components/section-title";
import { allCaseStudies } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import styles from "./skills.module.css";

const SkillsCore = dynamic(() => import("./skills-core").then((m) => m.SkillsCore));

gsap.registerPlugin(useGSAP);

const projectsBySlug = new Map(allCaseStudies.map((project) => [project.slug, project]));

export function Skills() {
  const section = useRef<HTMLElement>(null);
  const groups = useRef<HTMLDivElement>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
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
        <p className={`${styles.skillsHint} font-mono`}>Select any technology to view the projects where it was implemented.</p>
        <div className={styles.layout}>
          <SkillsCore />

          <div ref={groups} className={styles.groups}>
            {skillGroups.map(({ title, id, skills }) => {
              const activeInGroup = skills.find((skill) => skill.name === selectedSkill);
              const linkedProjects = activeInGroup
                ? activeInGroup.projects.map((slug) => projectsBySlug.get(slug)).filter((p): p is NonNullable<typeof p> => Boolean(p))
                : [];

              return (
                <section className={styles.group} key={id} aria-labelledby={`skill-group-${id}`}>
                  <h3 id={`skill-group-${id}`}>{title}</h3>
                  <ul className={`${styles.tags} font-mono`}>
                    {skills.map((skill) => {
                      const active = selectedSkill === skill.name;
                      return (
                        <li key={skill.name} data-skill-tag>
                          <span className={styles.tagMotion}>
                            <button
                              type="button"
                              className={styles.tag}
                              aria-pressed={active}
                              onClick={() => setSelectedSkill((prev) => (prev === skill.name ? null : skill.name))}
                            >
                              {skill.name}
                            </button>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  {activeInGroup && linkedProjects.length > 0 && (
                    <div className={styles.skillEvidence} role="region" aria-label={`Projects using ${activeInGroup.name}`}>
                      <span className={`${styles.skillEvidenceLabel} font-mono`}>Used in ({linkedProjects.length}):</span>
                      <div className={styles.skillProjectLinks}>
                        {linkedProjects.map((project) => (
                          <Link key={project.slug} href={`/work/${project.slug}`} className={`${styles.skillProjectLink} font-mono`}>
                            {project.name} →
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
