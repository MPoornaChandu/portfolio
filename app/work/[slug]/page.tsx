import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChromeText } from "@/components/chrome-text";
import { SiteNav } from "@/components/site-nav";
import { ArchitectureDiagram } from "@/components/work/architecture-diagram";
import { JarvisMediaPreview } from "@/components/work/jarvis-media-preview";
import { ProjectImage } from "@/components/work/project-image";
import { ProjectLink } from "@/components/work/project-link";
import styles from "@/components/work/case-study.module.css";
import { projectDiagrams } from "@/data/diagrams";
import { allCaseStudies, projectPreview } from "@/data/projects";
import { SITE_URL, siteName } from "@/data/site";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allCaseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = allCaseStudies.find((item) => item.slug === slug);
  if (!project) notFound();
  const title = `${project.name} — ${siteName}`;
  const url = `${SITE_URL}/work/${project.slug}`;
  const image = project.slug === "jarvis-portfolio-assistant"
    ? `${SITE_URL}/opengraph-image`
    : `${SITE_URL}${projectPreview(project.slug)}`;
  return {
    title,
    description: project.overview,
    alternates: { canonical: url },
    openGraph: { title, description: project.overview, url, siteName, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description: project.overview, images: [image] },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const index = allCaseStudies.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const project = allCaseStudies[index];
  const next = allCaseStudies[(index + 1) % allCaseStudies.length];
  const resumeAvailable = existsSync(join(process.cwd(), "public", "resume.pdf"));
  const diagrams = projectDiagrams[project.slug] ?? [];
  const isJarvis = project.slug === "jarvis-portfolio-assistant";

  return (
    <>
      <SiteNav resumeAvailable={resumeAvailable} onProjectPage />
      <main id="main" tabIndex={-1}>
        <article className={`stage-frame ${styles.frame}`}>
          <header className={styles.intro}>
            <div className={`${styles.rail} font-mono`}>
              <Link href="/#work" className={styles.back}>← All work</Link>
              <div className={styles.railRight}>
                <span className={styles.statusPill} data-status={project.status}>{project.statusLabel}</span>
                <span>{project.year}</span>
              </div>
            </div>
            <ChromeText as="h1" className={styles.title}>{project.name}</ChromeText>
            <p className={styles.lead}>{project.overview}</p>
            <dl className={styles.metricsStrip}>
              {project.metrics.map((metric) => (
                <div key={metric.label} className={styles.metricCell}>
                  <dt className="font-mono">{metric.label}</dt>
                  <dd>{metric.value}</dd>
                </div>
              ))}
            </dl>
          </header>

          {isJarvis ? (
            <JarvisMediaPreview />
          ) : (
            <ProjectImage
              src={projectPreview(project.slug)}
              alt={
                project.slug === "jarvis-x"
                  ? "Illustration of the Jarvis-X terminal interface"
                  : `${project.name} interface preview`
              }
            />
          )}

          <div className={styles.details}>
            <div className={styles.story}>
              <div className={styles.twoCol}>
                <section aria-labelledby="project-problem">
                  <h2 id="project-problem">Problem Statement</h2>
                  <p>{project.problem}</p>
                </section>
                <section aria-labelledby="project-solution">
                  <h2 id="project-solution">Proposed Solution</h2>
                  <p>{project.solution}</p>
                </section>
              </div>

              {diagrams.length > 0 && (
                <section aria-labelledby="project-architecture">
                  <h2 id="project-architecture">System Architecture</h2>
                  <ArchitectureDiagram diagrams={diagrams} />
                </section>
              )}

              <section aria-labelledby="project-features">
                <h2 id="project-features">Key Features</h2>
                <ul>{project.features.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>

              <section aria-labelledby="project-testing">
                <h2 id="project-testing">Testing &amp; Validation</h2>
                <ul>{project.testing.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>

              <section aria-labelledby="project-deep-dive">
                <h2 id="project-deep-dive">Engineering Deep Dive</h2>
                <div className={styles.accordions}>
                  <details className={styles.accordion} open>
                    <summary className="font-mono">Technical Implementation</summary>
                    <ul>{project.implementation.map((item) => <li key={item}>{item}</li>)}</ul>
                  </details>
                  <details className={styles.accordion}>
                    <summary className="font-mono">Engineering Challenges &amp; Solutions</summary>
                    <ul>{project.challenges.map((item) => <li key={item}>{item}</li>)}</ul>
                  </details>
                  <details className={styles.accordion}>
                    <summary className="font-mono">Important Design Decisions</summary>
                    <ul>{project.designDecisions.map((item) => <li key={item}>{item}</li>)}</ul>
                  </details>
                  <details className={styles.accordion}>
                    <summary className="font-mono">Current Limitations</summary>
                    <ul>{project.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
                  </details>
                  <details className={styles.accordion}>
                    <summary className="font-mono">Future Improvements</summary>
                    <ul>{project.future.map((item) => <li key={item}>{item}</li>)}</ul>
                  </details>
                </div>
              </section>
            </div>

            <aside className={styles.aside}>
              <h2>Tech stack</h2>
              <ul className={`${styles.tags} font-mono`}>{project.tech.map((item) => <li key={item}>{item}</li>)}</ul>

              <div className={styles.actions}>
                {project.status === "live" && project.liveUrl && (
                  <ProjectLink href={project.liveUrl} primary>Live Demo</ProjectLink>
                )}
                {isJarvis && (
                  <Link href="/#twin" className={`${styles.outbound} font-mono`}>
                    <span className={styles.outboundPrimary}>Try JARVIS Live</span>
                  </Link>
                )}
                <ProjectLink href={project.githubUrl}>GitHub Repo</ProjectLink>
              </div>

              {project.status === "restricted" && (
                <p className={`${styles.statusNotice} font-mono`}>
                  Note: Admin routes require Supabase Auth. Public deployment reference (<code>eagle-box-cricket-iota.vercel.app</code>) did not resolve on 2026-12-08 DNS check, so this project is marked source-available / restricted rather than a public live demo.
                </p>
              )}
              {project.status === "source" && (
                <p className={`${styles.statusNotice} font-mono`}>
                  Local CLI tool: runs with Python and Playwright Chromium on desktop; no hosted web URL.
                </p>
              )}
            </aside>
          </div>

          <Link className={styles.next} href={`/work/${next.slug}`}>
            <span>
              <span className={`${styles.nextLabel} font-mono`}>Next case study</span>
              <span className={styles.nextName}>{next.name}</span>
            </span>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.3" /></svg>
          </Link>
        </article>
      </main>
    </>
  );
}
