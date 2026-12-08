# Portfolio QA, Link, Accessibility & Deployment Verification Report

Verified on **2026-12-08** against both the local Next.js `15.5.29` production build (`npm run build` + `next start`) and uncached live Vercel routes (`https://poornachandu.vercel.app`).

---

## 1. Lint & Production Build

- `npm run lint` (`eslint . --max-warnings=0`): **PASS** (`0` warnings, `0` errors)
- `npm run build`: **PASS** (`16/16` routes compiled cleanly: `/`, `/api/twin`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, and `7` SSG `/work/[slug]` routes)

---

## 2. Deployment Consistency Investigation (`poornachandu.vercel.app`)

Checked both uncached Chromium navigation (`Network.setCacheDisabled: true` + cache-busting query string) and direct HTTP headers (`check-live-vercel.mjs` & `verify-all-fixes.mjs`):

| Route | Live HTTP | Live Cache Header | Architecture Diagrams | Engineering Deep Dive | Testing & Validation | Limitations | Tech Stack Tags |
|---|---:|---|---|---|---|---|---|
| `/work/multi-agent-research-assistant` | `200` | `HIT` (`age: 179`) | Yes (`6` nodes) | Yes | Yes | Yes | `4` |
| `/work/documind-rag` | `200` | `HIT` (`age: 310`) | Yes (`6` nodes) | Yes | Yes | Yes | `4` |
| `/work/trademind-ai` | `200` | `HIT` (`age: 180`) | Yes (`5` nodes) | Yes | Yes | Yes | `4` |
| `/work/toolmind-ai` | `200` | `HIT` (`age: 180`) | Yes (`4` nodes) | Yes | Yes | Yes | `4` |
| `/work/jarvis-x` | `200` | `HIT` (`age: 181`) | Yes (`5` nodes) | Yes | Yes | Yes | `3` |
| `/work/eagle-box-cricket` | `200` | `HIT` (`age: 181`) | Yes (`4` nodes) | Yes | Yes | Yes | `5` |
| `/work/jarvis-portfolio-assistant` | `200` | `HIT` (`age: 182`) | Yes (`8` nodes) | Yes | Yes | Yes | `6` |

- **Root cause of earlier external retrieval seeing older pages:** External LLM fetchers retrieved cached edge HTML (`x-vercel-cache: HIT`) served from the pre-upgrade commit (`05c7fc0`) before the upgrade commit (`34c9dac`) was pushed to `main` and propagated across Vercel's CDN. Note: Subsequent local mobile-performance edits in this working tree remain **uncommitted and undeployed** locally as requested.

---

## 3. Desktop & Mobile Responsive Verification (`verify-all-fixes.mjs`)

| Viewport | Horizontal Overflow | Eyebrow Top (`px`) | Hero Three.js Canvas | Skills Core State | Console / Page Errors |
|---|---:|---:|---|---|---:|
| `1920 × 1080` Desktop | `false` | `117` | `true` (`901 px` canvas) | `particles` (`hasCanvas: true`) | `0 / 0` |
| `1440 × 900` Laptop | `false` | `110` | `true` (`665 px` canvas) | `particles` (`hasCanvas: true`) | `0 / 0` |
| `390 × 844` Mobile | `false` | `102` | `true` (`318 px` canvas) | `particles` (`hasCanvas: true`) | `0 / 0` |
| `360 × 844` Small Mobile | `false` | `102` | `true` (`289 px` canvas) | — | `0 / 0` |
| `430 × 932` Large Mobile | `false` | `102` | `true` (`352 px` canvas) | — | `0 / 0` |

All 7 local `/work/[slug]` pages passed both `1440 × 900` (`overflowD: false`) and `390 × 844` (`overflowM: false`) checks.

---

## 4. Link Verification (`verify-all-fixes.mjs`)

- **Internal routes (`8/8` `200 OK`):** `/resume.pdf`, `/work/multi-agent-research-assistant`, `/work/documind-rag`, `/work/trademind-ai`, `/work/toolmind-ai`, `/work/jarvis-x`, `/work/eagle-box-cricket`, `/work/jarvis-portfolio-assistant`.
- **GitHub repositories & profile (`8/8` `200 OK`):** `github.com/MPoornaChandu`, `multi-agent-research-assistant`, `documind-rag`, `trademind-ai`, `Toolmind-ai`, `jarvis-x`, `eagle-box-cricket`, `portfolio`.
- **Live project demos (`4/4` `200 OK`):** `multi-agent-research-assistant-delta.vercel.app`, `documind-rag-mauve.vercel.app`, `trademind-ai-delta.vercel.app`, `toolmind-ai-omega.vercel.app`.
- **LinkedIn profile (`linkedin.com/in/moida-poorna-chandu`):** Returned HTTP `999` (LinkedIn automated request block on server-side fetch; verified valid URL).
- **Status & access consistency:** Neither homepage `#work` nor case studies render a live demo button for `eagle-box-cricket` (`Restricted · Source Code Available`) or `jarvis-x` (`Source Code Available`). Updated `data/profile.ts` so JARVIS (`/api/twin`) also omits non-live deployment URLs (`liveUrl: null` unless `status === "live"`).

---

## 5. Accessibility, Fallbacks & JARVIS Regression

- **Lighthouse Accessibility:** **`100`** on all 3 Desktop runs and all 3 Mobile runs (`>= 95` target exceeded).
- **Image `alt` audit:** `0` images missing `alt` across `/` and all `7` case studies; meaningful alt descriptions on hero, about, and project preview images preserved (`Poorna Chandu Moida at his desk with a laptop and mug`, `Black-and-white portrait of Poorna Chandu Moida`, `${project.name} interface preview`, `JARVIS Iron Man helmet launcher preview`, etc.), decorative thumbnails inside labelled links use `alt=""` with `aria-label` or `aria-hidden="true"`.
- **Keyboard & Focus Visible:** `Tab` navigation across skip link, brand, desktop links, and Resume CTA verified `2px solid rgb(200, 255, 61)` (`#C8FF3D`) visible outlines.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Static particle frames rendered cleanly in both Hero (`heroRenderer: "particles"`, `heroCanvas: 1`) and Skills (`skillsRenderer: "particles"`, `skillsCanvas: 1`) with `0` page errors.
- **No WebGL (`--disable-webgl --disable-webgl2`):** Direct Three.js renderer fallback triggered cleanly (`heroRenderer: "fallback"`, `heroImgOpacity: "1"`, `heroCanvas: 0`, `skillsRenderer: "fallback"`, `skillsSvgFallback: 1`, `0` errors).
- **JARVIS Regression:** Helmet opens `#ai-twin-chat`, chat sends live prompts (`What has he built?`), speaker voice toggle switches `"Mute AI twin voice"` ↔ `"Unmute AI twin voice"` (`aria-pressed`), mic stays `"Turn on microphone"` (`aria-pressed="false"`), and `/work/jarvis-portfolio-assistant` click-to-play WebM preview activates `<video>` cleanly.
