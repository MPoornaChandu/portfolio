export type ArchitectureNode = {
  id: string;
  label: string;
  layer: string;
  summary: string;
  details: string;
  files?: readonly string[];
};

export type ArchitectureEdge = {
  from: string;
  to: string;
  label?: string;
};

export type ArchitectureDiagramData = {
  id: string;
  title: string;
  subtitle: string;
  nodes: readonly ArchitectureNode[];
  edges: readonly ArchitectureEdge[];
};

export const projectDiagrams: Record<string, readonly ArchitectureDiagramData[]> = {
  "multi-agent-research-assistant": [
    {
      id: "langgraph-research-flow",
      title: "LangGraph Multi-Agent Orchestration",
      subtitle: "Derived from agents/graph.ts, agents/supervisor.ts, agents/researcher.ts, agents/synthesizer.ts, and app/api/research/route.ts",
      nodes: [
        {
          id: "ui-input",
          label: "Topic Input & SSE UI",
          layer: "Client",
          summary: "Validates topic length (10–300 chars) and renders live agent timeline.",
          details: "Submits POST /api/research and reads text/event-stream events (research_started, agent_started, subquestions_ready, sources_ready, report_ready) via AgentTimeline and ReportViewer.",
          files: ["app/research/page.tsx", "components/TopicInput.tsx", "components/AgentTimeline.tsx"],
        },
        {
          id: "api-cache",
          label: "API Route & Cache",
          layer: "Next.js Server",
          summary: "Topic validation, env checks, and in-memory research dossier cache.",
          details: "Validates inputs with validateTopic(), verifies server-side GEMINI/GOOGLE and TAVILY keys, returns recent cached dossiers immediately on hit, or invokes runResearchGraph() with SSE streaming.",
          files: ["app/api/research/route.ts", "lib/validation.ts", "lib/cache.ts"],
        },
        {
          id: "supervisor",
          label: "Supervisor Agent",
          layer: "LangGraph Node",
          summary: "Splits the research topic into 3 focused sub-questions.",
          details: "Uses Gemini (or deterministic fast-mode questions) and multi-strategy JSON/list parsing (parseSupervisorQuestions) to guarantee exactly 3 distinct sub-questions.",
          files: ["agents/supervisor.ts", "agents/graph.ts"],
        },
        {
          id: "researchers",
          label: "3× Parallel Researchers",
          layer: "LangGraph Fan-Out",
          summary: "Runs 3 researcher tasks concurrently via Promise.all and Tavily.",
          details: "Each researcher queries tavilySearch(subQuestion), summarizes evidence with bracketed citations [n] via Gemini, and catches per-agent errors without failing sibling researchers.",
          files: ["agents/researcher.ts", "tools/tavilySearch.ts"],
        },
        {
          id: "source-router",
          label: "Source Dedupe & Router",
          layer: "State Check",
          summary: "Deduplicates URLs, renumbers citations from [1], and checks success.",
          details: "dedupeAndRenumberSources() normalizes URLs across researchers. Conditional edge routeAfterResearch routes to synthesizer if at least one researcher succeeded, else failedNode.",
          files: ["lib/sources.ts", "agents/graph.ts"],
        },
        {
          id: "synthesizer",
          label: "Synthesis Agent",
          layer: "LangGraph Node",
          summary: "Compiles findings into a <900-word cited Markdown dossier.",
          details: "Generates Executive Summary, 3 Key Findings, Conclusion, and numbered Sources constrained strictly to verified researcher outputs and canonical URLs.",
          files: ["agents/synthesizer.ts", "components/ReportViewer.tsx"],
        },
      ],
      edges: [
        { from: "ui-input", to: "api-cache", label: "POST / SSE" },
        { from: "api-cache", to: "supervisor", label: "Topic" },
        { from: "supervisor", to: "researchers", label: "3 sub-questions" },
        { from: "researchers", to: "source-router", label: "Tavily findings" },
        { from: "source-router", to: "synthesizer", label: "If ≥1 succeeded" },
        { from: "synthesizer", to: "ui-input", label: "Cited report" },
      ],
    },
  ],
  "documind-rag": [
    {
      id: "documind-pipeline",
      title: "OCR Indexing & pgvector RAG Pipeline",
      subtitle: "Derived from app/api/upload/route.ts, app/api/chat/route.ts, lib/chunker.ts, lib/gemini.ts, and supabase/schema.sql",
      nodes: [
        {
          id: "pdf-upload",
          label: "PDF Upload & Validation",
          layer: "Ingestion API",
          summary: "Validates PDF type, non-empty body, and 10 MB upload cap.",
          details: "Checks file extension/MIME type, enforces MAX_FILE_SIZE (10 MB), converts buffer to base64, and guards stages with explicit timeouts (withTimeout).",
          files: ["app/api/upload/route.ts", "lib/timeout.ts"],
        },
        {
          id: "gemini-ocr",
          label: "Gemini OCR & Quality Gate",
          layer: "Extraction",
          summary: "Extracts text via gemini-2.5-flash and checks readability score.",
          details: "Sends inline PDF data to Gemini with retry handling on 429/503, strips invalid characters via sanitizeTextForDatabase(), and verifies readable score (> 0.55) and word count (≥ 10).",
          files: ["lib/gemini.ts", "lib/textSanitizer.ts", "lib/textQuality.ts"],
        },
        {
          id: "chunker",
          label: "Sentence-Aware Chunker",
          layer: "Chunking",
          summary: "Splits normalized text into ~800-char chunks with 150-char overlap.",
          details: "Finds sentence boundaries (. ? ! \\n) before target length, filters chunks under 20 chars, and caps demo indexing at DEMO_CHUNK_LIMIT = 5 chunks.",
          files: ["lib/chunker.ts"],
        },
        {
          id: "embed-store",
          label: "Embeddings & pgvector",
          layer: "Vector Index",
          summary: "Generates 768-dim gemini-embedding-2 vectors in Supabase.",
          details: "Stores documents and document_chunks in PostgreSQL with an ivfflat cosine index (vector(768), lists = 100) and rolls back document rows if chunk insertion fails.",
          files: ["lib/gemini.ts", "lib/supabase.ts", "supabase/schema.sql"],
        },
        {
          id: "retrieval",
          label: "Query Match RPC",
          layer: "Retrieval",
          summary: "Matches question embedding via match_document_chunks RPC.",
          details: "Embeds user query (1–1000 chars) and retrieves up to 6 chunks above similarity threshold 0.2 ordered by cosine distance (<=>).",
          files: ["app/api/chat/route.ts", "supabase/schema.sql"],
        },
        {
          id: "grounded-answer",
          label: "Grounded Answer & Sources",
          layer: "Generation",
          summary: "Prompts Gemini to answer strictly from retrieved passages.",
          details: "Uses temperature 0, detects summary/list intent, refuses missing facts, and returns both the structured answer and chunk similarity scores.",
          files: ["app/api/chat/route.ts", "components/SourceCitations.tsx"],
        },
      ],
      edges: [
        { from: "pdf-upload", to: "gemini-ocr", label: "≤10MB PDF" },
        { from: "gemini-ocr", to: "chunker", label: "Sanitized text" },
        { from: "chunker", to: "embed-store", label: "768-d vectors" },
        { from: "embed-store", to: "retrieval", label: "Cosine RPC" },
        { from: "retrieval", to: "grounded-answer", label: "Top-6 chunks" },
      ],
    },
  ],
  "jarvis-x": [
    {
      id: "jarvisx-architecture",
      title: "CLI Automation & Safety Gate Architecture",
      subtitle: "Derived from main.py, jarvis_x/commands.py, jarvis_x/safety.py, jarvis_x/browser.py, and jarvis_x/tester.py",
      nodes: [
        {
          id: "cli-loop",
          label: "Terminal Command Loop",
          layer: "Interface",
          summary: "Interactive REPL parsing open, test, click, fill, screenshot, and YouTube commands.",
          details: "CommandInterface dispatches regex-parsed commands (CLICK_RE, FILL_RE, YOUTUBE_PLAY_RE) and formats safe usage examples without auto-submitting forms.",
          files: ["main.py", "jarvis_x/commands.py"],
        },
        {
          id: "safety-gate",
          label: "Safety Confirmation Gate",
          layer: "Guardrail",
          summary: "Blocks 14 sensitive click terms unless the user types exact YES.",
          details: "Normalizes target text and scans for DANGEROUS_TERMS (submit, send, pay, purchase, buy, order, delete, remove, confirm, apply, login, sign in, sign up, checkout) before permitting clicks.",
          files: ["jarvis_x/safety.py"],
        },
        {
          id: "browser-ctrl",
          label: "Playwright Controller",
          layer: "Browser Engine",
          summary: "Controls visible Chromium using an isolated persistent profile.",
          details: "Launches Chrome/Chromium into browser_profile/jarvis_x_chromium (separate from the user's real Chrome profile) to preserve session cookies safely.",
          files: ["jarvis_x/browser.py", "config/settings.json"],
        },
        {
          id: "website-tester",
          label: "Website Tester",
          layer: "Inspection",
          summary: "Checks HTTP status, title, visible text, up to 50 controls, and 7 error phrases.",
          details: "Scans rendered text for 404, 500, application error, not found, and server error signals, captures screenshots, and records visible interactive elements.",
          files: ["jarvis_x/tester.py"],
        },
        {
          id: "outputs",
          label: "Reports & JSONL Logs",
          layer: "Persistence",
          summary: "Writes Markdown + JSON test reports and append-only action logs.",
          details: "ActionLogger logs every command, blocked click, error, and test result to outputs/logs/jarvis_x_actions.jsonl alongside timestamped screenshots.",
          files: ["jarvis_x/logger.py", "jarvis_x/utils.py"],
        },
      ],
      edges: [
        { from: "cli-loop", to: "safety-gate", label: "Check click target" },
        { from: "safety-gate", to: "browser-ctrl", label: "Safe / YES" },
        { from: "cli-loop", to: "website-tester", label: "test <url>" },
        { from: "browser-ctrl", to: "website-tester", label: "DOM & status" },
        { from: "website-tester", to: "outputs", label: "MD + JSON + JSONL" },
      ],
    },
  ],
  "trademind-ai": [
    {
      id: "trademind-architecture",
      title: "FastAPI Quant Engine & Multi-Provider AI Router",
      subtitle: "Derived from backend/app/main.py, services/indicators.py, services/ranking_engine.py, ai/router.py, and frontend/extension clients",
      nodes: [
        {
          id: "clients",
          label: "Next.js UI & Extension",
          layer: "Clients",
          summary: "Next.js dashboard (watchlist + 2–4 symbol comparison) and Chrome sidepanel extension.",
          details: "Stores local watchlists in browser localStorage and fetches market, indicator, ranking, risk, and educational AI endpoints over CORS-restricted HTTP.",
          files: ["frontend/app/page.tsx", "frontend/components/ComparisonPanel.tsx", "extension/src/sidepanel.ts"],
        },
        {
          id: "fastapi",
          label: "FastAPI API Layer",
          layer: "Backend Server",
          summary: "Exposes /health, /api/market, /api/indicators, /api/analysis, /api/risk, and /api/ranking.",
          details: "Validates stock symbols, enforces educational-only disclaimers, and routes CORS from localhost and deployed Vercel origins.",
          files: ["backend/app/main.py", "backend/app/api/ranking.py", "backend/app/models.py"],
        },
        {
          id: "market-ind",
          label: "Market Data & Indicators",
          layer: "Quant Services",
          summary: "Fetches Yahoo Finance OHLCV via yfinance and computes SMA, EMA, RSI, MACD.",
          details: "Computes SMA-20/50, EMA-20, 14-period RSI, MACD (12/26/9), daily volatility, ATR, and max drawdown via pandas/NumPy.",
          files: ["backend/app/services/market_data.py", "backend/app/services/indicators.py"],
        },
        {
          id: "ranking",
          label: "7-Factor Setup Ranking",
          layer: "Scoring Engine",
          summary: "Calculates a 0–100 educational setup score across 7 weighted technical/risk dimensions.",
          details: "Combines trend (25%), momentum (20%), RSI (15%), MACD (15%), volatility (10%), drawdown (10%), and risk level (5%) with confidence and warning lists.",
          files: ["backend/app/services/ranking_engine.py", "backend/app/agents/risk_agent.py"],
        },
        {
          id: "ai-router",
          label: "AI Provider Router & Guard",
          layer: "Multi-Brain AI",
          summary: "Routes analysis across rule_based, Gemini, or local Ollama with safety checks.",
          details: "Executes fallback chain (requested provider -> quick Ollama -> deterministic rule_based) and validates output against is_safe_result() to prevent investment advice.",
          files: ["backend/app/ai/router.py", "backend/app/ai/safety.py", "backend/app/ai/providers/rule_based.py"],
        },
      ],
      edges: [
        { from: "clients", to: "fastapi", label: "REST JSON" },
        { from: "fastapi", to: "market-ind", label: "Symbol" },
        { from: "market-ind", to: "ranking", label: "Indicators" },
        { from: "ranking", to: "ai-router", label: "Context + safety" },
        { from: "ai-router", to: "clients", label: "Educational JSON" },
      ],
    },
  ],
  "toolmind-ai": [
    {
      id: "toolmind-architecture",
      title: "Function-Calling Agent & Fallback Tool Router",
      subtitle: "Derived from app/api/agent/route.ts, lib/gemini.ts, lib/mockAgent.ts, and tools/*.ts",
      nodes: [
        {
          id: "agent-ui",
          label: "Agent Demo UI",
          layer: "Frontend",
          summary: "Prompt input, sample queries, live step timeline, and tool result cards.",
          details: "Sends prompt (1–2,000 chars) to POST /api/agent and displays mode badges (Gemini vs mock, Tavily vs mock) alongside duration metrics.",
          files: ["components/AgentDemo.tsx", "components/AgentTimeline.tsx"],
        },
        {
          id: "agent-route",
          label: "Agent API Router",
          layer: "Next.js Route",
          summary: "Selects Gemini function calling when configured, else local rule-based fallback.",
          details: "Validates inputs and catches failures safely so the UI receives structured JSON fallback steps instead of unhandled 500s.",
          files: ["app/api/agent/route.ts", "lib/gemini.ts", "lib/mockAgent.ts"],
        },
        {
          id: "tools",
          label: "Server Tool Executors",
          layer: "Tools",
          summary: "Executes safe mathjs calculator, Open-Meteo weather, and Tavily web search.",
          details: "Calculator enforces regex SAFE_EXPRESSION_PATTERN before mathjs evaluate(); Weather falls back to 11 Indian city coordinates on timeout; Web Search falls back when TAVILY_API_KEY is absent.",
          files: ["tools/calculator.ts", "tools/weather.ts", "tools/webSearch.ts"],
        },
        {
          id: "trace-output",
          label: "Trace & Final Synthesis",
          layer: "Response",
          summary: "Returns final answer, toolsUsed list, and per-step timing cards.",
          details: "Packages tool outputs back into Gemini for final response synthesis (or deterministic summary in mock mode) with start/end durations.",
          files: ["lib/types.ts", "components/ToolCard.tsx"],
        },
      ],
      edges: [
        { from: "agent-ui", to: "agent-route", label: "POST /api/agent" },
        { from: "agent-route", to: "tools", label: "Tool selection" },
        { from: "tools", to: "trace-output", label: "Tool results" },
        { from: "trace-output", to: "agent-ui", label: "Timeline + answer" },
      ],
    },
  ],
  "eagle-box-cricket": [
    {
      id: "eagle-architecture",
      title: "Tournament Operations & Dual-Storage Architecture",
      subtitle: "Derived from docs/ARCHITECTURE.md, lib/points.ts, app/admin/*, and app/api/insights/route.ts",
      nodes: [
        {
          id: "role-ui",
          label: "Admin & Public Views",
          layer: "App Router",
          summary: "Auth-guarded /admin/* operations console and public /live-score scoreboard.",
          details: "Separates organizer scoring/fixture management (/admin/login, AuthGuard) from public tournament standings and live scoreboards.",
          files: ["components/AuthGuard.tsx", "app/admin/live-score/page.tsx", "app/live-score/page.tsx"],
        },
        {
          id: "storage-layer",
          label: "Dual Storage Adapter",
          layer: "Data Layer",
          summary: "Routes reads/writes to Supabase PostgreSQL or browser LocalStorage fallback.",
          details: "Selects Supabase when public environment keys are configured, with Realtime subscriptions plus 5-second polling backup and LocalStorage fallback.",
          files: ["lib/storage/index.ts", "lib/storage/supabaseStore.ts", "lib/storage/localStore.ts"],
        },
        {
          id: "points-engine",
          label: "Ball-Accurate Points Engine",
          layer: "Domain Logic",
          summary: "Validates 0–5 ball overs notation and computes standings + NRR.",
          details: "Converts cricket overs like 18.4 into exact balls (112) before computing run rates and Net Run Rate, sorting by points, NRR, wins, and name.",
          files: ["lib/points.ts"],
        },
        {
          id: "exports-ai",
          label: "Exports & AI Insights",
          layer: "Operations",
          summary: "Generates CSV/print tournament exports and Gemini/rule-based summaries.",
          details: "Server routes (/api/insights, /api/assistant-chat) call Gemini with tournament snapshots and fall back to local rule-based insights when unavailable.",
          files: ["app/api/insights/route.ts", "app/api/assistant-chat/route.ts"],
        },
      ],
      edges: [
        { from: "role-ui", to: "storage-layer", label: "Role-checked CRUD" },
        { from: "storage-layer", to: "points-engine", label: "Match results" },
        { from: "points-engine", to: "exports-ai", label: "Standings & NRR" },
        { from: "exports-ai", to: "role-ui", label: "Scoreboard + CSV" },
      ],
    },
  ],
  "jarvis-portfolio-assistant": [
    {
      id: "jarvis-system-arch",
      title: "JARVIS AI Twin System Architecture",
      subtitle: "Derived from components/twin/twin-chat.tsx, components/skills/use-twin-voice.ts, app/api/twin/route.ts, and data/profile.ts",
      nodes: [
        {
          id: "triggers",
          label: "Helmet Launcher & Voice Core",
          layer: "Entry Points",
          summary: "Floating 3D helmet CTA, hero button, and Skills Web Speech voice mode.",
          details: "Dispatches portfolio:open-ai-twin event or starts browser SpeechRecognition with a Web Audio mic meter, turning the mic off automatically during TTS playback.",
          files: ["components/twin/twin-chat.tsx", "components/skills/use-twin-voice.ts", "components/twin/open-twin.ts"],
        },
        {
          id: "api-guard",
          label: "/api/twin Guardrails",
          layer: "Server API",
          summary: "Enforces 10 req/min per-IP rate limit, 8 KB body cap, and 500-char limit.",
          details: "Reads forwarded IP headers, sweeps expired window buckets, validates JSON payload and length, and protects GEMINI_API_KEY strictly on the server.",
          files: ["app/api/twin/route.ts", "components/twin/request-twin.ts"],
        },
        {
          id: "prompt-builder",
          label: "Grounded IST Prompt Builder",
          layer: "Context Engine",
          summary: "Injects Asia/Kolkata timestamp + data/profile.ts facts per request.",
          details: "Grounds Poorna-specific answers strictly in profile.ts (falling back to email when unknown) while allowing short general/tech answers and <80-word caps.",
          files: ["app/api/twin/route.ts", "data/profile.ts"],
        },
        {
          id: "gemini-stream",
          label: "Gemini NDJSON Stream",
          layer: "Model & Output",
          summary: "Streams text chunks via @google/genai capped at 79 words.",
          details: "Emits newline-delimited JSON chunks rendered live in TwinChat (with session turn state) or spoken via SpeechSynthesisUtterance with mute persistence in localStorage.",
          files: ["app/api/twin/route.ts", "components/twin/twin-chat.tsx", "components/skills/use-twin-voice.ts"],
        },
      ],
      edges: [
        { from: "triggers", to: "api-guard", label: "POST /api/twin" },
        { from: "api-guard", to: "prompt-builder", label: "Validated query" },
        { from: "prompt-builder", to: "gemini-stream", label: "System instruction" },
        { from: "gemini-stream", to: "triggers", label: "NDJSON stream / TTS" },
      ],
    },
    {
      id: "jarvis-state-machine",
      title: "JARVIS Cinematic Animation State Machine",
      subtitle: "Derived from components/twin/use-twin-cinematic.ts, components/twin/twin-media.ts, and components/twin/twin-choreography.ts",
      nodes: [
        {
          id: "idle",
          label: "IDLE",
          layer: "Resting State",
          summary: "Helmet launcher sits bottom-right with pointer tilt & breathing visor.",
          details: "Preloads metadata/clips lazily on pointer enter or focus; skips full cinematic sequence if prefers-reduced-motion or document.hidden is true.",
          files: ["components/twin/twin-chat.tsx", "components/twin/use-twin-cinematic.ts"],
        },
        {
          id: "activating",
          label: "ACTIVATING -> ASSEMBLING",
          layer: "Open Sequence",
          summary: "Detects VP9 alpha vs WebP sprite atlas and runs 0.6s assembly clip.",
          details: "Probes corner/helmet alpha via decodedAlpha(); bursts Canvas sparks; scales/anchors suit frames seamlessly to the helmet button rect.",
          files: ["components/twin/twin-media.ts", "components/twin/twin-particles.ts"],
        },
        {
          id: "takeoff",
          label: "TAKING_OFF -> OPEN",
          layer: "Flight & Dialog",
          summary: "1.5s takeoff with nozzle sparks, then reveals HUD panel with volt edge trace.",
          details: "Tracks 4 nozzle emitter coordinates per frame from manifest.json; opens modal-free <dialog> panel and prewarms return clips while open.",
          files: ["components/twin/twin-choreography.ts", "public/twin/cinematic/manifest.json"],
        },
        {
          id: "returning",
          label: "RETURNING -> LANDING -> RETRACTING",
          layer: "Close Sequence",
          summary: "Dismisses chat panel, plays 1.2s landing + impact burst, and retracts armor (0.5s).",
          details: "Plays landing clip with ground impact spark burst at contactTime (34/60s), transitions to retraction back into the helmet button, and restores IDLE focus.",
          files: ["components/twin/use-twin-cinematic.ts", "components/twin/twin-choreography.ts"],
        },
      ],
      edges: [
        { from: "idle", to: "activating", label: "Click / Hero CTA" },
        { from: "activating", to: "takeoff", label: "0.6s clip ends" },
        { from: "takeoff", to: "returning", label: "Close / Esc" },
        { from: "returning", to: "idle", label: "0.5s retract ends" },
      ],
    },
  ],
};
