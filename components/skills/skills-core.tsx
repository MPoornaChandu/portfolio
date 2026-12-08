"use client";

import { useState } from "react";
import { openTwin } from "@/components/twin/open-twin";
import { JarvisCore } from "./jarvis-core";
import { useTwinVoice } from "./use-twin-voice";
import styles from "./skills.module.css";

const status = { idle: "", listening: "Listening…", thinking: "Thinking…", speaking: "Speaking…" };

export function SkillsCore() {
  const { supported, phase, muted, transcript, reply, notice, sound, talk, toggleMute } = useTwinVoice();
  const [micBounce, setMicBounce] = useState(0);
  const [muteBounce, setMuteBounce] = useState(0);
  const micOn = phase === "listening";
  const micLabel = micOn ? "Turn off microphone" : "Turn on microphone";
  const muteLabel = muted ? "Unmute AI twin voice" : "Mute AI twin voice";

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
              title={micLabel}
              aria-label={micLabel}
              aria-pressed={micOn}
              data-bounce={micBounce > 0 ? (micBounce % 2 ? "a" : "b") : undefined}
              disabled={phase === "thinking"}
              onClick={() => {
                setMicBounce((id) => id + 1);
                void talk();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="9" y="3" width="6" height="12" rx="3" />
                <path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6" />
                <path className={styles.strikeHalo} pathLength={1} d="M4 4 20 20" />
                <path className={styles.strikeLine} pathLength={1} d="M4 4 20 20" />
              </svg>
              {micOn && <span className={styles.micListeningRing} aria-hidden="true" />}
            </button>
            <button
              type="button"
              className={`${styles.voiceButton} ${styles.muteButton}`}
              title={muteLabel}
              aria-label={muteLabel}
              aria-pressed={muted}
              data-bounce={muteBounce > 0 ? (muteBounce % 2 ? "a" : "b") : undefined}
              onClick={() => {
                setMuteBounce((id) => id + 1);
                toggleMute();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 9v6h4l5 4V5L7 9H3Z" />
                <path className={styles.speakerWaves} d="M16 8a5.6 5.6 0 0 1 0 8m3-11a9.5 9.5 0 0 1 0 14" />
                <path className={styles.strikeHalo} pathLength={1} d="M4 4 20 20" />
                <path className={styles.strikeLine} pathLength={1} d="M4 4 20 20" />
              </svg>
              {muteBounce > 0 && <span key={muteBounce} className={styles.mutePulse} aria-hidden="true" />}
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
