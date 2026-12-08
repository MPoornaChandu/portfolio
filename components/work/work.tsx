import Image from "next/image";
import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { jarvisCaseStudy, projects, projectPreview } from "@/data/projects";
import { WorkPreview } from "./work-preview";
import styles from "./work.module.css";

export function Work() {
  return (
    <section id="work" className="section-stage" aria-labelledby="work-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.frame}`}>
        <div className={styles.sectionHeader}>
          <SectionTitle id="work-title">Work</SectionTitle>
          <p className={`${styles.sectionLead} font-mono`}>6 projects · live demos · source code</p>
        </div>

        <WorkPreview>
          <ol className={styles.list}>
            {projects.map((project) => (
              <li key={project.slug}>
                <article className={styles.row} data-project-preview={project.slug}>
                  <span className={`${styles.number} font-mono`} aria-hidden="true">{project.number}</span>

                  <div className={styles.rowCopy}>
                    <div className={styles.titleRow}>
                      <h3>
                        <Link
                          href={`/work/${project.slug}`}
                          prefetch={false}
                          className={styles.titleLink}
                          data-cursor="view"
                        >
                          {project.name}
                        </Link>
                      </h3>
                      <span className={`${styles.statusBadge} font-mono`} data-status={project.status}>{project.statusLabel}</span>
                    </div>
                    <p className={styles.oneLiner}>{project.oneLiner}</p>
                    <p className={`${styles.capability} font-mono`}>Highlight: {project.capability}</p>
                  </div>

                  <div className={styles.metaCol}>
                    <span className={`${styles.tech} font-mono`}>{project.tech.join(" · ")}</span>
                    <div className={styles.rowLinks}>
                      <Link href={`/work/${project.slug}`} prefetch={false} className={`${styles.rowAction} font-mono`}>
                        Case study →
                      </Link>
                      <a href={project.githubUrl} target="_blank" rel="noreferrer" className={`${styles.rowAction} font-mono`}>
                        GitHub
                      </a>
                      {project.status === "live" && project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noreferrer" className={`${styles.rowAction} ${styles.rowActionLive} font-mono`}>
                          Live demo
                        </a>
                      )}
                    </div>
                  </div>

                  <span className={`${styles.year} font-mono`}>{project.year}</span>

                  <Link href={`/work/${project.slug}`} prefetch={false} className={styles.thumbnail} aria-label={`Inspect ${project.name} case study`}>
                    <Image src={projectPreview(project.slug)} alt="" aria-hidden="true" fill sizes="(max-width: 480px) 66px, 104px" />
                  </Link>

                  <Link href={`/work/${project.slug}`} prefetch={false} className={styles.arrow} aria-label={`Open ${project.name} case study`} data-cursor="view">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" /></svg>
                  </Link>
                </article>
              </li>
            ))}
          </ol>
        </WorkPreview>

        <article className={styles.spotlight} aria-labelledby="jarvis-spotlight-title">
          <div className={styles.spotlightCopy}>
            <div className={styles.titleRow}>
              <span className={`${styles.statusBadge} font-mono`} data-status="portfolio">{jarvisCaseStudy.statusLabel}</span>
              <span className={`${styles.spotlightMeta} font-mono`}>PORTFOLIO ENGINEERING CASE STUDY</span>
            </div>
            <h3 id="jarvis-spotlight-title">{jarvisCaseStudy.name}</h3>
            <p>{jarvisCaseStudy.oneLiner}</p>
            <p className={`${styles.capability} font-mono`}>{jarvisCaseStudy.capability}</p>
          </div>
          <div className={styles.spotlightActions}>
            <Link href={`/work/${jarvisCaseStudy.slug}`} className={`${styles.spotlightPrimary} font-mono`}>
              Read JARVIS Case Study →
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
