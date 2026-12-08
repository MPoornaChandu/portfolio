# Portfolio QA Report

Verified against the final production build (`npm run build` + `next start -H 127.0.0.1`) on **2026-12-08**.

---

## 1. Lint, Type Check, and Production Build

- `npm run lint` (`eslint . --max-warnings=0`): **PASS** (`0` warnings, `0` errors)
- `npm run build` (`next build`): **PASS** (`16/16` routes compiled cleanly: `/`, `/api/twin`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, and `7` SSG `/work/[slug]` pages)

---

## 2. Responsive Layout & Viewport QA (`qa-upgrade.mjs`)

Tested in headless Google Chrome (`--use-gl=angle --use-angle=swiftshader --enable-webgl`):

| Viewport | Horizontal Overflow | Eyebrow Top (`px`) | Hero Footer / Frame (`px`) | Contact Footer / Frame (`px`) | Console Errors | Page Errors |
|---|---:|---:|---:|---:|---:|---:|
| `1920 × 1080` Desktop | `false` (`0 px`) | `116.88` | `1454 / 1536` | `1470 / 1536` | `0` | `0` |
| `1440 × 900` Laptop | `false` (`0 px`) | `110.39` | `1231 / 1296` | `1236 / 1296` | `0` | `0` |
| `768 × 1024` Tablet | `false` (`0 px`) | `114.00` | `655 / 691` | `658 / 691` | `0` | `0` |
| `390 × 844` Mobile | `false` (`0 px`) | `102.00` | `327 / 350` | `332 / 350` | `0` | `0` |
| `360 × 844` Small Mobile | `false` (`0 px`) | `102.00` | `297 / 320` | `302 / 320` | `0` | `0` |
| `430 × 932` Large Mobile | `false` (`0 px`) | `102.00` | `364 / 387` | `368 / 387` | `0` | `0` |

Key baseline layout defects confirmed resolved:
- **Hero eyebrow obstruction resolved:** Eyebrow `[ HYDERABAD · B.TECH CSE (GEN AI) @ NIAT · OPEN TO INTERNSHIPS ]` renders cleanly below the `78 px` fixed header (`top: 102–117 px`) on every viewport (previously trapped at `top: 32 px` due to `.stage-frame` specificity conflict).
- **Full-width section footers restored:** Hero and Contact footers span full inner container width rather than shrinking to content width.
- **No static photo flash:** `heroStaticOpacity` measured `"0"` on every WebGL-enabled viewport while `hasHeroCanvas` measured `true`; `skillsState` measured `renderer: "particles"` and `hasCanvas: true` (`canvasOpacity: "1"`) on Desktop, Laptop, Tablet, and Mobile (`390 × 844`).
- **Hero text reveal:** All `[data-hero-reveal]` nodes completed cleanly at `"visibility": "visible"`, `"opacity": "1"`, `"transform": "none"`.

---

## 3. Case Study & Interactive Diagram Verification (`/work/[slug]`)

All 7 statically generated case study routes tested on `1440 × 900` Desktop and `390 × 844` Mobile:

| Route | Desktop Overflow | Mobile Overflow | Diagram Node Buttons | Node Click Updates Inspector | Deep-Dive `<details>` | Console / Page Errors |
|---|---:|---:|---:|---:|---:|---:|
| `/work/multi-agent-research-assistant` | `false` | `false` | `6` | `true` | `5` | `0 / 0` |
| `/work/trademind-ai` | `false` | `false` | `5` | `true` | `5` | `0 / 0` |
| `/work/documind-rag` | `false` | `false` | `6` | `true` | `5` | `0 / 0` |
| `/work/toolmind-ai` | `false` | `false` | `4` | `true` | `5` | `0 / 0` |
| `/work/jarvis-x` | `false` | `false` | `5` | `true` | `5` | `0 / 0` |
| `/work/eagle-box-cricket` | `false` | `false` | `4` | `true` | `5` | `0 / 0` |
| `/work/jarvis-portfolio-assistant` | `false` | `false` | `8` (2 diagrams) | `true` | `5` | `0 / 0` |

Note: An earlier QA iteration detected horizontal overflow (`overflowM=true`) on `/work/eagle-box-cricket` and horizontal clipping on Node 1 inside `work-jarvis-portfolio-assistant`; both were fixed cleanly via `overflow-wrap: anywhere`, `min-width: 0`, and wrapping/compact desktop flow sizing in `case-study.module.css` and `architecture-diagram.module.css`, then re-verified with zero overflow.

---

## 4. Interactive Features, Voice & Reduced-Motion Verification

- **Skills filtering (`#skills`):** Found `28` interactive skill buttons; clicking `"Generative AI"` switched `aria-pressed` and revealed `4` clickable `/work/[slug]` project links.
- **Work section (`#work`):** Verified `35` links across the 6 core projects + JARVIS Engineering Spotlight (`/work/jarvis-portfolio-assistant`); verified zero live-demo link on `eagle-box-cricket` (since `eagle-box-cricket-iota.vercel.app` did not resolve DNS on `2026-12-08`) and `jarvis-x` (local CLI).
- **JARVIS chat drawer & controls:**
  - Floating helmet launcher opens `#ai-twin-chat` (`chatOpened: true`).
  - Voice speaker toggle switched `aria-label` from `"Mute AI twin voice"` (`aria-pressed="false"`) to `"Unmute AI twin voice"` (`aria-pressed="true"`) and back cleanly.
  - Voice microphone toggle reported `aria-label="Turn on microphone"`, `aria-pressed="false"`.
- **JARVIS case study click-to-play preview:** Clicking `01 · Assembly` mounted `<video src="/twin/cinematic/desktop/assembly.webm">` on demand (`jarvisVideoActivated: true`).
- **Accessibility fallback checks:**
  - `prefers-reduced-motion: reduce` (WebGL enabled): `heroCanvasCount: 1`, `docOverflow: false`.
  - WebGL disabled (`--disable-webgl --disable-webgl2`): fallback portrait rendered (`heroImgCount: 1`, `heroImgOpacity: "1"`, `heroCanvasCount: 0`, `pageErrors: []`).

---

## 5. Routes, SEO Metadata, and `/api/twin` Verification (`benchmarks.json`)

Measured against `http://127.0.0.1:3470` (`2026-12-08T09:03:44Z`):
- **HTTP `200 OK` routes:** `/` (`96,273 B`, `13.9 ms`), all 7 `/work/[slug]` pages (`6.7–10.8 ms`), `/sitemap.xml` (`716 B`), `/robots.txt` (`131 B`), `/opengraph-image` (`104,420 B`), `/resume.pdf` (`82,033 B`).
- **Canonical & `og:url`:** `/` -> `https://poornachandu.vercel.app`; all 7 `/work/[slug]` pages -> `https://poornachandu.vercel.app/work/[slug]`.
- **`/sitemap.xml`:** Includes `/` and all 7 `/work/[slug]` URLs using `https://poornachandu.vercel.app`.
- **`/robots.txt`:** `Host: https://poornachandu.vercel.app`, `Sitemap: https://poornachandu.vercel.app/sitemap.xml`, `Disallow: /api/`.
- **`/api/twin` endpoints:**
  - Empty prompt -> `400` (`10.4 ms`)
  - Over `500` chars -> `400` (`3.5 ms`)
  - Malformed JSON -> `400` (`3.9 ms`)
  - General IST date query (`"What is today's date?"`) -> `200` NDJSON stream (`2,318.9 ms`): `"Today is Tuesday, 8 December 2026..."`
  - Portfolio query (`"What did Poorna build at Eagle Box Cricket?"`) -> `200` NDJSON stream (`2,104.5 ms`), accurately returning verified `profile.ts` facts.
