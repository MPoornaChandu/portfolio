export type ProjectStatus = "live" | "source" | "restricted" | "portfolio";

export type ProjectMetric = {
  label: string;
  value: string;
};

export type Project = {
  slug: string;
  number: string;
  name: string;
  oneLiner: string;
  tech: readonly string[];
  year: number;
  status: ProjectStatus;
  statusLabel: string;
  capability: string;
  liveUrl: string | null;
  liveUrlLabel?: string;
  githubUrl: string;
  overview: string;
  problem: string;
  solution: string;
  built: readonly string[];
  features: readonly string[];
  implementation: readonly string[];
  challenges: readonly string[];
  designDecisions: readonly string[];
  testing: readonly string[];
  limitations: readonly string[];
  future: readonly string[];
  metrics: readonly ProjectMetric[];
  isCoreProject?: boolean;
};

export const projects: readonly Project[] = [
  {
    slug: "multi-agent-research-assistant",
    number: "01",
    name: "Multi-Agent Research Assistant",
    oneLiner: "AI agents plan, search the web in parallel, and write a cited report.",
    tech: ["LangGraph", "Gemini", "Tavily", "Next.js"],
    year: 2026,
    status: "live",
    statusLabel: "Live Demo",
    capability: "Plans 3 research sub-questions, runs parallel web searches, and streams cited reports (LangGraph + SSE)",
    liveUrl: "https://multi-agent-research-assistant-delta.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/multi-agent-research-assistant",
    overview: "A full-stack LangGraph research studio that decomposes a topic into three focused sub-questions, searches the web concurrently via Tavily, deduplicates citations, and streams a structured Markdown report in real time.",
    problem: "Researching a broad topic manually requires framing sub-questions, gathering independent sources, deduplicating overlapping URLs, and keeping inline citations consistent across findings.",
    solution: "Built a Next.js App Router SSE route backed by a compiled LangGraph StateGraph where a supervisor agent splits the topic, three researcher tasks execute concurrently, and a synthesis agent writes a cited report from verified results.",
    built: [
      "Built a LangGraph supervisor that breaks a topic into focused research questions.",
      "Ran researcher agents in parallel to gather relevant sources through Tavily.",
      "Used a synthesis agent to turn the findings into a structured Markdown report with citations.",
      "Streamed progress to an agent timeline so users can follow the research as it happens.",
    ],
    features: [
      "Supervisor agent with multi-strategy JSON/list parsing to guarantee 3 non-duplicate sub-questions",
      "Concurrent 3-way Tavily web search via Promise.all with isolated per-researcher error capture",
      "Canonical source deduplication and sequential [1]..[n] citation renumbering",
      "Server-Sent Events timeline streaming sub-questions, source collection, and synthesis milestones",
      "In-memory topic cache for instant replay of recent dossiers",
    ],
    implementation: [
      "Compiled StateGraph (agents/graph.ts) connecting supervisor -> researchers_parallel -> router_check -> conditional synthesizer or failedNode.",
      "Server-Sent Events endpoint (app/api/research/route.ts) validating topic length (10–300 chars) and server-side API keys before streaming typed events.",
      "Source normalization pipeline (lib/sources.ts) handling uppercase/whitespace duplicates, malformed URLs, and empty findings.",
    ],
    challenges: [
      "LLM outputs occasionally wrapped JSON arrays in Markdown fences or returned numbered lists; solved with layered fallback parsers (JSON -> regex array/object -> line extraction -> deterministic templates).",
      "Preventing one failed researcher search from crashing the full dossier; isolated errors per Finding and routed conditional synthesis on >= 1 successful researcher.",
    ],
    designDecisions: [
      "Chose SSE (text/event-stream) over polling so the UI renders each agent milestone without extra database infrastructure.",
      "Capped synthesized reports under 900 words and strictly constrained citations to normalized source IDs.",
    ],
    testing: [
      "Vitest unit suite in repository: tests/sources.test.ts (4 test cases covering deduplication, renumbering, empty lists, and malformed URLs) and tests/validation.test.ts (5 cases for length limits and whitespace trimming).",
      "Live Vercel deployment verified HTTP 200 (332 ms TTFB fetch; 2,415 ms headless Chromium load on 2026-12-08).",
    ],
    limitations: [
      "Research cache is in-memory per serverless instance and resets across cold starts.",
      "No persistent user history, PDF/Markdown file export, or authentication yet.",
    ],
    future: [
      "Persistent dossier history in PostgreSQL/Supabase.",
      "Configurable research depth and PDF/Markdown export.",
    ],
    metrics: [
      { label: "Agent Graph", value: "Supervisor + 3 Parallel + Synthesizer" },
      { label: "Unit Tests", value: "2 Vitest suites (9 cases in repo)" },
      { label: "Topic Bounds", value: "10–300 chars · 60s maxDuration" },
    ],
    isCoreProject: true,
  },
  {
    slug: "documind-rag",
    number: "02",
    name: "DocuMind RAG",
    oneLiner: "Chat with your PDFs and inspect the sources behind each answer.",
    tech: ["Gemini", "Supabase pgvector", "Next.js", "TypeScript"],
    year: 2026,
    status: "live",
    statusLabel: "Live Demo",
    capability: "Extracts text from scanned/digital PDFs via Gemini OCR and retrieves cited answers via 768-dim pgvector search",
    liveUrl: "https://documind-rag-mauve.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/documind-rag",
    overview: "An OCR-powered PDF intelligence workspace that extracts text from uploaded PDFs with Gemini, indexes sentence-aware chunks into Supabase pgvector, and answers questions with retrieved source passages and similarity scores.",
    problem: "Long or scanned PDFs are difficult to search reliably with keyword find, and generic LLM chats often answer without showing which exact passage supports a claim.",
    solution: "Built a two-stage ingestion and retrieval API using Gemini 2.5 Flash for PDF OCR and grounded answers, paired with 768-dimensional gemini-embedding-2 vectors stored in Supabase pgvector.",
    built: [
      "Validated PDF uploads and used Gemini OCR to extract readable text.",
      "Cleaned and chunked the extracted text, then stored Gemini embeddings in Supabase pgvector.",
      "Matched questions to relevant passages and used that context to generate structured answers.",
      "Displayed retrieved passages and their match scores alongside the chat response.",
    ],
    features: [
      "PDF validation (MIME/extension, non-empty check, 10 MB size cap) plus sample OCR document demo flow",
      "Gemini OCR extraction with retry backoff on 429/503 and readability scoring (score > 0.55, >= 10 words)",
      "Sentence-boundary-aware text chunker (800-char target, 150-char overlap)",
      "Supabase PostgreSQL + pgvector cosine similarity RPC (match_document_chunks)",
      "Source citation cards showing chunk content and numeric similarity scores",
    ],
    implementation: [
      "Ingestion route (app/api/upload/route.ts) sanitizes OCR output, inserts document metadata, generates 768-dim embeddings per chunk with dimension verification, and deletes orphaned document rows on chunk insert failure.",
      "Query route (app/api/chat/route.ts) validates UUID documentId, embeds the query, invokes match_document_chunks (threshold 0.2, top 6), and instructs Gemini (temperature 0) to answer strictly from context.",
      "Database schema (supabase/schema.sql) defines ivfflat cosine index (lists = 100) and cascade deletion.",
    ],
    challenges: [
      "Scanned or noisy PDFs produced unreadable characters or timed out; added explicit stage timeouts (withTimeout), text quality heuristics (lib/textQuality.ts), and DB sanitization.",
      "Partial indexing failures could leave orphaned document records; wrapped chunk embedding and batch insertion with automatic cleanup rollback.",
    ],
    designDecisions: [
      "Limited portfolio demo indexing to DEMO_CHUNK_LIMIT = 5 chunks per upload to keep Gemini embedding latency and serverless execution under 60s.",
      "Set temperature = 0 in answer generation and mandated explicit refusal when evidence is absent from retrieved chunks.",
    ],
    testing: [
      "Repository includes TypeScript check script (tsc --noEmit) and explicit upload/chat error classification tests via debug-ocr and debug-pdf routes.",
      "Live Vercel landing deployment verified HTTP 200 (649 ms fetch; 2,393 ms headless Chromium load on 2026-12-08).",
    ],
    limitations: [
      "Indexes up to 5 readable chunks per document in demo mode to keep processing fast.",
      "No automated RAG evaluation dataset (recall/faithfulness) or multi-document workspace yet.",
    ],
    future: [
      "Page-level PDF citations and background queue indexing for full-length books.",
      "Automated retrieval evaluation benchmark across sample PDFs.",
    ],
    metrics: [
      { label: "Embedding Model", value: "gemini-embedding-2 (768-dim)" },
      { label: "Chunking", value: "800 chars · 150 overlap · top-6 RPC" },
      { label: "Upload Guard", value: "PDF only · ≤ 10 MB · quality check" },
    ],
    isCoreProject: true,
  },
  {
    slug: "trademind-ai",
    number: "03",
    name: "TradeMind AI",
    oneLiner: "Stock analysis dashboard with technical indicators and multiple analysis providers.",
    tech: ["FastAPI", "Python", "Next.js", "yfinance"],
    year: 2026,
    status: "live",
    statusLabel: "Live Demo",
    capability: "Ranks NSE stock setups across 7 technical & risk factors with a multi-provider AI router and Chrome extension",
    liveUrl: "https://trademind-ai-delta.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/trademind-ai",
    overview: "An educational Indian equities analysis dashboard pairing a Python FastAPI backend (yfinance indicators, risk metrics, 7-factor weighted setup ranking, and multi-provider AI router) with a Next.js dashboard and Chrome sidepanel extension.",
    problem: "Evaluating Indian stock symbols cleanly requires combining raw price history, momentum indicators, volatility/drawdown context, and readable educational explanations without slipping into financial-advice claims.",
    solution: "Built a FastAPI quantitative service and AI provider router supporting deterministic rule-based analysis by default, optional Gemini or local Ollama models, strict output safety filtering, and a 2–4 symbol comparison frontend.",
    built: [
      "Built FastAPI endpoints for market data, technical indicators, educational analysis, and risk summaries.",
      "Computed indicators including SMA, EMA, RSI, and MACD from Yahoo Finance market data.",
      "Added rule-based analysis with optional Gemini and Ollama providers.",
      "Built a browser-persisted watchlist and a view for comparing two to four symbols.",
    ],
    features: [
      "FastAPI endpoints: /health, /api/market/{symbol}, /api/indicators/{symbol}, /api/analysis/{symbol}, /api/risk/{symbol}, and /api/ranking/{symbol}",
      "Technical indicator service computing SMA-20/50, EMA-20, RSI-14, MACD (12/26/9), and trend classification",
      "Weighted 7-subscore setup ranking (trend 25%, momentum 20%, RSI 15%, MACD 15%, volatility 10%, drawdown 10%, risk 5%)",
      "Multi-provider AI router with fallback chain (requested -> quick Ollama -> deterministic rule_based) and safety filter",
      "Next.js comparison UI + browser localStorage watchlist + Chromium Manifest V3 sidepanel extension",
    ],
    implementation: [
      "AIProviderRouter (backend/app/ai/router.py) inspects provider health and validates responses via is_safe_result() before returning educational JSON.",
      "Indicators and ranking services (indicators.py, ranking_engine.py) use pandas/NumPy over yfinance history with completeness checks for confidence grading.",
      "Chrome extension (extension/src/) packages popup and sidepanel symbol lookup built with TypeScript.",
    ],
    challenges: [
      "Free-tier Render backend sleeps when idle, causing up to ~60s cold starts on initial live demo requests; frontend implements loading/error recovery states.",
      "Ensuring LLM providers never output buy/sell commands; added explicit safety filtering and deterministic rule-based fallback.",
    ],
    designDecisions: [
      "Defaulted AI_PROVIDER to rule_based so the full quantitative dashboard remains reliable without external LLM keys or local Ollama running.",
      "Kept watchlist persistence in browser localStorage to avoid unneeded user-account friction for an educational demo.",
    ],
    testing: [
      "Backend pytest suite in repository: 5 test modules (test_ai_router.py, test_ai_schemas.py, test_ollama_provider.py, test_ranking.py, test_rule_based_provider.py) plus backend/smoke_test.py checking 7 valid and 5 invalid endpoints.",
      "Frontend Playwright E2E smoke test (frontend/tests/smoke.spec.ts) and extension validation script.",
      "Live Vercel frontend verified HTTP 200 (243 ms fetch; 2,104 ms headless load on 2026-12-08; backend wakes on Render free tier).",
    ],
    limitations: [
      "Render free-tier backend incurs cold-start latency (~30–60s) on first wake.",
      "Educational indicator context only—not real-time tick streaming or broker execution.",
    ],
    future: [
      "Response caching for popular NSE symbols to reduce yfinance latency.",
      "Historical backtest replay for educational indicator strategies.",
    ],
    metrics: [
      { label: "Test Coverage", value: "5 pytest files + 12 smoke checks + E2E" },
      { label: "AI Routing", value: "rule_based / Gemini / Ollama fallback" },
      { label: "Ranking Model", value: "7 weighted technical & risk factors" },
    ],
    isCoreProject: true,
  },
  {
    slug: "toolmind-ai",
    number: "04",
    name: "ToolMind AI",
    oneLiner: "An agent that picks and runs tools with a visible execution timeline.",
    tech: ["Gemini Function Calling", "Next.js", "TypeScript", "mathjs"],
    year: 2026,
    status: "live",
    statusLabel: "Live Demo",
    capability: "Selects calculator, weather, or web search tools on the server and displays a live step-by-step timeline",
    liveUrl: "https://toolmind-ai-omega.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/Toolmind-ai",
    overview: "An agentic tool-use interface that inspects multi-step user prompts, selects among calculator, live weather, and web search tools, executes them on the server, and renders an inspectable step-by-step execution timeline.",
    problem: "Standard chat responses hide whether an assistant guessed a calculation, called an external API, or failed silently when keys were unavailable.",
    solution: "Built a server-side tool router (/api/agent) supporting Gemini function declarations alongside a deterministic rule-based fallback, exposing every tool selection, duration, and structured output card.",
    built: [
      "Built a server-side agent route that can select and run calculator, weather, and web search tools.",
      "Integrated Gemini function calling with a local rule-based path for demos.",
      "Connected mathjs, Open-Meteo, and Tavily to the available tool workflows.",
      "Designed a demo interface with a tool-use timeline, result cards, and the final response.",
    ],
    features: [
      "Gemini function calling path with automatic fallback to local rule-based tool routing (mockAgent.ts)",
      "Safe mathjs expression evaluator (SAFE_EXPRESSION_PATTERN) supporting percentages, compound growth, GST reverse, and taxi-cost intents",
      "Open-Meteo geocoding & weather lookup with 6s timeout and 11 Indian city coordinate fallbacks",
      "Tavily web search tool with 7s timeout and transparent mock badge when TAVILY_API_KEY is unset",
      "Step timeline UI showing thinking, tool execution, durationMs, and result cards",
    ],
    implementation: [
      "app/api/agent/route.ts validates prompts (1–2,000 chars), invokes runGeminiAgent() when configured, and falls back to runMockAgent() on error or missing keys.",
      "tools/calculator.ts normalizes currency symbols and blocks non-math characters with regex before calling mathjs evaluate().",
      "Mode badges indicate live Gemini/Tavily execution versus local fallback mode.",
    ],
    challenges: [
      "Unvalidated string evaluation in calculators poses code-injection risk; enforced strict numeric/operator allow-list before mathjs evaluation.",
      "External Open-Meteo or Tavily latency could stall responses; guarded every fetch with AbortController timeouts and structured fallback cards.",
    ],
    designDecisions: [
      "Returned structured JSON fallback responses even on internal errors so the timeline displays graceful error recovery rather than crashing.",
    ],
    testing: [
      "TypeScript strict compile check (npm run type-check) and Next.js production build.",
      "Live Vercel deployment verified HTTP 200 (830 ms fetch; 2,630 ms headless load on 2026-12-08).",
    ],
    limitations: [
      "Conversations and tool execution traces are session-only (not persisted to a database).",
      "Limited to 3 built-in tools (calculator, weather, web search) without automated unit tests in repo yet.",
    ],
    future: [
      "Automated unit tests for tool selection and regex calculator edge cases.",
      "Streaming step events and additional developer utility tools.",
    ],
    metrics: [
      { label: "Implemented Tools", value: "3 (mathjs · Open-Meteo · Tavily)" },
      { label: "Timeouts", value: "6s weather · 7s search · AbortController" },
      { label: "Input Limit", value: "2,000 chars · structured JSON fallback" },
    ],
    isCoreProject: true,
  },
  {
    slug: "jarvis-x",
    number: "05",
    name: "Jarvis-X",
    oneLiner: "A Python and Playwright browser automation and website testing agent.",
    tech: ["Python", "Playwright", "Chromium"],
    year: 2026,
    status: "source",
    statusLabel: "Source Code Available",
    capability: "Local Python & Playwright CLI agent for automated website checks with a 14-term safety confirmation gate",
    liveUrl: null,
    githubUrl: "https://github.com/MPoornaChandu/jarvis-x",
    overview: "A local Python + Playwright CLI browser automation and website testing tool featuring an isolated persistent Chromium profile, structured website inspection reports, JSONL action logging, and explicit YES-confirmation gates on sensitive clicks.",
    problem: "Manual browser smoke checks and repetitive navigation leave inconsistent records, while unattended browser bots risk accidentally triggering logins, purchases, deletions, or form submissions.",
    solution: "Built a deterministic Python terminal controller over visible Playwright Chromium that keeps automation explicit, saves Markdown/JSON audit reports and screenshots, and intercepts 14 dangerous click terms before execution.",
    built: [
      "Built a Python terminal session that controls a visible Playwright browser with a dedicated local Chromium profile.",
      "Added commands to navigate, extract visible text, and save timestamped screenshots.",
      "Built a website check that records page details and visible controls, then saves Markdown and JSON reports.",
      "Recorded browser actions in a JSONL log and added confirmation for sensitive clicks.",
    ],
    features: [
      "Interactive terminal REPL (main.py) driving visible Playwright Chrome/Chromium",
      "Isolated persistent profile (browser_profile/jarvis_x_chromium) separate from the user's personal Chrome profile",
      "Website testing command (test <url>) capturing HTTP status, title, screenshot, visible text, up to 50 visible controls, and 7 error-phrase checks",
      "Safety confirmation gate (jarvis_x/safety.py) requiring exact YES input for 14 sensitive click terms",
      "Structured outputs: Markdown & JSON test reports, extracted text files, timestamped screenshots, and JSONL logs",
    ],
    implementation: [
      "jarvis_x/commands.py parses explicit commands (open, test, click, fill, screenshot, extract text, youtube play) without auto-submitting forms or pressing Enter after fills.",
      "jarvis_x/safety.py normalizes target labels and checks word boundaries against DANGEROUS_TERMS (pay, purchase, delete, login, submit, checkout, etc.).",
      "jarvis_x/tester.py evaluates DOM visibility via Playwright page.evaluate() and writes paired .json and .md reports.",
    ],
    challenges: [
      "Preventing Playwright from touching the user's real browser cookies or accidentally firing destructive UI actions; solved with an isolated profile directory and mandatory YES gate.",
      "YouTube playback workflows hit popups and player glitches; added bounded single-refresh error recovery and ad-skip handling without infinite retry loops.",
    ],
    designDecisions: [
      "Deliberately omitted AI/LLM planning in v1/v2 so every browser action remains deterministic, inspectable, and safe.",
      "Made visible browser mode the default ($env:JARVIS_X_HEADLESS='true' optional) so humans can observe and handle logins manually.",
    ],
    testing: [
      "Built-in WebsiteTester diagnostics produce repeatable JSON/Markdown validation reports across configured test_targets.json.",
      "Source code verified on GitHub (28 files, Python); requires local desktop Python + Playwright Chromium runtime (no web deployment).",
    ],
    limitations: [
      "Local CLI desktop tool—cannot run as a public web demo.",
      "No pytest suite committed in repository yet; tested via WebsiteTester runs.",
    ],
    future: [
      "Add pytest unit tests for safety term normalization and command regex parsing.",
      "Add link-integrity crawling and structured accessibility checks.",
    ],
    metrics: [
      { label: "Safety Terms", value: "14 gated terms (exact YES required)" },
      { label: "Error Signals", value: "7 checks + up to 50 visible controls" },
      { label: "Runtime", value: "Local Python + Playwright (no web URL)" },
    ],
    isCoreProject: true,
  },
  {
    slug: "eagle-box-cricket",
    number: "06",
    name: "Eagle Box Cricket",
    oneLiner: "A fixture and points-table manager built during a one-month internship.",
    tech: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "Framer Motion"],
    year: 2026,
    status: "restricted",
    statusLabel: "Restricted · Source Code Available",
    capability: "Tournament manager computing ball-accurate cricket overs & Net Run Rate with role-guarded admin scoring",
    liveUrl: "https://eagle-box-cricket-iota.vercel.app/",
    liveUrlLabel: "Deployment Reference (Currently Offline)",
    githubUrl: "https://github.com/MPoornaChandu/eagle-box-cricket",
    overview: "A full-stack cricket tournament operations dashboard built during a remote one-month internship to manage teams, fixtures, match scoring, Net Run Rate standings, public scoreboards, CSV/print reports, and AI-assisted tournament insights.",
    problem: "Box cricket tournament organizers needed a unified workflow to schedule matches, validate cricket overs notation (where 18.4 means 18 overs and 4 balls), compute Net Run Rate accurately, and share live standings without exposing admin scoring controls.",
    solution: "Contributed to a Next.js App Router tournament platform backed by Supabase PostgreSQL/Realtime (with browser LocalStorage fallback), separating Supabase Auth-protected /admin/* management routes from public viewer scoreboard routes.",
    built: [
      "Built team management, fixture scheduling, and match-result entry with cricket overs validation.",
      "Calculated tournament points and Net Run Rate for the sortable standings table.",
      "Added a public scoreboard with Supabase Realtime updates and polling as a backup.",
      "Built reports with CSV and print-friendly exports for tournament operations.",
    ],
    features: [
      "Team lifecycle management (active, inactive, archived), fixture scheduling, and workflow progress tracking",
      "Ball-accurate overs validation (^\\d+(\\.[0-5])?$) and NRR calculation engine (lib/points.ts)",
      "Protected /admin/* operations console via AuthGuard and Supabase admins table checks",
      "Public /live-score and /scoreboard views using Supabase Realtime + 5s polling backup",
      "CSV and print-friendly tournament exports plus Gemini/rule-based automated insights",
    ],
    implementation: [
      "lib/points.ts converts overs text into exact balls (parseOversToBalls) before calculating run rates and sorting standings by points, NRR, wins, and team name.",
      "Dual storage service (lib/storage/) selects Supabase PostgreSQL when environment variables exist and degrades gracefully to LocalStorage demo mode.",
      "Server routes (/api/insights, /api/assistant-chat) call Gemini with rule-based fallbacks when GEMINI_API_KEY is absent.",
    ],
    challenges: [
      "Naive decimal math treats 18.4 overs as 18.40 instead of 18 + 4/6 overs, corrupting Net Run Rate; solved by converting all innings overs into integer balls first.",
      "Ensuring live score updates stayed resilient if WebSocket Realtime dropped; paired Supabase Realtime subscriptions with a 5-second polling fallback.",
    ],
    designDecisions: [
      "Isolated organizer scoring behind /admin/* Supabase Auth while keeping /scoreboard and /live-score read-only.",
      "Built dual Supabase + LocalStorage adapters so local development and review work without external database credentials.",
    ],
    testing: [
      "TypeScript check (tsc --noEmit) and Next.js production build configured in package.json.",
      "Deployment note: original Vercel link (eagle-box-cricket-iota.vercel.app) returned net::ERR_NAME_NOT_RESOLVED during the 2026-12-08 audit, and admin flows are auth-gated; full source code and schema remain inspectable on GitHub.",
    ],
    limitations: [
      "Public deployment URL (eagle-box-cricket-iota.vercel.app) currently fails DNS resolution.",
      "No automated unit test runner committed for lib/points.ts yet (manual test-cases page present).",
    ],
    future: [
      "Restore public read-only deployment or seed demo instance for live scoreboard preview.",
      "Add Vitest unit tests covering overs edge cases, ties, and no-result NRR calculations.",
    ],
    metrics: [
      { label: "Overs Math", value: "Exact ball conversion (0–5 balls)" },
      { label: "Sync Strategy", value: "Supabase Realtime + 5s polling" },
      { label: "Access Control", value: "Auth-gated /admin/* · public source" },
    ],
    isCoreProject: true,
  },
];

export const jarvisCaseStudy: Project = {
  slug: "jarvis-portfolio-assistant",
  number: "AI",
  name: "JARVIS — Interactive AI Portfolio Assistant",
  oneLiner: "Blender 3D Iron Man launcher, VP9/WebP sprite fallback, and Gemini streaming AI twin with voice mode.",
  tech: ["Next.js 15", "Gemini API", "Blender 3D", "GSAP", "Web Speech API", "Canvas 2D"],
  year: 2026,
  status: "portfolio",
  statusLabel: "Live Portfolio Feature",
  capability: "4-stage Blender launcher animation + grounded Gemini AI chat with text and voice modes",
  liveUrl: "/#twin",
  liveUrlLabel: "Open Live Portfolio",
  githubUrl: "https://github.com/MPoornaChandu/portfolio",
  overview: "Built directly into this portfolio, JARVIS pairs a 4-stage Blender-generated Iron Man helmet animation system (assembly, takeoff, landing, retraction) with a server-grounded Gemini AI Twin supporting text chat and browser voice mode.",
  problem: "Standard portfolio chatbots sit behind static floating bubbles and often hallucinate unverified resume details, while heavy 3D assets can slow initial page load or break on browsers without transparent WebM video support.",
  solution: "Engineered a lazy-preloaded cinematic controller (useTwinCinematic) that probes VP9 alpha decoding before choosing WebM video or WebP sprite-atlas Canvas playback, paired with a grounded /api/twin route and Web Speech voice state machine.",
  built: [
    "Integrated 4 Blender-rendered 3D sequences (assembly 0.6s, takeoff 1.5s, landing 1.2s, retraction 0.5s) driven frame-by-frame via manifest.json coordinates.",
    "Implemented runtime alpha probing (decodedAlpha) with automatic WebP sprite-atlas Canvas fallback and mobile/desktop clip variants.",
    "Built /api/twin with per-IP rate limiting (10 req/min), 500-char caps, server Asia/Kolkata timestamp injection, and strict data/profile.ts fact grounding.",
    "Built Web Speech voice mode (useTwinVoice) with automatic mic shutoff during TTS playback, AudioContext mic metering, and localStorage mute persistence.",
  ],
  features: [
    "Interactive Iron Man helmet launcher with pointer-tilt CSS variables and breathing visor eyes",
    "8-state cinematic choreography: IDLE -> ACTIVATING -> ASSEMBLING -> TAKING_OFF -> OPEN -> RETURNING -> LANDING -> RETRACTING",
    "Per-frame helmet & 4-nozzle spark emitter tracking synchronized via requestVideoFrameCallback / rAF",
    "Automatic VP9 alpha transparency check with fallback to 4 WebP sprite-sheet atlases",
    "Instant reduced-motion fallback skipping cinematics and opening the HUD panel cleanly",
    "Streaming NDJSON Gemini chat (79-word cap) + voice mode with strike-through mic/mute toggles",
  ],
  implementation: [
    "components/twin/twin-media.ts probes pixel alpha at frame 0 (decodedAlpha) and switches seamlessly to 2D Canvas sprite-sheet blitting when transparent WebM decoding fails.",
    "components/twin/twin-choreography.ts aligns the helmet crop from the launcher button bounds to standing suit placement and trajectory curves.",
    "components/twin/twin-particles.ts pools up to 110 desktop / 56 mobile additive Canvas sparks along nozzle coordinates and landing ground bursts.",
    "app/api/twin/route.ts injects live Asia/Kolkata IST timestamps per request and keeps GEMINI_API_KEY strictly server-side.",
  ],
  challenges: [
    "Safari and certain headless/mobile browsers lack reliable VP9 alpha compositing; solved by sampling corner and helmet alpha pixels on loadeddata and seamlessly switching to WebP sprite atlases.",
    "Voice mode could capture the twin's own spoken reply if the microphone remained hot; engineered micWanted intent tracking so SpeechRecognition aborts during TTS and resumes only if the user had the mic on.",
    "Eagerly preloading multi-megabyte WebMs hurts mobile load speed; deferred manifest and clip warming until pointer hover, focus, or click.",
  ],
  designDecisions: [
    "Used pre-rendered Blender WebM + WebP sprite atlases instead of shipping a live rigged Iron Man GLTF model in the launcher, keeping initial JS small while preserving crisp armor detail.",
    "Scoped AI Twin facts strictly to data/profile.ts for personal history while permitting short general tech/date replies.",
    "Transparency note: Blender 3D animation sequences and portfolio components were built using AI-assisted workflows alongside manual choreography, fallback engineering, and browser testing.",
  ],
  testing: [
    "Verified VP9 playback, WebP Canvas fallback, reduced-motion immediate open/close, Esc/visibility interruption, and voice mic auto-off/restore in headless Chromium tests.",
    "Verified /api/twin IST date grounding, RAG general Q&A, unknown-fact fallback, and off-topic refusal against Next.js production server.",
  ],
  limitations: [
    "Voice mode relies on browser Web Speech API (SpeechRecognition + speechSynthesis), supported primarily in Chromium/Edge desktop and mobile browsers; unsupported browsers receive a fallback link to text chat.",
    "Chat conversation turns persist in React state during the active page session rather than across full page reloads, while voice mute preference persists in localStorage.",
    "In-memory rate limiting resets across serverless instance restarts.",
  ],
  future: [
    "Optional sessionStorage turn persistence across reloads if visitors navigate to case studies and return.",
    "AudioWorklet/server-TTS option for browsers without SpeechRecognition.",
  ],
  metrics: [
    { label: "4 Clips (Desktop)", value: "1.86 MB total WebM · 60 fps" },
    { label: "4 Clips (Mobile)", value: "1.23 MB total WebM · 60 fps" },
    { label: "API Guardrails", value: "10 req/min/IP · ≤500 chars · ≤79 words" },
  ],
  isCoreProject: false,
};

export const allCaseStudies: readonly Project[] = [...projects, jarvisCaseStudy];

export function projectPreview(slug: string) {
  return `/projects/${slug}.webp`;
}
