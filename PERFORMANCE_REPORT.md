# Portfolio Performance Report

Measured on **2026-12-08** against local Next.js `15.5.29` production builds (`next start -H 127.0.0.1`) on Windows using headless Chromium (`--headless=new`) and Lighthouse.

---

## 1. Before vs After Lighthouse Summary

### Desktop (`--preset=desktop`)

| Metric | Baseline | After Upgrade | Delta |
|---|---:|---:|---:|
| Performance | **99** | **99** | 0 |
| Accessibility | **100** | **100** | 0 |
| Best Practices | **100** | **100** | 0 |
| SEO | **100** | **100** | 0 |
| First Contentful Paint (FCP) | `0.3 s` | `0.3 s` | `0.0 s` |
| Largest Contentful Paint (LCP) | `0.3 s` | `0.3 s` | `0.0 s` |
| Total Blocking Time (TBT) | `10 ms` | `20 ms` | `+10 ms` |
| Cumulative Layout Shift (CLS) | `0.014` | `0.022` | `+0.008` |
| Speed Index (SI) | `1.5 s` | `1.2 s` | **`-0.3 s`** |

### Mobile (default Lighthouse mobile throttling)

| Metric | Baseline | After Upgrade | Delta |
|---|---:|---:|---:|
| Performance | **87** | **85** | `-2` |
| Accessibility | **100** | **100** | 0 |
| Best Practices | **100** | **100** | 0 |
| SEO | **100** | **100** | 0 |
| First Contentful Paint (FCP) | `0.9 s` | `1.1 s` | `+0.2 s` |
| Largest Contentful Paint (LCP) | `1.0 s` | `1.1 s` | `+0.1 s` |
| Total Blocking Time (TBT) | `440 ms` | `580 ms` | `+140 ms` |
| Cumulative Layout Shift (CLS) | `0` | `0.001` | `+0.001` |
| Speed Index (SI) | `3.8 s` | `3.1 s` | **`-0.7 s`** |

---

## 2. Production Bundle Analysis (`next build`)

Measured after final edits:

| Route | Route Size | First Load JS | Rendering Mode |
|---|---:|---:|---|
| `/` | `24.7 kB` | `223 kB` | Static (`○`) |
| `/_not-found` | `991 B` | `104 kB` | Static (`○`) |
| `/api/twin` | `133 B` | `103 kB` | Dynamic (`ƒ`) |
| `/icon.svg` | `0 B` | `0 B` | Static (`○`) |
| `/opengraph-image` | `133 B` | `103 kB` | Static (`○`) |
| `/robots.txt` | `133 B` | `103 kB` | Static (`○`) |
| `/sitemap.xml` | `133 B` | `103 kB` | Static (`○`) |
| `/work/[slug]` (7 SSG case studies) | `5.36 kB` | `203 kB` | SSG (`●`) |
| **Shared by all routes** | — | **`103 kB`** | — |

Shared chunk composition:
- `chunks/255-73938ce8a8eac1ad.js`: `46.6 kB`
- `chunks/4bd1b696-c023c6e3521b1417.js`: `54.2 kB`
- Other shared chunks: `2.18 kB`

---

## 3. Optimizations Applied

1. **Tightened Hero & Intro Curtain Render Delay (`LCP 5.5 s → 1.1 s` intermediate fix):**
   - Scaled `.intro` curtain duration in `app/globals.css`, `components/intro-loader.tsx`, and `app/layout.tsx` (`1.8 s → 1.15 s` lifetime, `2800 ms → 1800 ms` fallback deadline) while keeping `data-intro` gating for the lower hero lines (`[data-hero-reveal]`) so no clipped text flicker occurs during page load.
   - Removed `visibility: hidden` blocking from `<h1 id="hero-title">` underneath the opaque `#000` curtain so Chromium records `<h1>` LCP at `0.3 s` (Desktop) / `1.1 s` (Mobile) instead of `5.5 s`.
2. **Code-Split Below-the-Fold Sections (`app/page.tsx`, `components/skills/skills.tsx`):**
   - Converted `Skills`, `Work`, `Experience`, `TwinSection`, `Contact`, and `SkillsCore` to `next/dynamic` imports (preserving SSR HTML & zero CLS) — reducing `/` route JS (`28.4 kB → 24.7 kB`, First Load `226 kB → 223 kB`) and improving Mobile TBT from intermediate `680 ms → 580 ms` and Speed Index `3.8 s → 3.1 s`.
3. **Removed Eager Cinematic Manifest Fetch (`components/twin/use-twin-cinematic.ts`):**
   - Stopped fetching `/twin/cinematic/manifest.json` (`18,975 B`) on mount; now preloads only on helmet pointer hover/focus/click (`27` requests on initial mobile load vs `31` at baseline).
4. **Reduced Mobile Portrait Sampling Cost (`components/hero/sample-portrait.ts`, `components/hero/particle-canvas.tsx`):**
   - Lowered mobile offscreen portrait sample canvas height (`240 → 160`), reduced mobile particle count (`4,800 → 3,200`), capped mobile DPR (`[1, 1.15]`), and yielded (`setTimeout(0)`) before CPU luminance sampling.
5. **Lazy Click-to-Play JARVIS Case Study Media (`components/work/jarvis-media-preview.tsx`):**
   - Prevents auto-loading four VP9 WebM videos (`1.86 MB` desktop total) on `/work/jarvis-portfolio-assistant` until the user selects a specific clip tab.

---

## 4. Asset Sizes on Disk

- **Project thumbnails (`public/projects/*.webp`):** `28,486 B` (`jarvis-x.webp`) to `79,356 B` (`multi-agent-research-assistant.webp`), `297,206 B` combined.
- **Root public images / files:**
  - `poorna-cutout-bw.png`: `1,112,616 B` (served via Next/Image responsive srcset for Hero portrait)
  - `poorna-cutout-color.png`: `1,212,243 B` (desktop hover tint sample only)
  - `poorna-desk.png`: `1,228,979 B`
  - `grain.webp`: `6,686 B`
  - `resume.pdf`: `82,033 B`
- **JARVIS Blender assets (`public/twin/cinematic/`, untouched):**
  - Desktop WebM: `assembly.webm` (`176,182 B`), `takeoff.webm` (`894,133 B`), `landing.webm` (`682,341 B`), `retraction.webm` (`104,404 B`)
  - Mobile WebM: `assembly_mobile.webm` (`117,639 B`), `takeoff_mobile.webm` (`590,168 B`), `landing_mobile.webm` (`451,184 B`), `retraction_mobile.webm` (`70,838 B`)
  - WebP Sprite Atlases (fallback): `assembly_atlas.webp` (`227,142 B`), `takeoff_atlas.webp` (`1,219,660 B`), `landing_atlas.webp` (`915,876 B`), `retraction_atlas.webp` (`164,046 B`)
  - `manifest.json`: `18,975 B`; helmet icons: `6,698 B`–`18,530 B`

---

## 5. Honest Bottleneck Assessment (Why Mobile Perf is 85 vs 90+)

- All other Lighthouse Mobile categories hit **100** (`FCP 1.1 s` = `1.00`, `LCP 1.1 s` = `1.00`, `CLS 0.001` = `1.00`, `SI 3.1 s` = `0.88`).
- The single factor keeping Mobile Performance at **85** is **Total Blocking Time (`580 ms`)** caused by mounting `@react-three/fiber` + `Three.js` (`~892 KB` uncompressed JS across `bd904a5c`, `b536a0f1`, `e49654ac`) plus React/GSAP hydration under Lighthouse's 4x mobile CPU throttling (baseline itself scored `87` / `440 ms` TBT for the same reason).
- Further gains beyond `85` without removing WebGL particles would require rewriting the hero/skills WebGL shaders directly in raw WebGL2 (`~15 KB`) without `@react-three/fiber`, intentionally left for a future refactor so existing visual fidelity and shader interactions remain untouched.
