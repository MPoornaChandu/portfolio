# Portfolio Upgrade Changelog

Updated **2026-12-08** on branch `main` (local uncommitted polish on top of `34c9dac`). **No changes have been staged, committed, pushed, or deployed in this round.**

---

## 1. Latest Changes (Independent Review Follow-Up)

1. **Direct Three.js Renderers Replacing `@react-three/fiber` ([components/hero/particle-canvas.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/hero/particle-canvas.tsx), [components/skills/jarvis-core-canvas.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/skills/jarvis-core-canvas.tsx))**
   - Removed React-Three-Fiber wrapper overhead (`Canvas`, `useFrame`, `useThree`), cutting ~`372 KB` of JS while preserving 100% identical WebGL geometry, GLSL shaders, hover lens, shockwaves, mic/speech voice pulses, WebGL fallback, reduced-motion static frames, and offscreen/hidden-tab pauses.
2. **Eliminated Duplicate WebGL2 Probe & `ScrollTrigger` Hydration Reflows ([components/hero/hero-portrait.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/hero/hero-portrait.tsx), [components/hero/hero.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/hero/hero.tsx), [app/page.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/app/page.tsx))**
   - Removed redundant `supportsWebGL()` context create/destroy from Hero mount (`ParticleCanvas` catches context creation directly).
   - Configured `ScrollTrigger.config({ ignoreMobileResize: true })`, skipped `document.body` custom-property mutation on mobile, and consolidated page hydration so Mobile Lighthouse median reached **95** (`225 ms` TBT vs `580 ms` prior).
3. **Touch-Device Listener Gating ([components/smooth-scroll.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/smooth-scroll.tsx), [components/custom-cursor.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/custom-cursor.tsx), [components/work/work-preview.tsx](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/components/work/work-preview.tsx))**
   - Skipped Lenis ticker, custom cursor tracking, and floating hover listeners when viewport does not match `(width > 768px) and (hover: hover) and (pointer: fine)`.
4. **Homepage Project Readability & Profile Link Grounding ([data/projects.ts](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/data/projects.ts), [data/profile.ts](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/data/profile.ts))**
   - Refined homepage `capability` highlight strings so both recruiters and technical engineers understand project purpose and stack immediately without removing technical evidence inside case studies.
   - Ensured `data/profile.ts` only passes `liveUrl` to JARVIS (`/api/twin`) when `status === "live"` (`null` for `eagle-box-cricket` and `jarvis-x`).
5. **Security & Verification Docs ([AI_TWIN_SECURITY_AUDIT.md](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/AI_TWIN_SECURITY_AUDIT.md), [PERFORMANCE_REPORT.md](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/PERFORMANCE_REPORT.md), [QA_REPORT.md](file:///c:/Users/moida/OneDrive/Desktop/poorna-portfolio/QA_REPORT.md))**
   - Audited `/api/twin` without altering JARVIS functionality; documented 3-run median Lighthouse scores, link probes, and accessibility audit results.

---

## 2. Preserved Assets & Constraints

- `package.json`, `package-lock.json`, `.env*`, and `public/twin/cinematic/*` are untouched.
- Floating Iron Man helmet button, JARVIS 4-stage cinematic choreography, Voice Core particle globe + strike-through toggles, and homepage section order (`Hero` -> `About` -> `Skills` -> `Work` -> `Experience` -> `TwinSection` -> `Contact`) are preserved intact.
- Nothing has been staged (`git add`), committed, pushed, or deployed.
