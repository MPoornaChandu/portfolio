# Portfolio Upgrade Plan

**Target:** Upgrade `https://poornachandu.vercel.app/` from preliminary 7.8/10 to ~9.5/10 readiness through truthful engineering presentation, interactive architecture diagrams, reproducible benchmarks, UX/layout bug fixes, JARVIS engineering case study, and mobile performance optimization.  
**Audit Date:** 2026-12-08  
**Current Branch / Tree:** `main` (preserving all existing local uncommitted fixes for Hero portrait initialization, AI Twin general Q&A + IST timestamp, Skills Core particles-only behavior, and matched mic/speaker strike toggles).

---

## 1. Baseline Audit Summary

### 1.1 Architecture & Dependencies
- **Framework:** Next.js `15.5.29` (App Router), React `19.2.0`, TypeScript `5.9.0`, Tailwind CSS `4.1.0` + CSS Modules.
- **Motion & 3D:** `gsap` `3.13.0` (`@gsap/react`), `lenis` `1.3.17`, `framer-motion` `12.23.0`, `three` `~0.182.0` (`@react-three/fiber`, `@react-three/drei`).
- **AI Twin Backend:** `@google/genai` `3.7.0` via `app/api/twin/route.ts` (NDJSON streaming, per-IP rate limiting, 500-char limit, `< 80` words, IST date/time injection, `data/profile.ts` fact grounding).
- **Routes:** `/`, `/work/[slug]` (6 SSG project pages), `/api/twin`, `/opengraph-image`, `/sitemap.xml`, `/robots.txt`, `/icon.svg`.

### 1.2 Baseline Browser & Visual Audit (`1920×1080`, `1440×900`, `768×1024`, `390×844`)
- **Critical Layout Cascade Bug (`.stage-frame` vs module `.frame`):**
  - `app/globals.css` defines `.stage-frame { padding: 2rem ...; justify-items: start; }`. Because `.stage-frame` and CSS module `.frame` classes both have `(0, 1, 0)` specificity and `globals.css` overrides module `.frame` in the bundle, two visual defects appear on every viewport:
    1. `[ HYDERABAD · B.TECH CSE (GEN AI) @ NIAT ]` is pushed to `top: 32px` and sits **underneath** the `78px` fixed navbar (`site-header`), making the location/context badge invisible on desktop, laptop, tablet, and mobile. On `390×844`, `AI ENGINEER` touches the bottom border of the nav header.
    2. Both `.hero .footer` and `.contact .footer` shrink to `fit-content` width (`justify-self: start`) instead of stretching across the frame, leaving short truncated horizontal hairlines.
- **Hero Positioning & Recruiter Clarity:**
  - Huge vertical/horizontal empty space at `1920×1080`; misses clear positioning (`Generative AI Developer`), supporting headline, specialization tags, and direct `Download Résumé` + `Contact Me` actions alongside `Explore My Work` and `Ask My AI Twin`.
  - Particle portrait at `1920×1080` under software WebGL took > 2.2s before appearing in the initial baseline capture.
- **Misleading / Inaccurate Claims:**
  - `components/about/about.tsx` claims `"6 live projects"`. In reality, **Jarvis-X** is a local Python/Playwright CLI (`liveUrl: null`) and **Eagle Box Cricket** (`https://eagle-box-cricket-iota.vercel.app/`) failed DNS resolution (`net::ERR_NAME_NOT_RESOLVED`) on 2026-12-08 and uses auth-gated `/admin/*` routes (`AuthGuard` + Supabase Auth). Changing `"6 live projects"` to `"6 projects built"` and explicitly labeling each project's status fixes this inaccuracy.
- **Excessive Vertical Spacing:**
  - Baseline `scrollHeight` is `7672px` (`1920×1080`) and `7740px` (`768×1024`), largely from `.group { min-height: clamp(18.75rem, 54svh, 33rem) }` in `skills.module.css` and oversized section padding.
- **Project Presentation & Technical Evidence Gap:**
  - `Work` rows only show title, one-liner, tech tags, year, and arrow—no status badge (`Live Demo` / `Source Code` / `Restricted / Auth-Gated`), no highlighted technical capability, and no direct repository/demo links.
  - `/work/[slug]` detail pages contain ~97–118 words (Problem, 4 bullets, Tech Stack) with no system architecture diagrams, design decisions, engineering challenges, test/benchmark evidence, limitations, or future roadmap.
  - Portfolio's own **JARVIS** assistant (Blender 3D animations, VP9 alpha + WebP sprite atlas fallback, spark physics, Gemini streaming + Web Speech voice mode) lacks an engineering case study.
- **Skills Section:**
  - Only 3 coarse groups (`AI/LLM`, `Build`, `Data & Ship`) with no connection back to the projects where each skill was applied.
- **Accessibility / Touch Targets:**
  - Console errors: `0` across all viewports; missing `alt` attributes: `0`; horizontal overflow: `false` across all viewports.
  - Touch targets `< 44px`: `.skip-link` height was `43px`; desktop nav links `Work`, `About`, `Skills` were `35–40px` wide.

### 1.3 Baseline Lighthouse Scores (`127.0.0.1` Production Build)
| Mode | Performance | Accessibility | Best Practices | SEO | Key Metrics |
|---|---:|---:|---:|---:|---|
| Desktop (`--preset=desktop`) | 99 | 100 | 100 | 100 | FCP `0.3s`, LCP `0.3s`, TBT `10ms`, CLS `0.014`, SI `1.5s` |
| Mobile (default throttling) | 87 | 100 | 100 | 100 | FCP `0.9s`, LCP `1.0s`, TBT `440ms`, CLS `0`, SI `3.8s` |

**Mobile Bottleneck:** `TBT = 440ms` driven by synchronous Three.js / WebGL setup + `samplePortrait()` work (`long-tasks` up to `262ms`) and eager `manifest.json` fetch in `useTwinCinematic` on initial load.

### 1.4 External Project Repository & Live URL Audit (2026-12-08)
| Project | GitHub Repo | Live URL Status | Verified Capabilities & Evidence |
|---|---|---|---|
| **Multi-Agent Research Assistant** | `MPoornaChandu/multi-agent-research-assistant` | `200 OK` (332ms) | LangGraph `StateGraph` (`supervisor` -> parallel `researcher` x3 w/ Tavily -> `router_check` -> `synthesizer` / `failed`), SSE streaming, in-memory cache, Vitest unit tests (`tests/sources.test.ts`, `tests/validation.test.ts`), `docs/ARCHITECTURE.md`. |
| **DocuMind RAG** | `MPoornaChandu/documind-rag` | `200 OK` (649ms) | PDF upload (`<= 10MB`), Gemini 2.5 Flash OCR, text sanitization & readability scoring, chunker (`800` chars, `150` overlap, `DEMO_CHUNK_LIMIT = 5`), 768-dim `gemini-embedding-2`, Supabase pgvector (`ivfflat`, cosine match threshold `0.2`, top `6`), grounded Q&A with chunk scores. |
| **TradeMind AI** | `MPoornaChandu/trademind-ai` | `200 OK` (243ms; Render backend cold start up to 60s) | FastAPI + `yfinance` (`SMA`, `EMA`, `RSI`, `MACD`, `ATR`, drawdown), 7-factor weighted setup ranking, multi-provider AI router (`rule_based` default, `gemini`, `ollama`, `cloud` stub) with safety guard & fallback chain, Next.js dashboard + Chrome extension (`extension/`), pytest suite (`5` files) + `smoke_test.py` + Playwright `smoke.spec.ts`. |
| **ToolMind AI** | `MPoornaChandu/Toolmind-ai` | `200 OK` (830ms) | Gemini function calling + local rule-based fallback (`mockAgent.ts`), 3 tools (`mathjs` calculator, Open-Meteo weather w/ 11 Indian city fallbacks, Tavily search w/ mock fallback), execution timeline & duration cards. |
| **Jarvis-X** | `MPoornaChandu/jarvis-x` | No web deployment (`Source code available`) | Python + Playwright visible Chromium CLI, isolated persistent profile, `commands.py`, `safety.py` (14 sensitive terms requiring `"YES"` confirmation), `tester.py` (7 error phrases, up to 50 visible controls, Markdown/JSON reports), JSONL action logs. Explicitly no LLM/AI in v1/v2. |
| **Eagle Box Cricket** | `MPoornaChandu/eagle-box-cricket` | `ERR_NAME_NOT_RESOLVED` on `eagle-box-cricket-iota.vercel.app` (auth-gated `/admin/*` in code) | Next.js + Supabase (`Realtime` + 5s polling + `LocalStorage` fallback), ball-accurate cricket overs (`0-5` balls), NRR calculation (`lib/points.ts`), CSV/print reports, `/admin/*` protected by Supabase Auth, rule-based + Gemini insights. |

---

## 2. Planned Upgrades & Affected Files

### Phase 2 — Hero, About & Personal Branding
- Fix `.stage-frame` cascade override in `app/globals.css` / module CSS (`:where(.stage-frame)` or specific rules) so hero top spacing clears `--nav-height` on all viewports and hero/contact footers stretch cleanly.
- Upgrade `components/hero/hero.tsx` & `hero.module.css` to present: **Poorna Chandu Moida**, **Generative AI Developer**, supporting headline, clear description, specialization chips (`Agentic AI`, `Generative AI`, `RAG Systems`, `Full-Stack Development`, `Intelligent Automation`), internship/freelance availability badge, and primary actions (`Explore My Work`, `Download Résumé`, `Contact Me`, plus `Ask My AI Twin`).
- Update `components/about/about.tsx` (`"6 projects built"`, concise recruiter-focused facts) and `data/profile.ts` so AI Twin & Resume stay consistent.

### Phase 3, 4, 7 & 8 — Project Showcase, Case Studies, Architecture Diagrams & Internship
- Expand `data/projects.ts` with rich verified metadata for all 6 projects AND the **JARVIS — Interactive AI Portfolio Assistant** engineering case study (`/work/jarvis-portfolio-assistant`):
  - Status classification (`Live Demo`, `Source Code Available`, `Restricted / Auth-Gated`, `Live Portfolio Feature`), distinctive capability, role/responsibilities (especially for Eagle Box Cricket internship), overview, problem, proposed solution, key features, technical implementation, engineering challenges, design decisions, testing & validation, limitations, future improvements, and verified repo/demo links.
- Upgrade `components/work/work.tsx` & `work.module.css` with clearer cards/rows showing status badge, key technical capability, tech tags, direct GitHub/Demo actions (not marking Eagle Box Cricket as a public working live demo), and the JARVIS Engineering Case Study card/link.
- Create `components/work/architecture-diagram.tsx` (+ CSS) for interactive, responsive, accessible dark-theme system architecture diagrams derived directly from each repo's code (Multi-Agent Research Assistant, DocuMind RAG, Jarvis-X, TradeMind AI, ToolMind AI, Eagle Box Cricket, plus JARVIS System Architecture & Animation State-Machine diagrams), with tap/hover/focus node inspection and `prefers-reduced-motion` support.
- Update `app/work/[slug]/page.tsx` & `components/work/case-study.module.css` with scannable overview metrics, expandable technical sections (`<details>` / accessible accordions), interactive architecture diagrams, click-to-play preview media for JARVIS, and verified testing/benchmark evidence.
- Upgrade `components/experience/experience.tsx` to clearly highlight internship responsibilities, business problem, contributed features, technical challenges, deliverables, and verified outcomes without exaggerating.

### Phase 5 — Benchmarks & Evidence
- Run reproducible local benchmarks on portfolio build/routes, `/api/twin` validation/rate-limit/latency, portrait sampling, JARVIS cinematic manifest/assets, and verified repo test counts; document everything with methodology, environment, sample size, date, and limitations in `PROJECT_BENCHMARKS.md`.

### Phase 10 — Skills Upgrade
- Update `data/skills.ts` and `components/skills/skills.tsx` (+ `skills.module.css`) with accurate categories (`Generative AI & LLMs`, `Agentic & Retrieval Systems`, `Backend & APIs`, `Frontend & Motion`, `Data, Testing & Deployment`), tighten excessive vertical spacing, and connect skills interactively to the projects where they were used (clicking a skill highlights matching projects with direct links).

### Phase 11 & 12 — Performance, SEO & Accessibility
- Defer initial `manifest.json` preload in `components/twin/use-twin-cinematic.ts` until user hover/focus/interaction, optimize mobile portrait sampling height (`160px`) and yield on main thread in `components/hero/particle-canvas.tsx` / `sample-portrait.ts` to push Mobile Lighthouse Performance `>= 90` (`TBT` reduction) without removing any visual quality.
- Fix `.skip-link` (`min-height: 2.75rem`) and desktop nav link touch sizes (`min-width: 2.75rem`).
- Add factual JSON-LD (`Person` + `WebSite`) in `app/layout.tsx` and enriched metadata in `app/work/[slug]/page.tsx`.
- Update `app/sitemap.ts` automatically via `projects` / case study slugs.

### Phase 14 & 15 — QA, Documentation & Local Review
- Run `npm run lint`, `npm run build`, Playwright desktop & mobile (`360px`, `390px`, `430px`, `768px`, `1440px`, `1920px`) regression checks, before/after Lighthouse comparisons, and capture final comparison screenshots.
- Produce `PORTFOLIO_CHANGELOG.md`, `PROJECT_BENCHMARKS.md`, `PERFORMANCE_REPORT.md`, and `QA_REPORT.md`.
- Keep local dev server running on `http://localhost:3000` (without committing or pushing anything).
