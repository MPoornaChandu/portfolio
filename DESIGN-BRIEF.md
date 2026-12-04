# DESIGN BRIEF — Poorna Chandu Moida · Portfolio

> Codex: read this whole file before writing any code. Follow it exactly. When something is not specified, choose the option that keeps the site fast, accessible and consistent with this brief.

## 1. Goal

A stunning, award-style personal portfolio for **Moida Poorna Chandu**, a 2nd-year B.Tech CSE (Generative AI) student at NIAT, Hyderabad, who builds AI agents, RAG apps and automations.

The site must:
- Wow in the first 3 seconds (loader + hero), like an Awwwards "Site of the Day".
- Feel hand-crafted, NOT AI-template-like (no purple-blue gradients, no generic frosted cards in rows of three, no emoji headings, inconsistent spacing).
- Get him hired / approved for AI-training work, internships and freelance projects.
- Stay fast: Lighthouse performance ≥ 85 on desktop, usable on mid-range Android phones.

## 2. Tech stack (use exactly this)

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4**
- **GSAP + ScrollTrigger** (scroll animations, text reveals, pinning)
- **Lenis** (smooth scrolling, synced with ScrollTrigger)
- **Three.js via @react-three/fiber + @react-three/drei** (particle portrait + Neural Core)
- **Framer Motion** (micro-interactions, page/loader transitions)
- **next/font** with Google fonts (see Typography)
- Deploy target: **Vercel**
- No UI kits (no shadcn cards look). Build components by hand.

## 3. Brand: "Chrome & Volt"

### Colours (CSS variables)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#0A0A0B` | page background (near-black) |
| `--bg-2` | `#111113` | raised surfaces |
| `--line` | `#232327` | hairlines, borders |
| `--ink` | `#EDEDEF` | main text |
| `--ink-dim` | `#8B8B93` | secondary text |
| `--volt` | `#C8FF3D` | the ONLY accent: cursor, highlights, active states, glows |
| `--chrome` | `linear-gradient(180deg,#FFFFFF 0%,#D9D9DE 35%,#8E8E96 60%,#F2F2F4 78%,#A7A7AF 100%)` | big metallic headings (background-clip:text) |

Rules: volt is used sparingly (max ~5% of any screen). Never use purple or blue gradients.

### Typography
- **Display:** "Anton" or "Archivo Black" — giant uppercase words (hero, section titles). Use `clamp()` so they scale: hero word up to ~18vw.
- **Text:** "Inter" (400/500/600) — body 16–18px, line-height 1.6.
- **Mono accents:** "JetBrains Mono" — tiny labels like `[ 01 ]`, timestamps, tech tags.
- Headings in chrome gradient; body in `--ink`.

### Logo
- Monogram **"PC"** in chrome with a small volt dot: `PC•`. Used in nav, loader and favicon (generate SVG + favicon).

## 4. Assets (in /public)

| File | Status | Use |
|---|---|---|
| `/poorna-cutout-bw.png` | ready | hero portrait (transparent B&W cutout) → particle effect |
| `/poorna-cutout-color.png` | ready | About section portrait (optional colour version) |
| `/resume.pdf` | add later | "Download Resume" button |
| `/models/neural-core.glb` | made later in Blender | 3D Neural Core (until it exists, build the core procedurally in Three.js) |
| `/videos/intro.mp4` | optional, Google Flow | loader/hero background clip (site must work without it) |
| `/projects/*.webp` | Codex captures | project preview screenshots (see Phase 4) |

## 5. Signature effects (all required)

1. **Smooth loader** — black screen → a single volt dot pulses → it expands into a soft glow → the name `POORNA CHANDU` reveals letter by letter in chrome → counter `0 → 100%` in mono → the screen splits like a curtain (top/bottom halves slide away) into the hero. Total ≤ 2.8s. Skip on repeat visits in the same session.
2. **Custom cursor** — small volt dot + a 36px ring that follows with lerp delay. On links/buttons the ring grows to 80px and uses `mix-blend-mode: difference`; on project rows it shows the word `VIEW`. Hidden on touch devices.
3. **3D motion (particle portrait)** — the B&W cutout is sampled into ~25–40k particles (Three.js Points with a custom shader). At rest the particles form the portrait with a subtle breathing noise. Moving the mouse nearby pushes particles away (repel radius). Scrolling out of the hero dissolves the portrait into drifting dust that flows toward the Neural Core.
4. **Entrance reveals** — every section title slides up from a clipped mask line-by-line; paragraphs fade + rise 24px with stagger; images reveal with a clip-path wipe.
5. **Word-by-word scroll text** — About paragraph starts at 15% opacity and each word lights to 100% as you scroll (scrubbed ScrollTrigger).
6. **Parallax** — layered depth in the hero (giant text, portrait, foreground grain move at different speeds), and section images move at 0.85x scroll speed.
7. **Micro-interactions** — magnetic buttons (pull toward cursor within 80px), link underline that draws from left, tags that tilt on hover, nav item shows a volt dot when active.
8. **Hover effect (projects)** — projects are a numbered list; hovering a row turns it white with black text and a floating preview image follows the cursor with rotation/scale easing.
9. **Neural Core (3D)** — a liquid-chrome sphere wrapped in a glowing wireframe network with volt nodes; it rotates slowly, tilts toward the cursor and morphs (noise displacement) as you scroll through the Skills section.

Global: subtle film-grain overlay (CSS noise, 4% opacity). Respect `prefers-reduced-motion` (disable particles/parallax/word scrub, keep simple fades).

## 6. Page structure (single page + project detail pages)

### Nav (fixed, top)
Left `PC•` logo · right links: Work, About, Skills, Experience, Contact · a `Resume ↓` magnetic button. Hides on scroll down, shows on scroll up. Mobile: full-screen menu with big chrome words.

### 01 · Hero
- Giant chrome word **`AI ENGINEER`** behind the particle portrait (portrait centered/right).
- Small line above: `[ HYDERABAD · B.TECH CSE (GEN AI) @ NIAT ]` in mono.
- Name: **Poorna Chandu Moida**.
- Tagline: *"I build AI agents, RAG apps and automations that actually ship."*
- Two CTAs: `See my work` (scrolls) and `Ask my AI twin` (opens chat).
- Bottom: scroll indicator + live local time in Hyderabad (IST) in mono.

### 02 · About
- Word-by-word paragraph:
  "I'm a second-year Computer Science student specialising in Generative AI. I work AI-first: I design, build and ship real products fast — multi-agent research tools, document assistants that answer from your PDFs, stock-analysis dashboards and browser automation agents. Right now I'm sharpening my Python and TypeScript fundamentals and looking for AI-training work, internships and freelance projects."
- Side: colour portrait with clip-path reveal + 3 facts in mono: `6 live projects` · `1 internship` · `Telugu · English`.

### 03 · Skills (with the Neural Core)
- Neural Core pinned on one side while skill groups scroll past on the other.
- Groups: **AI/LLM** (Generative AI, AI Agents, LangGraph, RAG, Prompt Engineering, Gemini API, Function Calling, Embeddings) · **Build** (Next.js, React, TypeScript, Python, FastAPI, Tailwind CSS, Framer Motion) · **Data & Ship** (Supabase pgvector, Playwright, Git/GitHub, Vercel, Render).
- Tags float slightly and repel from the cursor.

### 04 · Work (projects list)
Numbered rows, each: number, name, one-line description, tech, year, arrow. Hover = white row + floating preview.
1. **Multi-Agent Research Assistant** — AI agents plan, search the web in parallel and write a cited report. LangGraph · Gemini · Tavily · Next.js. Live: https://multi-agent-research-assistant-delta.vercel.app/ · Code: https://github.com/MPoornaChandu/multi-agent-research-assistant
2. **TradeMind AI** — stock analysis dashboard with technical indicators and multi-provider AI. FastAPI · Python · Next.js. Live: https://trademind-ai-delta.vercel.app · Code: https://github.com/MPoornaChandu/trademind-ai
3. **DocuMind RAG** — chat with your PDFs; grounded answers with sources. Gemini · Supabase pgvector. Live: https://documind-rag-mauve.vercel.app/ · Code: https://github.com/MPoornaChandu/documind-rag
4. **ToolMind AI** — agent that picks and runs tools with a visible timeline. Gemini function calling. Live: https://toolmind-ai-omega.vercel.app/ · Code: https://github.com/MPoornaChandu/Toolmind-ai
5. **Jarvis-X** — Python + Playwright browser automation & website testing agent. Code: https://github.com/MPoornaChandu/jarvis-x
6. **Eagle Box Cricket** — fixture & points-table manager (internship project). Next.js. Live: https://eagle-box-cricket-iota.vercel.app/ · Code: https://github.com/MPoornaChandu/eagle-box-cricket

Each row links to `/work/[slug]` detail page: hero screenshot, problem, what I built (bullets), tech, links (Live + GitHub), next-project link. Content comes from one `data/projects.ts` file.

### 05 · Experience
Timeline-style block: **Full Stack AI Native Intern — Eagle Box Cricket · Remote · Jun 2026** with 3 bullets (fixture & points-table manager; responsive dashboard with Next.js/TypeScript/Tailwind/Framer Motion; shipped in one month with AI-assisted development). Certificate link. Below: Education — NIAT, B.Tech CSE (Gen AI), 2025–2029. Certifications — Public Speaking (3 courses), University of Washington via Coursera, 2026.

### 06 · AI Twin
A chat panel (also opens from hero CTA / floating button): "Ask my AI twin anything about me." Uses a Next.js API route `/api/twin` that calls the **Gemini API** (`GEMINI_API_KEY` env var, server-side only) with a system prompt built from `data/profile.ts` (the resume facts). It must only answer from those facts, say "I don't know — ask Poorna directly" otherwise, keep answers under 80 words, and never invent experience. Rate-limit per IP (simple in-memory) and show suggested questions.

### 07 · Contact / Footer
Giant chrome words **`LET'S BUILD`** with a magnetic `poornachandu343@gmail.com` button (copy-to-clipboard + mailto), links to LinkedIn (https://www.linkedin.com/in/moida-poorna-chandu/) and GitHub (https://github.com/MPoornaChandu), `Resume ↓`, live IST clock, "© 2026 Poorna Chandu Moida".

## 7. Quality rules

- Content ONLY from this brief. No fake testimonials, clients, numbers or awards.
- Fully responsive: 360px phones → 1920px desktops. On mobile: particle count ≤ 8k, no cursor, Neural Core lighter, parallax reduced.
- Lazy-load Three.js scenes (dynamic import, only when in view). Use `next/image` for images.
- Accessible: semantic HTML, alt text, visible focus states, keyboard navigable, contrast AA.
- SEO: title "Poorna Chandu Moida — AI Engineer & Full-Stack Developer", meta description, Open Graph image (generate a 1200×630 OG image in the Chrome & Volt style), favicon from the PC• monogram.
- Code: clean components in `/components`, data in `/data`, hooks in `/hooks`. No console errors. `npm run build` must pass.
