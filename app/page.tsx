import { existsSync } from "node:fs";
import { join } from "node:path";
import dynamic from "next/dynamic";
import { About } from "@/components/about/about";
import { Hero } from "@/components/hero/hero";
import { SiteNav } from "@/components/site-nav";

const Skills = dynamic(() => import("@/components/skills/skills").then((m) => m.Skills));
const Work = dynamic(() => import("@/components/work/work").then((m) => m.Work));
const Experience = dynamic(() => import("@/components/experience/experience").then((m) => m.Experience));
const TwinSection = dynamic(() => import("@/components/twin/twin-section").then((m) => m.TwinSection));
const Contact = dynamic(() => import("@/components/contact/contact").then((m) => m.Contact));

export default function Home() {
  const resumeAvailable = existsSync(join(process.cwd(), "public", "resume.pdf"));
  const certificateUrl = existsSync(join(process.cwd(), "public", "internship-certificate.pdf")) ? "/internship-certificate.pdf" : undefined;

  return (
    <>
      <SiteNav resumeAvailable={resumeAvailable} />
      <main id="main" tabIndex={-1}>
        <Hero resumeAvailable={resumeAvailable} />
        <About />
        <Skills />
        <Work />
        <Experience certificateUrl={certificateUrl} />
        <TwinSection />
        <Contact resumeAvailable={resumeAvailable} />
      </main>
    </>
  );
}
