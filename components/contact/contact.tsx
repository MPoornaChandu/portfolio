import { HyderabadClock } from "@/components/hyderabad-clock";
import { ResumeControl } from "@/components/resume-control";
import { SectionTitle } from "@/components/section-title";
import { EmailLink } from "./email-link";
import styles from "./contact.module.css";

export function Contact({ resumeAvailable }: { resumeAvailable: boolean }) {
  return (
    <section id="contact" className={`section-stage ${styles.section}`} aria-labelledby="contact-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.frame}`}>
        <SectionTitle id="contact-title" className={styles.title}>Let&apos;s Build</SectionTitle>
        <div className={styles.links}>
          <EmailLink address="poornachandu343@gmail.com" />
          <nav className={`${styles.profiles} font-mono`} aria-label="Contact profiles">
            <a href="https://www.linkedin.com/in/moida-poorna-chandu" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://github.com/MPoornaChandu" target="_blank" rel="noreferrer">GitHub</a>
            {resumeAvailable && <ResumeControl magnetic />}
          </nav>
        </div>
        <footer className={`${styles.footer} font-mono`}>
          <HyderabadClock />
          <small>© 2026 Poorna Chandu Moida</small>
        </footer>
      </div>
    </section>
  );
}
