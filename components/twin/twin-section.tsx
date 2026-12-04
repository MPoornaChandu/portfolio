"use client";

import { SectionTitle } from "@/components/section-title";
import { AI_TWIN_DIALOG_ID, openTwin } from "./open-twin";
import styles from "./twin.module.css";

export function TwinSection() {
  return (
    <section id="twin" className="section-stage" aria-labelledby="twin-title" tabIndex={-1}>
      <div className={`stage-frame ${styles.sectionFrame}`}>
        <SectionTitle id="twin-title">AI Twin</SectionTitle>
        <div className={styles.sectionActions}>
          <p>Ask my AI twin anything about me.</p>
          <button className={`${styles.openButton} font-mono`} type="button" aria-haspopup="dialog" aria-controls={AI_TWIN_DIALOG_ID} onClick={openTwin}>
            Ask my AI twin
          </button>
        </div>
      </div>
    </section>
  );
}
