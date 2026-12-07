"use client";

import { useEffect, useRef, useState } from "react";
import { AI_TWIN_DIALOG_ID, openTwin } from "./open-twin";
import styles from "./twin.module.css";

const question = "What has he built?";

export function AskTwinButton() {
  return <button className={`${styles.openButton} font-mono`} type="button" aria-haspopup="dialog" aria-controls={AI_TWIN_DIALOG_ID} onClick={openTwin}>Ask my AI twin</button>;
}

export function TwinPreview({ answer }: { answer: string }) {
  const preview = useRef<HTMLButtonElement>(null);
  const [length, setLength] = useState(answer.length);

  useEffect(() => {
    const element = preview.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;

    function finish() {
      window.clearInterval(timer);
      setLength(answer.length);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (motion.matches) return;
      let index = 0;
      setLength(index);
      timer = window.setInterval(() => {
        index += 2;
        if (index >= answer.length) finish();
        else setLength(index);
      }, 28);
    }, { threshold: 0.4 });
    observer.observe(element);
    motion.addEventListener("change", finish);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", finish);
      window.clearInterval(timer);
    };
  }, [answer]);

  return (
    <button ref={preview} className={styles.sectionPreview} type="button" aria-haspopup="dialog" aria-controls={AI_TWIN_DIALOG_ID} onClick={openTwin}>
      <span className="sr-only">Open AI Twin chat. Example question: {question} Answer: {answer}</span>
      <span className={styles.previewQuestion} aria-hidden="true">{question}</span>
      <span className={styles.previewAnswer} aria-hidden="true">
        <span className={styles.previewSizer}>{answer}</span>
        <span data-typing={length < answer.length ? "" : undefined}>{answer.slice(0, length)}</span>
      </span>
    </button>
  );
}
