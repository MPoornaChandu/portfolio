import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChromeText } from "@/components/chrome-text";
import { SiteNav } from "@/components/site-nav";
import { ProjectImage } from "@/components/work/project-image";
import { ProjectLink } from "@/components/work/project-link";
import styles from "@/components/work/case-study.module.css";
import { projects, projectPreview } from "@/data/projects";
import { SITE_URL, siteName } from "@/data/site";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const title = `${project.name} — ${siteName}`;
  const url = `${SITE_URL}/work/${project.slug}`;
  return {
    title,
    description: project.oneLiner,
    alternates: { canonical: url },
    openGraph: { title, description: project.oneLiner, url, siteName, type: "website", images: [`${SITE_URL}${projectPreview(project.slug)}`] },
    twitter: { card: "summary_large_image", title, description: project.oneLiner, images: [`${SITE_URL}${projectPreview(project.slug)}`] },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const resumeAvailable = existsSync(join(process.cwd(), "public", "resume.pdf"));

  return (
    <>
      <SiteNav resumeAvailable={resumeAvailable} onProjectPage />
      <main id="main" tabIndex={-1}>
        <article className={`stage-frame ${styles.frame}`}>
          <header className={styles.intro}>
            <div className={`${styles.rail} font-mono`}>
              <Link href="/#work" className={styles.back}>All work</Link>
              <span>{project.year}</span>
            </div>
            <ChromeText as="h1" className={styles.title}>{project.name}</ChromeText>
            <p className={styles.lead}>{project.oneLiner}</p>
          </header>

          <ProjectImage src={projectPreview(project.slug)} alt={project.liveUrl ? `${project.name} web app preview` : "Illustration of the Jarvis-X terminal interface"} />

          <div className={styles.details}>
            <div className={styles.story}>
              <section aria-labelledby="project-problem">
                <h2 id="project-problem">The problem</h2>
                <p>{project.problem}</p>
              </section>
              <section aria-labelledby="project-built">
                <h2 id="project-built">What I built</h2>
                <ul>{project.built.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            </div>
            <aside className={styles.aside}>
              <h2>Tech stack</h2>
              <ul className={`${styles.tags} font-mono`}>{project.tech.map((item) => <li key={item}>{item}</li>)}</ul>
              <div className={styles.actions}>
                {project.liveUrl && <ProjectLink href={project.liveUrl} primary>Live</ProjectLink>}
                <ProjectLink href={project.githubUrl}>GitHub</ProjectLink>
              </div>
            </aside>
          </div>

          <Link className={styles.next} href={`/work/${next.slug}`}>
            <span>
              <span className={`${styles.nextLabel} font-mono`}>Next project</span>
              <span className={styles.nextName}>{next.name}</span>
            </span>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.3" /></svg>
          </Link>
        </article>
      </main>
    </>
  );
}
