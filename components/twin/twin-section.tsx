import { SectionTitle } from "@/components/section-title";
import { profile } from "@/data/profile";
import { AskTwinButton, TwinPreview } from "./twin-preview";
import styles from "./twin.module.css";

const [research, stocks, documents] = profile.projects;
const example = `He built the ${research.name}, ${documents.name} for chatting with PDFs, and ${stocks.name} for stock analysis.`;

export function TwinSection() {
  return (
    <section id="twin" className="section-stage" aria-labelledby="twin-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.sectionFrame}`}>
        <SectionTitle id="twin-title">AI Twin</SectionTitle>
        <div className={styles.sectionActions}>
          <div className={styles.sectionCopy}>
            <p>Ask my AI twin anything about me.</p>
            <AskTwinButton />
          </div>
          <TwinPreview answer={example} />
        </div>
      </div>
    </section>
  );
}
