export type ClipName = "assembly" | "takeoff" | "landing" | "retraction";
export type PlaybackMode = "desktop" | "mobile" | "fallback";
export type Point = [number, number];
export type Frame = { helmet: Point; bottom: number; nozzles: (Point | null)[] };
export type Clip = {
  fps: number;
  duration: number;
  video: Record<Exclude<PlaybackMode, "fallback">, string>;
  atlas: { file: string; columns: number; width: number; height: number };
  lastBottom: number;
  frames: Frame[];
};
export type Manifest = {
  width: number;
  height: number;
  helmetCrop: [number, number, number];
  standingHeight: number;
  standingBottom: number;
  clips: Record<ClipName, Clip>;
};

export const cinematicPath = "/twin/cinematic/";
type AtlasImage = ImageBitmap | HTMLImageElement;

async function decodeAtlas(blob: Blob): Promise<AtlasImage> {
  if (typeof createImageBitmap === "function") {
    try { return await createImageBitmap(blob); } catch { /* Try the browser image decoder. */ }
  }
  const url = URL.createObjectURL(blob);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    return image;
  } finally { URL.revokeObjectURL(url); }
}

export function within<T>(work: Promise<T>, ms: number, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    };
    const abort = () => { finish(); reject(signal.reason); };
    const timer = window.setTimeout(() => { finish(); reject(new Error("Cinematic media timed out")); }, ms);
    // Attach both callbacks even if cancellation already happened.
    work.then((value) => { finish(); resolve(value); }, (error) => { finish(); reject(error); });
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
  });
}

function videoEvent(video: HTMLVideoElement, event: string, signal: AbortSignal, ms: number) {
  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      video.removeEventListener(event, ready);
      video.removeEventListener("error", failed);
      signal.removeEventListener("abort", abort);
    };
    const ready = () => { cleanup(); resolve(); };
    const failed = () => { cleanup(); reject(new Error(`Video ${event} failed`)); };
    const abort = () => { cleanup(); reject(signal.reason); };
    const timer = window.setTimeout(failed, ms);
    if (signal.aborted) return abort();
    video.addEventListener(event, ready, { once: true });
    video.addEventListener("error", failed, { once: true });
    signal.addEventListener("abort", abort, { once: true });
  });
}

function decodedAlpha(video: HTMLVideoElement, point: Point, manifest: Manifest) {
  const probe = document.createElement("canvas");
  probe.width = manifest.width / 4;
  probe.height = manifest.height / 4;
  const context = probe.getContext("2d", { willReadFrequently: true });
  if (!context) return false;
  context.drawImage(video, 0, 0, probe.width, probe.height);
  const alpha = (x: number, y: number) => context.getImageData(x, y, 1, 1).data[3];
  return alpha(1, 1) < 8 && alpha(probe.width - 2, probe.height - 2) < 8 && alpha(Math.round(point[0] / 4), Math.round(point[1] / 4)) > 190;
}

export function createTwinMedia(actor: HTMLElement, canvas: HTMLCanvasElement) {
  const lifetime = new AbortController();
  const videos = new Map<ClipName, { element: HTMLVideoElement; ready: Promise<HTMLVideoElement> }>();
  const atlases = new Map<ClipName, Promise<AtlasImage>>();
  const variant: Exclude<PlaybackMode, "fallback"> = matchMedia("(max-width: 767px), (pointer: coarse)").matches ? "mobile" : "desktop";
  let manifest: Promise<Manifest> | undefined;
  let preferred: Promise<PlaybackMode> | undefined;
  let visible: HTMLElement | undefined;
  let playSignal: AbortController | undefined;

  function metadata() {
    lifetime.signal.throwIfAborted();
    manifest ??= fetch(`${cinematicPath}manifest.json`, { signal: lifetime.signal }).then((response) => {
      if (!response.ok) throw new Error("Animation manifest unavailable");
      return response.json() as Promise<Manifest>;
    }).catch((error: unknown) => { manifest = undefined; throw error; });
    return manifest;
  }

  function video(name: ClipName, data: Manifest) {
    lifetime.signal.throwIfAborted();
    const cached = videos.get(name);
    if (cached) return cached.ready;
    const element = document.createElement("video");
    element.muted = true;
    element.defaultMuted = true;
    element.playsInline = true;
    element.preload = "auto";
    element.disablePictureInPicture = true;
    element.dataset.clip = name;
    element.setAttribute("aria-hidden", "true");
    const ready = videoEvent(element, "loadeddata", lifetime.signal, 5500).then(() => {
      if (!decodedAlpha(element, data.clips[name].frames[0].helmet, data)) throw new Error("Video alpha was not decoded");
      return element;
    });
    videos.set(name, { element, ready });
    actor.append(element);
    element.src = cinematicPath + data.clips[name].video[variant];
    return ready;
  }

  function atlas(name: ClipName, data: Manifest) {
    lifetime.signal.throwIfAborted();
    const cached = atlases.get(name);
    if (cached) return cached;
    const loaded = fetch(cinematicPath + data.clips[name].atlas.file, { signal: lifetime.signal }).then((response) => {
      if (!response.ok) throw new Error("Animation atlas unavailable");
      return response.blob();
    }).then(decodeAtlas).then((bitmap) => {
      if (lifetime.signal.aborted) {
        if ("close" in bitmap) bitmap.close();
        throw lifetime.signal.reason;
      }
      return bitmap;
    }).catch((error: unknown) => { atlases.delete(name); throw error; });
    atlases.set(name, loaded);
    return loaded;
  }

  function mode(data: Manifest) {
    preferred ??= video("assembly", data).then(() => variant, () => "fallback");
    return preferred;
  }

  function fallback() {
    preferred = Promise.resolve("fallback");
    for (const { element } of videos.values()) {
      if (element === visible) continue;
      element.pause();
      element.removeAttribute("src");
      element.load();
      element.remove();
    }
  }

  function reveal(element: HTMLElement) {
    if (visible === element) return;
    element.dataset.presented = "true";
    if (visible) delete visible.dataset.presented;
    if (visible instanceof HTMLVideoElement) visible.pause();
    visible = element;
  }

  function stop() {
    playSignal?.abort();
    for (const { element } of videos.values()) element.pause();
    if (visible) delete visible.dataset.presented;
    visible = undefined;
    canvas.width = canvas.height = 1;
  }

  async function play(name: ClipName, data: Manifest, format: PlaybackMode, signal: AbortSignal, draw: (seconds: number) => void, offset = 0) {
    signal.throwIfAborted();
    playSignal?.abort();
    const local = new AbortController();
    playSignal = local;
    const active = AbortSignal.any([signal, local.signal]);
    const clip = data.clips[name];
    const readiness = 1250;

    if (format === "fallback") {
      const bitmap = await within(atlas(name, data), readiness, active);
      active.throwIfAborted();
      const spec = clip.atlas;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Animation canvas unavailable");
      if (canvas.width !== spec.width || canvas.height !== spec.height) {
        canvas.width = spec.width;
        canvas.height = spec.height;
      }
      await new Promise<void>((resolve, reject) => {
        let frame = 0;
        let drawn = -1;
        const start = performance.now();
        const cleanup = () => {
          cancelAnimationFrame(frame);
          clearTimeout(deadline);
          active.removeEventListener("abort", abort);
        };
        const fail = (error: unknown) => { cleanup(); reject(error); };
        const abort = () => fail(active.reason);
        const deadline = window.setTimeout(() => fail(new Error("Sprite playback timed out")), (clip.duration - offset) * 1000 + 1000);
        const tick = (now: number) => {
          // An rAF queued mid-frame can be timestamped before performance.now().
          const seconds = Math.min(clip.duration, offset + Math.max(0, now - start) / 1000);
          try {
            const index = Math.min(clip.frames.length - 1, Math.floor(seconds * clip.fps));
            if (index !== drawn) {
              drawn = index;
              context.clearRect(0, 0, spec.width, spec.height);
              context.drawImage(bitmap, (index % spec.columns) * spec.width, Math.floor(index / spec.columns) * spec.height,
                spec.width, spec.height, 0, 0, spec.width, spec.height);
            }
            draw(seconds);
            reveal(canvas);
          } catch (error) {
            fail(error);
            return;
          }
          if (seconds < clip.duration) frame = requestAnimationFrame(tick);
          else { cleanup(); resolve(); }
        };
        active.addEventListener("abort", abort, { once: true });
        tick(start);
      });
      return;
    }

    const element = await within(video(name, data), readiness, active);
    if (element.currentTime !== offset) {
      const seek = videoEvent(element, "seeked", active, 900);
      element.currentTime = offset;
      await seek;
    }
    await within(element.play(), 650, active);
    if (active.aborted) { element.pause(); active.throwIfAborted(); }
    draw(offset);
    reveal(element);
    let frame = 0;
    const presented = typeof element.requestVideoFrameCallback === "function";
    function next() {
      if (presented) frame = element.requestVideoFrameCallback((_, info) => tick(info.mediaTime));
      else frame = requestAnimationFrame(() => tick(element.currentTime));
    }
    function tick(seconds: number) {
      if (active.aborted) return;
      draw(seconds);
      next();
    }
    try {
      next();
      await videoEvent(element, "ended", active, (clip.duration - offset) * 1000 + 1000);
      draw(clip.duration);
    } finally {
      if (presented) element.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
      element.pause();
    }
  }

  return {
    metadata, mode, fallback, play, stop, variant,
    warm(names: ClipName[], data: Manifest, format: PlaybackMode) {
      return Promise.all(names.map((name) => format === "fallback" ? atlas(name, data) : video(name, data)));
    },
    dispose() {
      stop();
      lifetime.abort();
      for (const { element } of videos.values()) {
        element.removeAttribute("src");
        element.load();
        element.remove();
      }
      for (const pending of atlases.values()) void pending.then((bitmap) => { if ("close" in bitmap) bitmap.close(); }, () => {});
    },
  };
}
