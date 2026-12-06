import { useCallback, useEffect, useRef, type RefObject } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { AI_TWIN_OPEN_EVENT } from "./open-twin";
import { contactTime, createChoreography } from "./twin-choreography";
import { createTwinMedia, within, type ClipName, type Manifest, type PlaybackMode } from "./twin-media";
import { createTwinSparks } from "./twin-particles";

type Phase = "IDLE" | "ACTIVATING" | "ASSEMBLING" | "TAKING_OFF" | "OPEN" | "RETURNING" | "LANDING" | "RETRACTING";
type Elements = {
  dialog: RefObject<HTMLDialogElement | null>;
  launcher: RefObject<HTMLButtonElement | null>;
  stage: RefObject<HTMLDivElement | null>;
};

export function useTwinCinematic({ dialog, launcher, stage }: Elements, onPanelOpen: () => void) {
  const pathname = usePathname();
  const prewarm = useRef<() => void>(() => {});

  useEffect(() => {
    const panel = dialog.current!;
    const button = launcher.current!;
    const overlay = stage.current!;
    const actor = overlay.querySelector("[data-twin-actor]") as HTMLElement;
    const atlas = actor.querySelector("canvas")!;
    const particles = overlay.querySelector("[data-twin-sparks]") as HTMLCanvasElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let media = createTwinMedia(actor, atlas);
    let phase: Phase = "IDLE";
    let sequence: AbortController | undefined;
    let panelMotion: gsap.core.Tween | undefined;
    let sparks: ReturnType<typeof createTwinSparks>;
    let origin: HTMLElement | null = null;
    let reopen = false;
    let cinematic = false;
    let viewport = [innerWidth, innerHeight];

    const opening = () => phase === "ACTIVATING" || phase === "ASSEMBLING" || phase === "TAKING_OFF";
    const closing = () => phase === "RETURNING" || phase === "LANDING" || phase === "RETRACTING";

    function setPhase(next: Phase) {
      phase = next;
      button.dataset.phase = panel.dataset.phase = overlay.dataset.phase = next;
      button.setAttribute("aria-expanded", String(panel.open));
      button.toggleAttribute("data-flight", next === "TAKING_OFF" || closing() || next === "OPEN");
    }

    function clearPlayback() {
      sequence?.abort();
      sequence = undefined;
      media.stop();
      sparks?.dispose();
      sparks = undefined;
      delete overlay.dataset.active;
      delete overlay.dataset.mode;
      delete overlay.dataset.clip;
    }

    function showPanel(animated: boolean) {
      if (panel.open) return;
      panelMotion?.kill();
      const slide = animated && !motion.matches;
      gsap.set(panel, { xPercent: slide ? 103 : 0, opacity: 1 });
      panel.toggleAttribute("data-activate", slide);
      panel.show();
      button.setAttribute("aria-expanded", "true");
      panel.querySelector<HTMLElement>("[data-twin-close]")?.focus({ preventScroll: true });
      onPanelOpen();
      if (slide) {
        panelMotion = gsap.to(panel, { xPercent: 0, duration: .28, ease: "power3.out", clearProps: "transform" });
        warmReturn();
      }
    }

    function dismissPanel(animated: boolean) {
      panelMotion?.kill();
      if (!panel.open) return;
      const close = () => {
        panel.close();
        delete panel.dataset.activate;
        gsap.set(panel, { clearProps: "transform,opacity" });
        button.setAttribute("aria-expanded", "false");
      };
      if (animated && !motion.matches) panelMotion = gsap.to(panel, { xPercent: 103, duration: .26, ease: "power2.in", onComplete: close });
      else close();
    }

    function settleOpen() {
      clearPlayback();
      showPanel(false);
      setPhase("OPEN");
    }

    function settleClosed() {
      clearPlayback();
      dismissPanel(false);
      setPhase("IDLE");
      cinematic = false;
      if (origin?.isConnected) origin.focus({ preventScroll: true });
      origin = null;
      if (reopen) { reopen = false; void open(); }
    }

    async function prepareOpening(signal?: AbortSignal) {
      const selected = media;
      const data = await selected.metadata();
      signal?.throwIfAborted();
      let format = await selected.mode(data);
      signal?.throwIfAborted();
      try {
        await selected.warm(["assembly", "takeoff"], data, format);
      } catch (error) {
        signal?.throwIfAborted();
        if (format === "fallback") throw error;
        selected.fallback();
        format = "fallback";
        await selected.warm(["assembly", "takeoff"], data, format);
      }
      return { data, format };
    }

    function warm() {
      if (!motion.matches && !document.hidden) void prepareOpening().catch(() => {});
    }

    function stageSequence(data: Manifest) {
      const bounds = button.getBoundingClientRect();
      const compact = media.variant === "mobile";
      const trajectory = createChoreography(data, bounds, innerWidth, innerHeight, compact);
      actor.style.width = `${data.width}px`;
      actor.style.height = `${data.height}px`;
      sparks = createTwinSparks(particles, compact);
      particles.style.opacity = "1";
      overlay.dataset.active = "true";
      return trajectory;
    }

    function player(data: Manifest, trajectory: ReturnType<typeof createChoreography>, signal: AbortSignal, initial: PlaybackMode) {
      let format = initial;
      return async (name: ClipName) => {
        const clip = data.clips[name];
        let time = 0;
        let contacted = false;
        const draw = (seconds: number) => {
          time = seconds;
          const frame = clip.frames[Math.min(clip.frames.length - 1, Math.floor(seconds * clip.fps))];
          const placement = trajectory.place(name, seconds, frame);
          actor.style.transform = `translate3d(${placement.x}px,${placement.y}px,0) scale(${placement.scale})`;
          if (name === "assembly") button.setAttribute("data-flight", "");
          const clock = performance.now() / 1000;
          if (name === "takeoff" || name === "landing") sparks?.emit(frame.nozzles, placement.x, placement.y, placement.scale, clock);
          if (name === "takeoff" && seconds >= .62) {
            showPanel(true);
            if (seconds > 1.26) particles.style.opacity = String(Math.max(0, (clip.duration - seconds) / .24));
          }
          if (name === "landing" && seconds >= contactTime && !contacted) {
            contacted = true;
            setPhase("LANDING");
            sparks?.burst(placement.x + frame.helmet[0] * placement.scale, trajectory.baseline, true);
          }
        };
        overlay.dataset.mode = format;
        overlay.dataset.clip = name;
        try {
          await media.play(name, data, format, signal, draw);
        } catch (error) {
          signal.throwIfAborted();
          if (format === "fallback") throw error;
          media.fallback();
          format = "fallback";
          overlay.dataset.mode = format;
          await media.play(name, data, format, signal, draw, time);
        }
        return format;
      };
    }

    async function open() {
      if (closing()) { reopen = true; return; }
      if (phase !== "IDLE") return;
      origin = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : button;
      setPhase("ACTIVATING");
      if (motion.matches || document.hidden) { settleOpen(); return; }

      const { signal } = sequence = new AbortController();
      const activation = gsap.to({}, { duration: .13 });
      const stopActivation = () => activation.kill();
      signal.addEventListener("abort", stopActivation, { once: true });
      try {
        const [{ data, format }] = await Promise.all([within(prepareOpening(signal), 1450, signal), activation.then(() => undefined)]);
        signal.throwIfAborted();
        const trajectory = stageSequence(data);
        const play = player(data, trajectory, signal, format);
        const bounds = button.getBoundingClientRect();
        sparks?.burst(bounds.left + bounds.width / 2, bounds.top + bounds.height * .44);
        cinematic = true;
        setPhase("ASSEMBLING");
        await play("assembly");
        setPhase("TAKING_OFF");
        await play("takeoff");
        settleOpen();
      } catch {
        if (!signal.aborted) { cinematic = false; settleOpen(); }
      } finally {
        stopActivation();
        signal.removeEventListener("abort", stopActivation);
      }
    }

    async function close() {
      if (closing() || phase === "IDLE") return;
      const canReturn = panel.open && cinematic && !motion.matches && !document.hidden;
      clearPlayback();
      if (!canReturn) { settleClosed(); return; }
      setPhase("RETURNING");
      dismissPanel(true);
      const { signal } = sequence = new AbortController();
      try {
        const data = await within(media.metadata(), 500, signal);
        const format = await within(media.mode(data), 650, signal);
        signal.throwIfAborted();
        const play = player(data, stageSequence(data), signal, format);
        void media.warm(["retraction"], data, format).catch(() => {});
        await play("landing");
        setPhase("RETRACTING");
        await play("retraction");
      } catch {
        // The chat still dismisses when either media format fails.
      }
      if (!signal.aborted) settleClosed();
    }

    function interrupt() {
      if (opening()) { cinematic = false; settleOpen(); }
      else if (closing()) { reopen = false; settleClosed(); }
    }

    function onResize() {
      const [width, height] = viewport;
      if (Math.abs(width - innerWidth) < 12 && Math.abs(height - innerHeight) < 105) return;
      viewport = [innerWidth, innerHeight];
      interrupt();
      const variant = matchMedia("(max-width: 767px), (pointer: coarse)").matches ? "mobile" : "desktop";
      if (media.variant !== variant) { media.dispose(); media = createTwinMedia(actor, atlas); warm(); }
    }

    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape" || phase === "IDLE") return;
      event.preventDefault();
      void close();
    }

    function onMotion() {
      if (motion.matches) { interrupt(); cinematic = false; media.dispose(); media = createTwinMedia(actor, atlas); }
      else warm();
    }

    function onVisibility() {
      if (document.hidden) interrupt();
      else warm();
    }

    function closeCancel(event: Event) { event.preventDefault(); void close(); }

    const closeButton = panel.querySelector("[data-twin-close]");
    setPhase("IDLE");
    prewarm.current = warm;
    const idleSupported = typeof window.requestIdleCallback === "function";
    const idle = idleSupported ? window.requestIdleCallback(warm, { timeout: 1800 }) : window.setTimeout(warm, 450);
    closeButton?.addEventListener("click", close);
    panel.addEventListener("cancel", closeCancel);
    window.addEventListener(AI_TWIN_OPEN_EVENT, open);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);

    function warmReturn() {
      const selected = media;
      if (!motion.matches) void selected.metadata().then(async (data) => selected.warm(["landing", "retraction"], data, await selected.mode(data))).catch(() => {});
    }

    return () => {
      prewarm.current = () => {};
      if (idleSupported) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      clearPlayback();
      dismissPanel(false);
      media.dispose();
      closeButton?.removeEventListener("click", close);
      panel.removeEventListener("cancel", closeCancel);
      window.removeEventListener(AI_TWIN_OPEN_EVENT, open);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
    };
  }, [dialog, launcher, stage, onPanelOpen, pathname]);

  return useCallback(() => prewarm.current(), []);
}
