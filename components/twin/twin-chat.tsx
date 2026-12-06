"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent } from "react";
import { AI_TWIN_DIALOG_ID, openTwin } from "./open-twin";
import { useTwinCinematic } from "./use-twin-cinematic";
import { cinematicPath } from "./twin-media";
import styles from "./twin.module.css";

type Turn = { id: number; question: string; answer: string };
type StreamEvent = { text: string } | { error: string };

const suggestions = [
  "What has he built?",
  "What tech does he use?",
  "Is he open to work?",
  "Tell me about his internship",
];

const maxLength = 500;
const connectionError = "Couldn’t reach the AI twin. Please try again.";

export function TwinChat() {
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const followLatest = useRef(true);
  const turnId = useRef(0);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [helmetFailed, setHelmetFailed] = useState(false);

  const scrollToLatest = useCallback(() => {
    if (transcript.current && followLatest.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, []);
  const preloadTwin = useTwinCinematic({ dialog, launcher, stage }, scrollToLatest);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    const area = transcript.current;
    if (area && followLatest.current) area.scrollTop = area.scrollHeight;
  }, [turns, pending, notice]);

  async function send(value: string) {
    const message = value.trim();
    if (!message || value.length > maxLength || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const id = ++turnId.current;
    followLatest.current = true;
    setNotice("");
    setQuestion("");
    setTurns((previous) => [...previous, { id, question: message, answer: "" }]);
    setPending(true);

    try {
      const response = await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const failure = await response.json().catch(() => null);
        setNotice(typeof failure?.error === "string" ? failure.error : connectionError);
        return;
      }
      if (!response.body) throw new Error("Missing response stream");

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      let answer = "";

      function accept(line: string) {
        if (!line.trim()) return;
        const event: StreamEvent = JSON.parse(line);
        if ("error" in event) setNotice(event.error);
        else answer += event.text;
      }

      try {
        while (true) {
          const { done, value: chunk } = await reader.read();
          if (done) {
            accept(buffer);
            break;
          }
          const lines = (buffer + chunk).split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) accept(line);
          const visibleAnswer = answer;
          setTurns((previous) => previous.map((turn) => turn.id === id ? { ...turn, answer: visibleAnswer } : turn));
        }
      } finally {
        reader.releaseLock();
      }
      setTurns((previous) => previous.map((turn) => turn.id === id ? { ...turn, answer } : turn));
    } catch {
      if (!controller.signal.aborted) setNotice(connectionError);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(question);
  }

  function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    void send(question);
  }

  function tiltHelmet(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse" || !matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
    const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
    button.style.setProperty("--tilt-x", `${y * -21}deg`);
    button.style.setProperty("--tilt-y", `${x * 23}deg`);
    button.style.setProperty("--pull-x", `${x * 12}px`);
    button.style.setProperty("--pull-y", `${y * 12}px`);
  }

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className={styles.floating}
        onClick={openTwin}
        onFocus={preloadTwin}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") preloadTwin(); }}
        onPointerMove={tiltHelmet}
        onPointerLeave={(event) => {
          for (const property of ["--tilt-x", "--tilt-y", "--pull-x", "--pull-y"]) event.currentTarget.style.removeProperty(property);
        }}
        aria-haspopup="dialog"
        aria-controls={AI_TWIN_DIALOG_ID}
        aria-label="Ask my AI twin"
        aria-expanded={false}
      >
        <span className={styles.helmet} aria-hidden="true">
          {helmetFailed ? <span className={styles.helmetFallback} /> : (
            <>
              {(["idle", "active"] as const).map((appearance) => {
                const path = `${cinematicPath}helmet/helmet_${appearance}`;
                return (
                  <picture key={appearance} className={appearance === "active" ? styles.eyes : undefined}>
                    <source media="(max-width: 767px), (pointer: coarse)" srcSet={`${path}_72.webp 1x, ${path}_144.webp 2x`} />
                    <source srcSet={`${path}_144.webp 1x, ${path}.webp 2x`} />
                    <Image src={`${path}_144.webp`} width={144} height={144} loading="eager" unoptimized alt="" onError={appearance === "idle" ? () => setHelmetFailed(true) : undefined} />
                  </picture>
                );
              })}
            </>
          )}
        </span>
        <span className={`${styles.tooltip} font-mono`} aria-hidden="true">Ask my AI Twin</span>
      </button>

      <div ref={stage} className={styles.flight} aria-hidden="true" data-twin-stage>
        <div className={styles.actor} data-twin-actor><canvas /></div>
        <canvas className={styles.sparks} data-twin-sparks />
      </div>

      <dialog id={AI_TWIN_DIALOG_ID} ref={dialog} className={`twin-panel ${styles.panel}`} aria-labelledby="ai-twin-panel-title" data-lenis-prevent>
        <div className={styles.panelLayout}>
          <header className={styles.panelHeader}>
            <div className={styles.panelIdentity}>
              <span className={styles.reactor} aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M6 11h28L20 34 6 11Z"/><path d="M12 15h16l-8 14-8-14Z"/></svg></span>
              <div><span className={`${styles.panelLabel} font-mono`}>AI TWIN</span><h2 id="ai-twin-panel-title" className={styles.panelTitle}>JARVIS</h2></div>
            </div>
            <button type="button" className={styles.close} aria-label="Close AI Twin chat" data-twin-close>
              <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="m6 6 12 12m0-12L6 18" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            </button>
          </header>

          <div
            className={styles.transcript}
            ref={transcript}
            onScroll={(event) => {
              const area = event.currentTarget;
              followLatest.current = area.scrollHeight - area.scrollTop - area.clientHeight < 64;
            }}
          >
            {!turns.length && (
              <div className={styles.welcome}>
                <p>Ask my AI twin anything about me.</p>
                <div className={styles.suggestions} aria-label="Suggested questions" role="group">
                  {suggestions.map((item) => <button key={item} type="button" onClick={() => { void send(item); }}>{item}</button>)}
                </div>
              </div>
            )}

            <div className={styles.turns} role="log" aria-label="Conversation" aria-busy={pending}>
              {turns.map((turn, index) => (
                <div className={styles.turn} key={turn.id}>
                  <p className={styles.question}><span className="sr-only">You: </span>{turn.question}</p>
                  {turn.answer ? <p className={styles.answer}><span className="sr-only">AI Twin: </span>{turn.answer.trim()}</p> : pending && index === turns.length - 1 && <p className={styles.waiting}>Thinking…</p>}
                </div>
              ))}
            </div>
            {notice && <p className={styles.notice} role="status">{notice}</p>}
          </div>

          <form className={styles.form} onSubmit={submit}>
            <label className="sr-only" htmlFor="ai-twin-question">Your question</label>
            <div className={styles.composer}>
              <textarea id="ai-twin-question" rows={2} value={question} maxLength={maxLength} placeholder="Type a question…" onChange={(event) => setQuestion(event.target.value)} onKeyDown={submitOnEnter} />
              <button className={`${styles.send} font-mono`} type="submit" disabled={pending || !question.trim()}>Send</button>
            </div>
            <span className={`${styles.counter} font-mono`}>{question.length}/{maxLength}</span>
          </form>
        </div>
      </dialog>
    </>
  );
}
