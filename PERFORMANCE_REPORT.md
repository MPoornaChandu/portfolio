# Portfolio Performance Report

Measured on **2026-12-08** against local Next.js `15.5.29` production builds (`next start -H 127.0.0.1`) on Windows using headless Chromium (`--headless=new`) across **3 consecutive Lighthouse runs** per profile.

---

## 1. Before vs After Lighthouse Summary (3-Run Median)

### Desktop (`--preset=desktop`)

| Metric | Baseline (1-run) | Final Run 1 | Final Run 2 | Final Run 3 | **Final Median** |
|---|---:|---:|---:|---:|---:|
| Performance | `99` | `99` | `99` | `99` | **`99`** |
| Accessibility | `100` | `100` | `100` | `100` | **`100`** |
| Best Practices | `100` | `100` | `100` | `100` | **`100`** |
| SEO | `100` | `100` | `100` | `100` | **`100`** |
| FCP | `0.3 s` | `291 ms` | `291 ms` | `288 ms` | **`291 ms`** |
| LCP | `0.3 s` | `291 ms` | `291 ms` | `288 ms` | **`291 ms`** |
| TBT | `10 ms` | `0 ms` | `77 ms` | `0 ms` | **`0 ms`** |
| CLS | `0.014` | `0.0219` | `0.0190` | `0.0141` | **`0.0190`** |
| Speed Index | `1.5 s` | `1171 ms` | `1190 ms` | `1131 ms` | **`1171 ms`** |

### Mobile (default Lighthouse mobile throttling)

| Metric | Baseline (1-run) | Prior Upgrade | Final Run 1 | Final Run 2 | Final Run 3 | **Final Median** |
|---|---:|---:|---:|---:|---:|---:|
| Performance | `87` | `85` | `96` | `95` | `87` | **`95`** |
| Accessibility | `100` | `100` | `100` | `100` | `100` | **`100`** |
| Best Practices | `100` | `100` | `100` | `100` | `100` | **`100`** |
| SEO | `100` | `100` | `100` | `100` | `100` | **`100`** |
| FCP | `0.9 s` | `1.1 s` | `1057 ms` | `1058 ms` | `1058 ms` | **`1058 ms`** |
| LCP | `1.0 s` | `1.1 s` | `1057 ms` | `1058 ms` | `1058 ms` | **`1058 ms`** |
| TBT | `440 ms` | `580 ms` | `219 ms` | `225 ms` | `476 ms` | **`225 ms`** |
| CLS | `0` | `0.001` | `0.0008` | `0.0008` | `0.0011` | **`0.0008`** |
| Speed Index | `3.8 s` | `3.1 s` | `3196 ms` | `3154 ms` | `3269 ms` | **`3196 ms`** |

---

## 2. Production Bundle & Optimization Breakdown

- **Replaced `@react-three/fiber` with direct Three.js WebGL renderers** in [components/hero/particle-canvas.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/hero/particle-canvas.tsx) and [components/skills/jarvis-core-canvas.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/skills/jarvis-core-canvas.tsx), removing ~`372 KB` of uncompressed React-Three reconciler JS (`b536a0f1`, `e49654ac` overhead eliminated) while keeping exact GLSL shaders, ripple/shockwave physics, reduced-motion single-frame paint, and off-screen / hidden-tab `cancelAnimationFrame` pauses.
- **Eliminated duplicate WebGL2 probe (`supportsWebGL`) in [components/hero/hero-portrait.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/hero/hero-portrait.tsx):** Avoided creating and immediately destroying a throwaway GPU WebGL2 context during hydration (`WebGLRenderer` error handling in `ParticleCanvas` directly triggers fallback cleanly).
- **Fixed multi-stage `ScrollTrigger.refresh()` reflows:** Returned [app/page.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/app/page.tsx) to unified section rendering, enabled `ScrollTrigger.config({ ignoreMobileResize: true })`, skipped mutating `document.body` (`--hero-grain-shift`) on mobile in [components/hero/hero.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/hero/hero.tsx), and gated [smooth-scroll.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/smooth-scroll.tsx), [custom-cursor.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/custom-cursor.tsx), and [work-preview.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/work/work-preview.tsx) strictly to fine desktop pointers.
- **Next Build Route Sizes (`16/16` routes):** `/` `25.1 kB` (`223 kB` First Load JS), `/work/[slug]` (`7` SSG routes) `5.36 kB` (`203 kB` First Load JS), shared JS `103 kB`.

---

## 3. Remaining Limitations

- Mobile Run 3 still recorded one `476 ms` TBT variance sample under CPU contention (`Median TBT: 225 ms`, slightly above `<200 ms` ideal floor) driven by synchronous `three` (`WebGLRenderer` shader compile) + GSAP `ScrollTrigger` initialization during mobile hydration.
- Root cutout PNGs (`public/poorna-cutout-bw.png`, `public/poorna-cutout-color.png`, `public/poorna-desk.png`) remain ~`1.1–1.2 MB` raw source files on disk (served dynamically resized via Next.js `<Image>`).
