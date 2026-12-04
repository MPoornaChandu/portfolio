import { existsSync } from "node:fs";
import { join } from "node:path";
import { About } from "@/components/about/about";
import { Contact } from "@/components/contact/contact";
import { Experience } from "@/components/experience/experience";
import { Hero } from "@/components/hero/hero";
import { SectionTitle } from "@/components/section-title";
import { Skills } from "@/components/skills/skills";
import { SiteNav } from "@/components/site-nav";
import { Work } from "@/components/work/work";

export default function Home() {
  const resumeAvailable = existsSync(join(process.cwd(), "public", "resume.pdf"));
  const certificateUrl = existsSync(join(process.cwd(), "public", "internship-certificate.pdf")) ? "/internship-certificate.pdf" : undefined;
  const neuralCore = existsSync(join(process.cwd(), "public", "models", "neural-core.glb")) ? "/models/neural-core.glb" : null;

  return (
    <>
      <SiteNav resumeAvailable={resumeAvailable} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Skills modelUrl={neuralCore} />
        <Work />
        <Experience certificateUrl={certificateUrl} />
        <section id="twin" className="section-stage" aria-labelledby="twin-title" tabIndex={-1}>
          <div className="stage-frame"><SectionTitle id="twin-title">AI Twin</SectionTitle></div>
        </section>
        <Contact resumeAvailable={resumeAvailable} />
      </main>
    </>
  );
}
