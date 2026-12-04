import { existsSync } from "node:fs";
import { join } from "node:path";
import { About } from "@/components/about/about";
import { Hero } from "@/components/hero/hero";
import { SectionTitle } from "@/components/section-title";
import { Skills } from "@/components/skills/skills";
import { SiteNav } from "@/components/site-nav";
import { Work } from "@/components/work/work";

const sections = [
  { id: "experience", title: "Experience" },
  { id: "twin", title: "AI Twin" },
  { id: "contact", title: "Let’s Build" },
];

export default function Home() {
  const resumeAvailable = existsSync(join(process.cwd(), "public", "resume.pdf"));
  const neuralCore = existsSync(join(process.cwd(), "public", "models", "neural-core.glb")) ? "/models/neural-core.glb" : null;

  return (
    <>
      <SiteNav resumeAvailable={resumeAvailable} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Skills modelUrl={neuralCore} />
        <Work />
        {sections.map(({ id, title }) => (
          <section key={id} id={id} className="section-stage" aria-labelledby={`${id}-title`} tabIndex={-1}>
            <div className="stage-frame">
              <SectionTitle id={`${id}-title`}>{title}</SectionTitle>
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
