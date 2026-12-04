# Codex prompts — paste ONE phase at a time

How to use:
1. Open the `poorna-portfolio` folder in Codex (it contains DESIGN-BRIEF.md and /public).
2. Paste Phase 1. Wait until it finishes, run `npm run dev`, open http://localhost:3000 and check it.
3. If something looks wrong, tell Codex exactly what (e.g. "the loader curtain doesn't open on mobile").
4. Only then paste the next phase. Commit to Git after every phase.

---

## Phase 1 — Setup, design system, loader, cursor, smooth scroll, nav

```
Read DESIGN-BRIEF.md completely before writing code. This project folder already has /public with my photos.

Do PHASE 1 only:
1. Create a Next.js 15 App Router project in THIS folder (TypeScript, Tailwind CSS v4, ESLint, src/ not required). Keep the existing /public files.
2. Install: gsap, @gsap/react, lenis, framer-motion, three, @react-three/fiber, @react-three/drei.
3. Set up the "Chrome & Volt" design system from section 3: CSS variables, fonts with next/font (Anton or Archivo Black for display, Inter for text, JetBrains Mono for labels), a reusable <ChromeText> component (metallic gradient text), and a global film-grain overlay.
4. Build the PC• monogram as an SVG component and generate the favicon from it.
5. Smooth scrolling with Lenis synced to GSAP ScrollTrigger (one provider component).
6. The Smooth loader exactly as described in section 5.1 (volt dot → glow → POORNA CHANDU letter reveal in chrome → 0–100% mono counter → curtain split). Skip it on repeat visits in the same session (sessionStorage). Respect prefers-reduced-motion.
7. The custom cursor from section 5.2 (dot + lerped ring, grows with mix-blend-difference on links/buttons, data-cursor="view" shows VIEW). Hidden on touch devices.
8. The fixed nav from section 6 (logo, links, magnetic "Resume ↓" button, hide on scroll down / show on scroll up, full-screen mobile menu).
9. Create empty section placeholders with ids: hero, about, skills, work, experience, twin, contact — each with its big chrome title so I can see the layout.

When done: run `npm run build`, fix every error and warning, then tell me what you built and how to run it.
```

---

## Phase 2 — Hero with the particle portrait (3D motion + parallax)

```
Read DESIGN-BRIEF.md again (sections 5.3, 5.6 and 6 › Hero).

Do PHASE 2 only — the Hero section:
1. Layout: giant chrome "AI ENGINEER" word behind the portrait, mono line "[ HYDERABAD · B.TECH CSE (GEN AI) @ NIAT ]", name "Poorna Chandu Moida", the tagline, CTAs "See my work" (smooth-scroll to #work) and "Ask my AI twin" (dispatch an event that will open the chat later), scroll indicator, live Hyderabad (IST) clock in mono.
2. Particle portrait with @react-three/fiber: sample /poorna-cutout-bw.png (brightness + alpha) into 25–40k points on desktop (≤ 8k on mobile) using a custom ShaderMaterial. Brighter pixels = brighter/larger particles, volt tint on the brightest 3%.
   - Idle: gentle breathing noise.
   - Mouse: particles near the cursor are pushed away and spring back.
   - Scroll: as the hero scrolls out, particles dissolve into drifting dust (ScrollTrigger scrub).
3. Parallax: the giant word, the portrait canvas and the grain move at different speeds.
4. Entrance: after the loader finishes, the hero words reveal from masks and the particles assemble from a random cloud into the portrait.
5. Lazy-load the Three.js canvas (dynamic import, ssr:false) with a static B&W image fallback; reduced-motion users get the static image.

When done: run `npm run build`, fix errors, and tell me the FPS you expect and anything I should test.
```

---

## Phase 3 — About (word-by-word reveal) + Skills with the Neural Core

```
Read DESIGN-BRIEF.md sections 5.4, 5.5, 5.9 and 6 › About and Skills.

Do PHASE 3 only:
1. About: the exact paragraph from the brief with a scrubbed word-by-word reveal (15% → 100% opacity per word). Colour portrait (/poorna-cutout-color.png) with a clip-path wipe reveal and the three mono facts.
2. Skills: pin a Neural Core 3D scene on one side while three skill groups scroll on the other side.
   - Build the Neural Core procedurally now (we will swap in /models/neural-core.glb later if it exists — write the loader so it uses the .glb when present, else the procedural one): a chrome sphere (MeshPhysicalMaterial, metalness 1, roughness 0.15, environment map), an outer icosahedron wireframe network, small glowing volt nodes on the vertices, thin connecting lines.
   - It rotates slowly, tilts toward the cursor, and its surface morphs with noise displacement driven by scroll progress through the section.
   - Skill tags float slightly and gently repel from the cursor; hover tilts them.
3. All section titles use the masked line-by-line entrance reveal.

When done: run `npm run build`, fix errors, summarize.
```

---

## Phase 4 — Work: hover list + preview + project detail pages

```
Read DESIGN-BRIEF.md sections 5.8 and 6 › Work.

Do PHASE 4 only:
1. Create data/projects.ts with the 6 projects from the brief (slug, number, name, one-liner, tech, year 2026, live URL, GitHub URL, 3–4 "what I built" bullets taken from each project's GitHub README).
2. Capture preview screenshots: write a script scripts/capture.mjs using Playwright that opens each live URL at 1440×900, waits for the page to settle (TradeMind's backend can take up to 60s on first load — wait for real data or use the landing view), and saves /public/projects/<slug>.webp. Run it. Jarvis-X has no live site: make a stylised terminal-style image for it instead.
3. Work section: numbered rows (number in mono, big name, one-liner, tech, year, arrow). Hover: row background turns white, text black, a floating preview image follows the cursor with smooth lerp, slight rotation and scale; cursor shows VIEW. Mobile: show a small thumbnail in each row instead.
4. /work/[slug] detail pages: big title, screenshot with clip reveal, problem, what I built, tech tags, Live + GitHub magnetic buttons, "Next project" link at the bottom. Static generation for all slugs.

When done: run `npm run build`, fix errors, summarize.
```

---

## Phase 5 — Experience, Contact/Footer, Resume

```
Read DESIGN-BRIEF.md section 6 › Experience and Contact/Footer.

Do PHASE 5 only:
1. Experience: a timeline block for "Full Stack AI Native Intern — Eagle Box Cricket · Remote · Jun 2026" with the 3 bullets, then Education (NIAT, B.Tech CSE Gen AI, 2025–2029) and Certifications (3 Public Speaking courses, University of Washington via Coursera, 2026). Timeline line draws in on scroll.
2. Contact/Footer: giant chrome "LET'S BUILD", magnetic email button (poornachandu343@gmail.com, copies to clipboard with a toast + mailto), LinkedIn and GitHub links, Resume ↓ (links to /resume.pdf — if the file is missing, hide the button), live IST clock, copyright 2026.
3. Wire every "Resume ↓" button in the site to /resume.pdf.

When done: run `npm run build`, fix errors, summarize.
```

---

## Phase 6 — AI Twin chatbot

```
Read DESIGN-BRIEF.md section 6 › AI Twin.

Do PHASE 6 only:
1. Create data/profile.ts with all facts about me from the brief (education, internship, projects with links, skills, languages, location, contact, what I'm looking for). Nothing else.
2. API route app/api/twin/route.ts calling the Gemini API with the official @google/genai SDK, model gemini-2.5-flash, API key from process.env.GEMINI_API_KEY (server-side only, never sent to the browser). System prompt: answer as Poorna's AI twin, ONLY from profile.ts facts, under 80 words, friendly and confident; if the answer is not in the facts say "I don't know that one — ask Poorna directly at poornachandu343@gmail.com". Never invent experience, grades or numbers.
3. Simple in-memory rate limit (10 requests per minute per IP) and input length limit (500 chars).
4. Chat UI: opens from the hero CTA and a floating volt button; slide-in panel in the Chrome & Volt style; 4 suggested questions ("What has he built?", "What tech does he use?", "Is he open to work?", "Tell me about his internship"); streaming responses; graceful error message when the key is missing.
5. Add .env.example with GEMINI_API_KEY= and make sure .env.local is in .gitignore.

When done: run `npm run build`, fix errors, and tell me exactly where to put my Gemini API key locally and on Vercel.
```

---

## Phase 7 — Polish, performance, SEO, deploy

```
Read DESIGN-BRIEF.md section 7 (Quality rules).

Do PHASE 7 only:
1. Mobile pass at 360px, 390px, 768px: fix any overflow, reduce particle counts, disable the cursor, lighten the Neural Core, reduce parallax.
2. prefers-reduced-motion: replace particles/parallax/word scrub with simple fades.
3. Performance: dynamic-import all Three.js scenes, pause rendering when off-screen, optimise images, keep JS small. Target Lighthouse desktop performance ≥ 85 and accessibility ≥ 95.
4. SEO: metadata, Open Graph image (1200×630, Chrome & Volt style with my name and "AI Engineer"), sitemap.xml, robots.txt.
5. Fix every console error/warning. Run `npm run build` and `npm run lint` until both pass.
6. Write README.md (what it is, stack, how to run, env vars) and give me step-by-step instructions to push to a new GitHub repo named "portfolio" and deploy on Vercel with GEMINI_API_KEY.
```
