# Project & Portfolio Benchmarks

**Audit Date:** 2026-12-08  
**Methodology:** All figures below were directly measured on Windows 11 (`Node v26.13.0`) against local Next.js `15.5.29` production builds (`next start -H 127.0.0.1`), live external deployments via Node `fetch` + headless Chrome, or inspected directly from source code and test suites in Poorna Chandu Moida's public GitHub repositories (`MPoornaChandu/*`). No synthetic, extrapolated, or fabricated benchmarks are included.

---

## 1. Portfolio Route, SEO, & `/api/twin` Benchmarks (`2026-12-08T09:03:44Z`)

Measured against local production server `http://127.0.0.1:3470` (`sample size = 1` sequential pass after final build):

| Route | HTTP Status | Payload Size | Response Time (`ms`) | Canonical / `og:url` Match |
|---|---:|---:|---:|---|
| `/` | `200` | `96,273 B` | `13.9` | `https://poornachandu.vercel.app` |
| `/work/multi-agent-research-assistant` | `200` | `64,865 B` | `10.8` | `https://poornachandu.vercel.app/work/multi-agent-research-assistant` |
| `/work/trademind-ai` | `200` | `63,355 B` | `8.9` | `https://poornachandu.vercel.app/work/trademind-ai` |
| `/work/documind-rag` | `200` | `63,790 B` | `8.3` | `https://poornachandu.vercel.app/work/documind-rag` |
| `/work/toolmind-ai` | `200` | `59,129 B` | `8.0` | `https://poornachandu.vercel.app/work/toolmind-ai` |
| `/work/jarvis-x` | `200` | `62,237 B` | `7.2` | `https://poornachandu.vercel.app/work/jarvis-x` |
| `/work/eagle-box-cricket` | `200` | `61,534 B` | `6.7` | `https://poornachandu.vercel.app/work/eagle-box-cricket` |
| `/work/jarvis-portfolio-assistant` | `200` | `73,039 B` | `8.3` | `https://poornachandu.vercel.app/work/jarvis-portfolio-assistant` |
| `/sitemap.xml` | `200` | `716 B` | `23.2` | `8` URLs (`/` + `7` case studies) |
| `/robots.txt` | `200` | `131 B` | `4.8` | `Host` + `Sitemap` verified |
| `/opengraph-image` | `200` | `104,420 B` | `7.6` | `image/png` |
| `/resume.pdf` | `200` | `82,033 B` | `4.7` | `application/pdf` |

### `/api/twin` Live Validation & Streaming Latency

| Test Case | Expected Status | Observed Status | Latency (`ms`) | Notes |
|---|---:|---:|---:|---|
| Empty whitespace prompt | `400` | `400` | `10.4` | Rejects cleanly via input validation |
| Over 500-char prompt (`501` chars) | `400` | `400` | `3.5` | Rejects cleanly before Gemini call |
| Malformed JSON body | `400` | `400` | `3.9` | Controlled `400` JSON parse guard |
| Live IST Date Query (`"What is today's date?"`) | `200` | `200` | `2,318.9` | Streamed NDJSON (`"Today is Tuesday, 8 December 2026..."`) |
| Live Profile Query (`"What did Poorna build at Eagle Box Cricket?"`) | `200` | `200` | `2,104.5` | Accurately retrieved `profile.ts` facts |

*Limitation:* Localhost server latency excludes public WAN TLS handshake; Gemini latency depends on external API response time (`2` live samples taken to respect the `10 req/min` rate limit).

---

## 2. Project-by-Project Verified Facts & Live Endpoint Probes (`2026-12-08`)

### 01 · Multi-Agent Research Assistant
- **Live Demo (`multi-agent-research-assistant-delta.vercel.app/`):** Verified HTTP `200` (`332 ms` Node fetch; `2,415 ms` headless Chrome DOM load on `2026-12-08`).
- **Repository (`MPoornaChandu/multi-agent-research-assistant`):**
  - Supervisor breaks topics into **3** focused sub-questions (`createFastSubQuestions` / `parseSupervisorQuestions` in `src/graph/supervisor.ts`).
  - Researcher nodes fan out via Tavily search (`src/graph/researcher.ts`) and deduplicate/renumber citations sequentially (`dedupeAndRenumberSources`).
  - Unit tests observed in repository (`details.json`): `tests/sources.test.ts` (`4` test cases) and `tests/validation.test.ts` (`5` test cases covering min `10`-char / max `300`-char validation and normalization). *Note: unit tests were inspected directly from source, not executed in this portfolio workspace.*

### 02 · DocuMind RAG
- **Live Demo (`documind-rag-mauve.vercel.app/`):** Verified HTTP `200` (`649 ms` Node fetch; `2,393 ms` headless Chrome DOM load on `2026-12-08`).
- **Repository (`MPoornaChandu/documind-rag`):**
  - PDF parsing via `pdf-parse` with quality check (`getReadableTextScore > 0.55` and `countReadableWords >= 10` over first `4,000` chars) triggering Gemini (`gemini-2.5-flash`) OCR fallback with up to `3` retry attempts (`extractTextFromPdfWithGemini`).
  - Semantic retrieval via `gemini-embedding-2` (**`768`-dimensional** vectors) stored/queried in Supabase `pgvector`, deterministic Q&A decoding (`temperature: 0`, `maxOutputTokens: 900`).

### 03 · TradeMind AI
- **Live Demo (`trademind-ai-delta.vercel.app/`):** Verified HTTP `200` (`243 ms` Node fetch; `2,104 ms` headless Chrome DOM load on `2026-12-08`).
- **Repository (`MPoornaChandu/trademind-ai`):**
  - FastAPI backend (`app/services/market_data.py`, `app/services/ranking.py`, `app/agents/risk_agent.py`) + Next.js `16.1.0` frontend + Manifest V3 Chrome extension.
  - Weighted **7-factor setup ranking** (`SCORE_WEIGHTS`: trend `0.25`, momentum `0.20`, RSI `0.15`, MACD `0.15`, volatility `0.10`, drawdown `0.10`, risk `0.05`) + technical indicators (`SMA-20`, `SMA-50`, `EMA-20`, `RSI-14`, `MACD 12/26/9`).
  - Deterministic FastAPI smoke suite observed in repo (`tests/smoke.py`: `7` valid endpoints + `5` invalid symbol endpoints asserting `400`/`404`/`502` and finite JSON numbers using `AI_PROVIDER=rule_based`). *Limitation:* Render free-tier backend cold start can add latency after inactivity.

### 04 · ToolMind AI
- **Live Demo (`toolmind-ai-omega.vercel.app/`):** Verified HTTP `200` (`830 ms` Node fetch; `2,630 ms` headless Chrome DOM load on `2026-12-08`).
- **Repository (`MPoornaChandu/toolmind-ai`):**
  - Gemini function calling router selecting between `runCalculator` (`mathjs` sanitized against `^[0-9+\-*/().,^%\s]+$` across 5 intent types), `runWeatherTool` (Open-Meteo geocoding `6,000 ms` timeout + forecast + city fallback), and `runWebSearchTool` (Tavily `7,000 ms` timeout + 5 results or mock fallback).

### 05 · Jarvis-X
- **Status:** Source Code Available (no public web deployment — local Python Playwright CLI).
- **Repository (`MPoornaChandu/jarvis-x`):**
  - `28` repository files organized under `jarvis_x/` (`browser.py`, `commands.py`, `safety.py`, `tester.py`, `logger.py`, `utils.py`) and `tools/`.
  - Persistent Playwright Chromium profile (`browser_profile/jarvis_x_chromium`), JSONL audit log (`jarvis_x_actions.jsonl`), Markdown + JSON site health/error reports (`404`/`500`/`Application error` detection), and a **14-term sensitive-action gate** (`submit`, `send`, `pay`, `purchase`, `buy`, `order`, `delete`, `remove`, `confirm`, `apply`, `login`, `sign in`, `sign up`, `checkout`) requiring exact `YES` confirmation. Explicitly no AI/LLM in v1/v2.

### 06 · Eagle Box Cricket
- **Status:** Restricted · Source Code Available (`eagle-box-cricket-iota.vercel.app/` returned `net::ERR_NAME_NOT_RESOLVED` on `2026-12-08`; admin routes require Supabase authentication).
- **Repository (`MPoornaChandu/eagle-box-cricket`):**
  - Built with Next.js, TypeScript, Supabase, Tailwind CSS, Framer Motion, and Recharts.
  - Exact integer-ball overs conversion (`parseOversToBalls`: `18.4` overs = `18 * 6 + 4 = 112` balls, strictly validating `^\d+(\.[0-5])?$`) so run rates and Net Run Rate (`calculateNRR`, 3-decimal precision) remain mathematically exact.

### 07 · JARVIS — Interactive AI Portfolio Assistant
- **Route:** `/work/jarvis-portfolio-assistant` (added in this upgrade).
- **Measured Assets (`public/twin/cinematic/`):**
  - 4 animation sequences (`assembly`, `takeoff`, `landing`, `retraction`) delivered in Desktop VP9 WebM (`104 KB–894 KB`), Mobile VP9 WebM (`70 KB–590 KB`), and WebP sprite-atlas fallbacks (`164 KB–1.22 MB`).
  - Route `/api/twin` enforces `10 req/min` per-IP sliding window limit, `500`-char user input cap, `8 KB` request body cap, `maxWords = 79`, and live `Asia/Kolkata` IST server time injection.
