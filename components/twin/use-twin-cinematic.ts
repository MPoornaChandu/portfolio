import { useCallback, useEffect, useRef, type RefObject } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { AI_TWIN_OPEN_EVENT } from "./open-twin";
import { contactTime, createChoreography } from "./twin-choreography";
import { createTwinMedia, within, type ClipName, type Manifest, type PlaybackMode } from "./twin-media";
import { createTwinSparks } from "./twin-particles";

type Phase = "IDLE" | "ACTIVATING" | "ASSEMBLING" | "TAKING_OFF" | "OPEN" | "RETURNING" | "LANDING" | "RETRACTING";
const openingMediaTimeout = 9_000;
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
    let panelMotion: gsap.core.Animation | undefined;
    let sparks: ReturnType<typeof createTwinSparks>;
    let origin: HTMLElement | null = null;
    let reopen = false;
    let cinematic = false;
    let preloaded = false;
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

    const edge = panel.querySelector<SVGSVGElement>("[data-twin-edge]")!;
    const trace = edge.querySelector("path")!;
    const transcript = panel.querySelector<HTMLElement>("[data-twin-transcript]")!;
    const revealTargets = () => panel.querySelectorAll<HTMLElement>("[data-twin-reveal]");
    const tucked = { scale: .6, opacity: 0, filter: "blur(10px)" };

    function positionPanel() {
      const bounds = button.getBoundingClientRect();
      panel.style.setProperty("--panel-right", `${innerWidth - bounds.left + 24}px`);
      panel.style.setProperty("--panel-bottom", `${innerHeight - bounds.top + 24}px`);
    }

    function fitTrace() {
      const left = .5;
      const top = .5;
      const right = panel.clientWidth - .5;
      const bottom = panel.clientHeight - .5;
      const style = getComputedStyle(panel);
      const radius = (value: string) => Math.max(0, Math.min(parseFloat(value) - 1, (right - left) / 2, (bottom - top) / 2));
      const upper = radius(style.borderTopRightRadius);
      const lower = radius(style.borderBottomRightRadius);
      trace.setAttribute("d", `M ${right - lower} ${bottom} H ${left + lower}
        Q ${left} ${bottom} ${left} ${bottom - lower} V ${top + upper}
        Q ${left} ${top} ${left + upper} ${top} H ${right - upper}
        Q ${right} ${top} ${right} ${top + upper} V ${bottom - lower}
        Q ${right} ${bottom} ${right - lower} ${bottom} Z`);
    }

    function showPanel() {
      if (panel.open) return;
      panelMotion?.kill();
      const reduced = motion.matches;
      positionPanel();
      gsap.set(panel, reduced ? { opacity: 0 } : tucked);
      panel.show();
      button.setAttribute("aria-expanded", "true");
      panel.querySelector<HTMLElement>("[data-twin-close]")?.focus({ preventScroll: true });
      onPanelOpen();
      if (reduced) {
        panelMotion = gsap.to(panel, { opacity: 1, duration: .2, ease: "none", clearProps: "opacity" });
        return;
      }

      const bounds = transcript.getBoundingClientRect();
      const visible = [...revealTargets()].filter((element) => {
        if (!transcript.contains(element)) return true;
        const rect = element.getBoundingClientRect();
        return rect.bottom > bounds.top && rect.top < bounds.bottom;
      });
      fitTrace();
      gsap.set(edge, { opacity: 1 });
      gsap.set(trace, { attr: { "stroke-dashoffset": 1 } });
      const entrance = gsap.timeline()
        .to(panel, { scale: 1, opacity: 1, filter: "blur(0px)", duration: .6, ease: "expo.out", clearProps: "transform,opacity,filter" }, 0)
        .to(trace, { attr: { "stroke-dashoffset": 0 }, duration: .5, ease: "none" }, .1)
        .to(edge, { opacity: 0, duration: .18 }, .6);
      if (visible.length) {
        gsap.set(visible, { y: 9, opacity: 0 });
        entrance.to(visible, { y: 0, opacity: 1, duration: .28, stagger: .06, ease: "power2.out", clearProps: "transform,opacity" }, .6);
      }
      panelMotion = entrance;
      if (cinematic) warmReturn();
    }

    function dismissPanel(animated: boolean) {
      panelMotion?.kill();
      if (!panel.open) return;
      const close = () => {
        panel.close();
        gsap.set(panel, { clearProps: "transform,opacity,filter" });
        gsap.set(edge, { clearProps: "opacity" });
        gsap.set(revealTargets(), { clearProps: "transform,opacity" });
        button.setAttribute("aria-expanded", "false");
      };
      if (!animated) { close(); return; }
      const reduced = motion.matches;
      const tween = gsap.to(panel, {
        ...(reduced ? { opacity: 0 } : tucked),
        duration: reduced ? .2 : .3,
        ease: reduced ? "none" : "power3.in",
        onComplete: close,
      });
      panelMotion = tween;
      return tween.then(() => undefined);
    }

    function settleOpen() {
      clearPlayback();
      showPanel();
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
      const modeReady = selected.mode(data);
      // Start the takeoff download while the assembly clip's alpha is being checked.
      void selected.warm(["takeoff"], data, selected.variant).catch(() => {});
      let format = await modeReady;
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
          if (name === "takeoff" && seconds > 1.26) particles.style.opacity = String(Math.max(0, (clip.duration - seconds) / .24));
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
      preloaded = true;

      const { signal } = sequence = new AbortController();
      const activation = gsap.to({}, { duration: .13 });
      const stopActivation = () => activation.kill();
      signal.addEventListener("abort", stopActivation, { once: true });
      try {
        const [{ data, format }] = await Promise.all([within(prepareOpening(signal), openingMediaTimeout, signal), activation.then(() => undefined)]);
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
      if (!panel.open) { settleClosed(); return; }
      setPhase("RETURNING");
      const { signal } = sequence = new AbortController();
      try {
        await within(Promise.resolve(dismissPanel(true)), 1000, signal);
        if (!canReturn) { settleClosed(); return; }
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
      if (panel.open) {
        positionPanel();
        if (!motion.matches) fitTrace();
      }
      const [width, height] = viewport;
      if (Math.abs(width - innerWidth) < 12 && Math.abs(height - innerHeight) < 105) return;
      viewport = [innerWidth, innerHeight];
      interrupt();
      const variant = matchMedia("(max-width: 767px), (pointer: coarse)").matches ? "mobile" : "desktop";
      if (media.variant !== variant) { media.dispose(); media = createTwinMedia(actor, atlas); if (preloaded) warm(); }
    }

    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape" || phase === "IDLE") return;
      event.preventDefault();
      void close();
    }

    function onMotion() {
      if (motion.matches) {
        if (phase === "OPEN") panelMotion?.progress(1);
        interrupt();
        cinematic = false;
        media.dispose();
        media = createTwinMedia(actor, atlas);
      }
      else if (preloaded) warm();
    }

    function onVisibility() {
      if (document.hidden) interrupt();
      else if (preloaded) warm();
    }

    function closeCancel(event: Event) { event.preventDefault(); void close(); }

    const closeButton = panel.querySelector("[data-twin-close]");
    setPhase("IDLE");
    if (!motion.matches && !document.hidden) void media.metadata().catch(() => {});
    prewarm.current = () => { preloaded = true; warm(); };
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
