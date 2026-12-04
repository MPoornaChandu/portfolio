import Image from "next/image";
import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { projects, projectPreview } from "@/data/projects";
import { WorkPreview } from "./work-preview";
import styles from "./work.module.css";

export function Work() {
  return (
    <section id="work" className="section-stage" aria-labelledby="work-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.frame}`}>
        <SectionTitle id="work-title">Work</SectionTitle>
        <WorkPreview>
          <ol className={styles.list}>
            {projects.map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/work/${project.slug}`}
                  prefetch={false}
                  className={styles.row}
                  data-project-preview={project.slug}
                  data-cursor="view"
                  aria-labelledby={`project-${project.slug}`}
                >
                  <span className={`${styles.number} font-mono`} aria-hidden="true">{project.number}</span>
                  <div className={styles.rowCopy}>
                    <h3 id={`project-${project.slug}`}>{project.name}</h3>
                    <p>{project.oneLiner}</p>
                  </div>
                  <span className={`${styles.tech} font-mono`}>{project.tech.join(" · ")}</span>
                  <span className={`${styles.year} font-mono`}>{project.year}</span>
                  <span className={styles.thumbnail}>
                    <Image src={projectPreview(project.slug)} alt="" fill sizes="(max-width: 480px) 66px, 104px" />
                  </span>
                  <span className={styles.arrow} aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" /></svg>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </WorkPreview>
      </div>
    </section>
  );
}
