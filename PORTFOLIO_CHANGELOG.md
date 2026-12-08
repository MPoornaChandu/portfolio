# Portfolio Upgrade Changelog

Local upgrade completed **2026-12-08** on branch `main`. **No changes were committed, pushed, or deployed.**

---

## 1. Key Before vs After Improvements

| Area | Before (Baseline) | After Upgrade |
|---|---|---|
| **Hero Positioning** | Generic `"AI Engineer"` title, eyebrow overlapped fixed navbar (`top: 32 px`), single CTA group, footer constrained to content width | Clear `"Generative AI Developer"` H1 (`top: 226–314 px`), unobstructed eyebrow (`top: 102–117 px`), role/specialization chips, crisp headline + tagline, full-width footer, and `Explore My Work`, `Download Résumé`, `Contact Me`, and `Ask my AI twin` actions |
| **CSS Specificity Fix** | `.stage-frame` overrode `.frame` padding & width in Hero/Contact | Wrapped `.stage-frame` in `:where(.stage-frame)` (`app/globals.css`) and restored full-width footers (`contact.module.css`) |
| **Work Section (`#work`)** | Tight row spacing (`Case study` navigation only), `"6 live projects"` claim inaccurate for local CLI / restricted internship | Non-nested `<article>` rows with verified status pills (`LIVE DEMO`, `SOURCE CODE AVAILABLE`, `RESTRICTED · SOURCE CODE AVAILABLE`), key capability lines, direct `Case study →` / `GitHub` / verified `Live demo` links, plus a dedicated **JARVIS Engineering Spotlight** |
| **Case Studies (`/work/[slug]`)** | 6 static case studies with prose-only overview & challenges | **7 comprehensive SSG case studies** (added `/work/jarvis-portfolio-assistant`) featuring verified status pills, quick metrics strips, Problem vs Solution cards, **interactive SVG architecture diagrams with node inspector**, Testing & Validation, collapsible `<details>` engineering deep dives, and lazy click-to-play JARVIS WebM preview (`JarvisMediaPreview`) |
| **Skills (`#skills`)** | 3 static non-interactive groups, inflated row height (`7,672 px` total page height) | 5 organized engineering groups (`28` interactive skill chips) that filter and link directly to the `/work/[slug]` projects where each skill was implemented; preserved JARVIS Particle Sphere + matched Voice UI |
| **Experience & Education (`#experience`)** | Brief 1-line role description | Structured Eagle Box Cricket internship entry covering business problem, responsibilities (ball-accurate `0–5` overs logic, NRR, auth-guarded `/admin/*`, Supabase Realtime + polling), challenge, deliverables, case study link, plus full NIAT B.Tech CSE (Gen AI) and University of Washington Coursera course details |
| **Structured Data & SEO** | Canonical URLs present; no JSON-LD schema; 6 sitemap URLs; TwinSection order swapped `documents`/`stocks` | Added factual JSON-LD `@graph` (`Person` + `WebSite`) in `app/layout.tsx`, updated `sitemap.ts` (`8` URLs), fixed `twin-section.tsx` sample prompt order |
| **Performance** | Mobile LCP delayed after intro edits (`5.5 s`), eager `manifest.json` fetch (`31` requests) | Desktop **99** Perf (`0.3 s` LCP, `1.2 s` SI), Mobile **85** Perf (`1.1 s` LCP, `3.1 s` SI — down from `3.8 s`), `27` initial requests, dynamic below-the-fold code splitting (`28.4 kB → 24.7 kB`) |

---

## 2. Modified Files (`git status` `M`)

- `app/globals.css` — `:where(.stage-frame)` specificity fix, touch target sizing on `.skip-link` / `.nav-link`, tuned `.intro` curtain timing (`1.15 s`)
- `app/layout.tsx` — Added factual `Person` + `WebSite` JSON-LD `@graph` in `<head>`, updated intro fallback timer (`1800 ms`)
- `app/page.tsx` — Passed `resumeAvailable` to `<Hero />`; added `next/dynamic` splits for below-the-fold sections
- `app/sitemap.ts` — Switched to `allCaseStudies` so `/work/jarvis-portfolio-assistant` is indexed
- `app/work/[slug]/page.tsx` — Upgraded layout with metrics strip, click-to-play JARVIS preview, interactive architecture diagrams, collapsible deep-dive accordions, status notices, and SSG static params across all 7 slugs
- `components/about/about.tsx` — Updated accurate engineering bio and corrected `"6 live projects"` to `"6 projects built"`
- `components/contact/contact.module.css` — Added `width: 100%` on `.footer`
- `components/experience/experience.tsx` & `components/experience/experience.module.css` — Structured Eagle Box Cricket internship narrative, metrics/outcome highlight, direct case study link, NIAT & Coursera details
- `components/hero/hero.tsx` & `components/hero/hero.module.css` — Upgraded H1 (`Generative AI Developer`), headline, tagline, specialization badges, 4 CTAs, tuned entrance reveal & LCP painting behind `.intro`
- `components/hero/particle-canvas.tsx` & `components/hero/sample-portrait.ts` — Reduced mobile canvas sample size (`240 → 160`), particle count (`4,800 → 3,200`), mobile DPR (`[1, 1.15]`), and async yield before pixel sampling
- `components/intro-loader.tsx` — Synced monogram letter animation delays with tuned intro curtain duration
- `components/skills/skills.tsx` & `components/skills/skills.module.css` — Implemented 5 groups, interactive skill selection with project deep-links, dynamic `SkillsCore` import
- `components/twin/twin-section.tsx` — Fixed sample question mapping order (`[research, documents, stocks]`)
- `components/twin/use-twin-cinematic.ts` — Deferred `manifest.json` loading from initial mount to user interaction
- `components/work/work.tsx`, `components/work/work.module.css`, & `components/work/case-study.module.css` — Rebuilt non-nested accessible project rows with status pills & direct links, added JARVIS spotlight card, mobile flex/grid overflow guards (`overflow-wrap: anywhere`)
- `data/profile.ts`, `data/projects.ts`, & `data/skills.ts` — Verified project statuses (`live` / `source` / `restricted` / `portfolio`), full case study content for all 7 routes, interactive skill-to-project mappings, NIAT & Eagle Box Cricket updates

---

## 3. Created Files (`git status` `??`)

- `data/diagrams.ts` — Verified system architecture node/edge definitions grounded in repository source files (6 project pipelines + 2 JARVIS architecture & state-machine diagrams)
- `components/work/architecture-diagram.tsx` & `components/work/architecture-diagram.module.css` — Accessible, responsive SVG flowcharts with animated signal paths (`prefers-reduced-motion` compliant) and interactive node inspector
- `components/work/jarvis-media-preview.tsx` — Lazy click-to-play WebM sequence previewer for the JARVIS case study
- `PORTFOLIO_UPGRADE_PLAN.md` — Baseline audit findings and phased upgrade roadmap
- `PROJECT_BENCHMARKS.md` — Reproducible measurements and test/implementation benchmarks
- `PERFORMANCE_REPORT.md` — Before/after Lighthouse scores, bundle report, and bottleneck analysis
- `QA_REPORT.md` — Full desktop/mobile QA, regression, interactive flow, and API verification results
- `PORTFOLIO_CHANGELOG.md` — Complete change log

---

## 4. Dependencies & Preserved Assets

- **Dependencies:** `package.json` and `package-lock.json` are **unchanged** (`0` added, `0` removed).
- **Blender & Cinematic Assets (`public/twin/cinematic/*`):** Completely **unmodified**; all 4 animation sequences (`assembly`, `takeoff`, `landing`, `retraction`), desktop/mobile VP9 WebM files, WebP sprite atlases, helmet icons, and `manifest.json` remain intact.
- **Previous Fixes Preserved:** Hero particles-only initial load, Skills Core particles-only mount, matched animated strike mic/speaker toggles, AI Twin `/api/twin` IST clock & general Q&A rules, and existing `/work/*` routes/links.
