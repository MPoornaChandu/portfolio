"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./case-study.module.css";

const clips = [
  { id: "assembly", label: "01 · Assembly", duration: "0.6s · 60fps", src: "/twin/cinematic/desktop/assembly.webm" },
  { id: "takeoff", label: "02 · Takeoff", duration: "1.5s · 60fps", src: "/twin/cinematic/desktop/takeoff.webm" },
  { id: "landing", label: "03 · Landing", duration: "1.2s · 60fps", src: "/twin/cinematic/desktop/landing.webm" },
  { id: "retraction", label: "04 · Retraction", duration: "0.5s · 60fps", src: "/twin/cinematic/desktop/retraction.webm" },
] as const;

export function JarvisMediaPreview() {
  const [activeClip, setActiveClip] = useState<(typeof clips)[number]["id"] | null>(null);
  const current = clips.find((clip) => clip.id === activeClip);

  return (
    <figure className={styles.jarvisMedia}>
      <div className={styles.jarvisMediaTop}>
        <div>
          <span className={`${styles.jarvisEyebrow} font-mono`}>CLICK-TO-PLAY PREVIEW · LAZY LOADED</span>
          <p className={styles.jarvisMediaNote}>Select a Blender sequence below to preview the transparent WebM clip on demand without autoplaying multiple videos.</p>
        </div>
        <div className={styles.jarvisClipTabs} role="group" aria-label="JARVIS animation sequence selector">
          {clips.map((clip) => (
            <button
              key={clip.id}
              type="button"
              className={`${styles.jarvisClipButton} font-mono`}
              aria-pressed={activeClip === clip.id}
              onClick={() => setActiveClip((prev) => (prev === clip.id ? null : clip.id))}
            >
              {clip.label} <span>{clip.duration}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.jarvisStage}>
        {current ? (
          <video
            key={current.id}
            className={styles.jarvisVideo}
            src={current.src}
            autoPlay
            loop
            muted
            playsInline
            controls
            aria-label={`${current.label} Blender animation preview`}
          />
        ) : (
          <div className={styles.jarvisPoster}>
            <Image
              src="/twin/cinematic/helmet/helmet_active.webp"
              alt="JARVIS Iron Man helmet launcher preview"
              width={180}
              height={180}
              priority
              unoptimized
            />
            <div className={styles.jarvisPosterCopy}>
              <span className="font-mono">480 × 720 · VP9 Alpha + WebP Atlas Fallback</span>
              <p>Click any clip button above to load and play the sequence on demand, or click the floating helmet at bottom-right to trigger the full live choreography.</p>
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}
