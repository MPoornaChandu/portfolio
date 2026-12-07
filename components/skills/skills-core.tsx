"use client";

import { openTwin } from "@/components/twin/open-twin";
import { JarvisCore } from "./jarvis-core";
import { useTwinVoice } from "./use-twin-voice";
import styles from "./skills.module.css";

const status = { idle: "", listening: "Listening…", thinking: "Thinking…", speaking: "Speaking…" };

export function SkillsCore() {
  const { supported, phase, muted, transcript, reply, notice, sound, talk, toggleMute } = useTwinVoice();

  return (
    <div className={styles.pinned} data-voice-state={phase}>
      <figure>
        <JarvisCore sound={sound} />
        <figcaption className={`${styles.caption} font-mono`}>JARVIS CORE</figcaption>
      </figure>
      {supported === false && (
        <p className={styles.voiceFallback}>Voice works in Chrome or Edge — or <button type="button" onClick={openTwin}>use the chat</button></p>
      )}
      {supported && (
        <div className={styles.voice} role="group" aria-label="AI twin voice mode">
          <div className={styles.voiceControls}>
            <button
              type="button"
              className={`${styles.voiceButton} ${styles.mic}`}
              title="Talk to my AI twin"
              aria-label={phase === "listening" ? "Stop listening" : "Talk to my AI twin"}
              aria-pressed={phase === "listening"}
              disabled={phase === "thinking"}
              onClick={() => { void talk(); }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="9" y="3" width="6" height="12" rx="3" />
                <path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6" />
              </svg>
            </button>
            <button type="button" className={styles.voiceButton} title={muted ? "Unmute voice" : "Mute voice"} aria-label="Mute AI twin voice" aria-pressed={muted} onClick={toggleMute}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 9v6h4l5 4V5L7 9H3Z" />
                {muted ? <path d="m16 9 5 6m0-6-5 6" /> : <path d="M16 8a5.6 5.6 0 0 1 0 8m3-11a9.5 9.5 0 0 1 0 14" />}
              </svg>
            </button>
            <span className={`${styles.voiceStatus} font-mono`} role="status">{status[phase]}</span>
          </div>
          <div className={styles.voiceCaptions} data-lenis-prevent tabIndex={transcript || reply ? 0 : undefined} role="region" aria-label="Voice conversation">
            {transcript && <p><span className="sr-only">You: </span>{transcript}</p>}
            {notice && <p className={styles.voiceNotice} role="status">{notice}</p>}
            <div role="status">{reply && <p className={styles.voiceReply}><span className="sr-only">AI twin: </span>{reply}</p>}</div>
          </div>
        </div>
      )}
    </div>
  );
}
