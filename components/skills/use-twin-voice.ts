import { useEffect, useRef, useState } from "react";
import { maxTwinQuestionLength, requestTwin, twinErrorMessage } from "@/components/twin/request-twin";

type VoicePhase = "idle" | "listening" | "thinking" | "speaking";
export type CoreVoiceSignal = {
  phase: VoicePhase;
  readMicLevel?: () => number;
  lastSpokenBoundary: number;
};

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<RecognitionResult> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: (track?: MediaStreamTrack) => void;
  stop: () => void;
  abort: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
type Capture = {
  recognition: Recognition;
  context?: AudioContext;
  stream?: MediaStream;
  started: boolean;
  final: string;
};

const muteKey = "portfolio:twin-voice-muted";
const permissionDenied = "Microphone access was denied. Allow it in your browser settings or use the chat.";
const noSpeech = "I didn’t hear a question. Tap the microphone to try again.";

function recognitionClass() {
  const browser = window as SpeechWindow;
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

function releaseCapture(capture: Capture, abort: boolean) {
  const { recognition, stream, context } = capture;
  recognition.onresult = recognition.onerror = recognition.onend = null;
  if (abort && capture.started) {
    try { recognition.abort(); } catch { /* The recognizer may already have ended. */ }
  }
  stream?.getTracks().forEach((track) => track.stop());
  if (context && context.state !== "closed") void context.close().catch(() => {});
}

function createMicMeter(context: AudioContext, stream: MediaStream) {
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);

  return () => {
    analyser.getFloatTimeDomainData(samples);
    let power = 0;
    for (const sample of samples) power += sample * sample;
    return Math.min(1, Math.max(0, (Math.sqrt(power / samples.length) - 0.012) * 7));
  };
}

function englishVoice(synthesis: SpeechSynthesis) {
  const voices = synthesis.getVoices();
  for (const language of ["en-in", "en-gb", "en-us"]) {
    const voice = voices.find(({ lang }) => lang.toLowerCase() === language);
    if (voice) return voice;
  }
  return voices.find(({ lang }) => /^en(?:-|$)/i.test(lang));
}

export function useTwinVoice() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<VoicePhase>("idle");
  const [muted, setMuted] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");
  const sound = useRef<CoreVoiceSignal>({ phase: "idle", lastSpokenBoundary: -Infinity });
  const capture = useRef<Capture | null>(null);
  const request = useRef<AbortController | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const mute = useRef(false);

  useEffect(() => {
    setSupported(Boolean(recognitionClass()) && typeof navigator.mediaDevices?.getUserMedia === "function"
      && typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance === "function");
    try { mute.current = localStorage.getItem(muteKey) === "true"; } catch { /* Storage can be disabled. */ }
    setMuted(mute.current);

    return () => {
      const current = capture.current;
      capture.current = null;
      if (current) releaseCapture(current, true);
      request.current?.abort();
      if (utterance.current) {
        utterance.current = null;
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function changePhase(next: VoicePhase) {
    sound.current.phase = next;
    setPhase(next);
  }

  function stopSpeaking() {
    if (!utterance.current) return;
    utterance.current = null;
    window.speechSynthesis.cancel();
    changePhase("idle");
  }

  function toggleMute() {
    mute.current = !mute.current;
    setMuted(mute.current);
    try { localStorage.setItem(muteKey, String(mute.current)); } catch { /* Keep the session setting. */ }
    if (mute.current) stopSpeaking();
  }

  function speak(answer: string) {
    const synthesis = window.speechSynthesis;
    const speech = new SpeechSynthesisUtterance(answer);
    const voice = englishVoice(synthesis);
    if (voice) speech.voice = voice;
    speech.lang = voice?.lang ?? "en-IN";
    speech.rate = 1;
    utterance.current = speech;

    function finish() {
      if (utterance.current !== speech) return;
      utterance.current = null;
      changePhase("idle");
    }
    speech.onstart = () => {
      if (utterance.current !== speech) return;
      sound.current.lastSpokenBoundary = performance.now();
      changePhase("speaking");
    };
    speech.onboundary = () => {
      if (utterance.current === speech) sound.current.lastSpokenBoundary = performance.now();
    };
    speech.onend = finish;
    speech.onerror = () => {
      if (utterance.current !== speech) return;
      setNotice("Voice playback is unavailable. The reply is below.");
      finish();
    };
    try {
      synthesis.speak(speech);
    } catch {
      setNotice("Voice playback is unavailable. The reply is below.");
      finish();
    }
  }

  async function ask(question: string) {
    if (question.length > maxTwinQuestionLength) {
      setNotice("Keep your question to 500 characters or fewer.");
      changePhase("idle");
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    changePhase("thinking");
    try {
      const answer = (await requestTwin(question, controller.signal)).trim();
      if (controller.signal.aborted) return;
      setReply(answer);
      changePhase("idle");
      if (answer && !mute.current) speak(answer);
    } catch (error) {
      if (controller.signal.aborted) return;
      setNotice(twinErrorMessage(error));
      changePhase("idle");
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  function finishCapture(session: Capture, abort = false) {
    if (capture.current !== session) return;
    capture.current = null;
    sound.current.readMicLevel = undefined;
    releaseCapture(session, abort);
  }

  async function talk() {
    if (request.current) return;
    const previous = capture.current;
    if (previous) {
      if (previous.started) {
        try { previous.recognition.stop(); return; } catch { /* Release a stopped recognizer. */ }
      }
      finishCapture(previous, true);
      changePhase("idle");
      return;
    }

    const BrowserRecognition = recognitionClass();
    if (!BrowserRecognition) return;
    stopSpeaking();
    window.speechSynthesis.getVoices();
    setNotice("");
    setTranscript("");
    setReply("");
    const recognition = new BrowserRecognition();
    const session: Capture = { recognition, started: false, final: "" };
    capture.current = session;
    changePhase("listening");
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = ({ results }) => {
      const phrases = Array.from(results);
      session.final = phrases.filter((phrase) => phrase.isFinal).map((phrase) => phrase[0].transcript.trim()).join(" ").trim();
      setTranscript(phrases.map((phrase) => phrase[0].transcript.trim()).join(" "));
    };
    recognition.onend = () => {
      finishCapture(session);
      if (session.final) { setTranscript(session.final); void ask(session.final); }
      else { setNotice(noSpeech); changePhase("idle"); }
    };
    recognition.onerror = ({ error }) => {
      finishCapture(session, true);
      if (error === "not-allowed" || error === "service-not-allowed") setNotice(permissionDenied);
      else if (error === "no-speech") setNotice(noSpeech);
      else setNotice("Speech recognition is unavailable. Try again or use the chat.");
      changePhase("idle");
    };

    try {
      try {
        if (typeof AudioContext !== "undefined") {
          session.context = new AudioContext();
          void session.context.resume().catch(() => {});
        }
      } catch { /* The microphone can still be used without the visual meter. */ }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (capture.current !== session) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      session.stream = stream;
      try {
        if (session.context) sound.current.readMicLevel = createMicMeter(session.context, stream);
      } catch { /* The browser may expose speech recognition without a Web Audio input. */ }
      session.started = true;
      try {
        recognition.start(stream.getAudioTracks()[0]);
      } catch (error) {
        if (!(error instanceof TypeError) && !(error instanceof DOMException && error.name === "NotSupportedError")) throw error;
        recognition.start();
      }
    } catch (error) {
      if (capture.current !== session) return;
      finishCapture(session, true);
      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") setNotice(permissionDenied);
      else if (name === "NotFoundError" || name === "NotReadableError") setNotice("The microphone is unavailable. Check your input device or use the chat.");
      else setNotice("Couldn’t start voice mode. Please try again or use the chat.");
      changePhase("idle");
    }
  }

  return { supported, phase, muted, transcript, reply, notice, sound, talk, toggleMute };
}
