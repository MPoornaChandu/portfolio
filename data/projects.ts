export type Project = {
  slug: string;
  number: string;
  name: string;
  oneLiner: string;
  tech: readonly string[];
  year: number;
  liveUrl: string | null;
  githubUrl: string;
  problem: string;
  built: readonly string[];
};

export const projects: readonly Project[] = [
  {
    slug: "multi-agent-research-assistant",
    number: "01",
    name: "Multi-Agent Research Assistant",
    oneLiner: "AI agents plan, search the web in parallel, and write a cited report.",
    tech: ["LangGraph", "Gemini", "Tavily", "Next.js"],
    year: 2026,
    liveUrl: "https://multi-agent-research-assistant-delta.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/multi-agent-research-assistant",
    problem: "Researching a broad topic means deciding which questions matter, collecting sources, and keeping track of the evidence behind each finding. The assistant brings those steps into one research workspace.",
    built: [
      "Built a LangGraph supervisor that breaks a topic into focused research questions.",
      "Ran researcher agents in parallel to gather relevant sources through Tavily.",
      "Used a synthesis agent to turn the findings into a structured Markdown report with citations.",
      "Streamed progress to an agent timeline so users can follow the research as it happens.",
    ],
  },
  {
    slug: "trademind-ai",
    number: "02",
    name: "TradeMind AI",
    oneLiner: "Stock analysis dashboard with technical indicators and multiple analysis providers.",
    tech: ["FastAPI", "Python", "Next.js"],
    year: 2026,
    liveUrl: "https://trademind-ai-delta.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/trademind-ai",
    problem: "Comparing Indian stocks is easier when price data, technical indicators, and educational risk context sit side by side. TradeMind brings them together in a searchable dashboard.",
    built: [
      "Built FastAPI endpoints for market data, technical indicators, educational analysis, and risk summaries.",
      "Computed indicators including SMA, EMA, RSI, and MACD from Yahoo Finance market data.",
      "Added rule-based analysis with optional Gemini and Ollama providers.",
      "Built a browser-persisted watchlist and a view for comparing two to four symbols.",
    ],
  },
  {
    slug: "documind-rag",
    number: "03",
    name: "DocuMind RAG",
    oneLiner: "Chat with your PDFs and inspect the sources behind each answer.",
    tech: ["Gemini", "Supabase pgvector"],
    year: 2026,
    liveUrl: "https://documind-rag-mauve.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/documind-rag",
    problem: "Finding one answer in a long PDF can take several searches, especially when the text needs OCR. DocuMind makes document Q&A searchable and gives readers the source passages to check.",
    built: [
      "Validated PDF uploads and used Gemini OCR to extract readable text.",
      "Cleaned and chunked the extracted text, then stored Gemini embeddings in Supabase pgvector.",
      "Matched questions to relevant passages and used that context to generate structured answers.",
      "Displayed retrieved passages and their match scores alongside the chat response.",
    ],
  },
  {
    slug: "toolmind-ai",
    number: "04",
    name: "ToolMind AI",
    oneLiner: "An agent that picks and runs tools with a visible execution timeline.",
    tech: ["Gemini function calling"],
    year: 2026,
    liveUrl: "https://toolmind-ai-omega.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/Toolmind-ai",
    problem: "When an assistant handles a multi-step request, users need to see which tools ran and what those tools returned. ToolMind exposes those steps alongside the final answer.",
    built: [
      "Built a server-side agent route that can select and run calculator, weather, and web search tools.",
      "Integrated Gemini function calling with a local rule-based path for demos.",
      "Connected mathjs, Open-Meteo, and Tavily to the available tool workflows.",
      "Designed a demo interface with a tool-use timeline, result cards, and the final response.",
    ],
  },
  {
    slug: "jarvis-x",
    number: "05",
    name: "Jarvis-X",
    oneLiner: "A Python and Playwright browser automation and website testing agent.",
    tech: ["Python", "Playwright"],
    year: 2026,
    liveUrl: null,
    githubUrl: "https://github.com/MPoornaChandu/jarvis-x",
    problem: "Repeating everyday browser checks by hand takes time and leaves inconsistent records. Jarvis-X puts navigation, screenshots, and website checks behind a terminal interface.",
    built: [
      "Built a Python terminal session that controls a visible Playwright browser with a dedicated local Chromium profile.",
      "Added commands to navigate, extract visible text, and save timestamped screenshots.",
      "Built a website check that records page details and visible controls, then saves Markdown and JSON reports.",
      "Recorded browser actions in a JSONL log and added confirmation for sensitive clicks.",
    ],
  },
  {
    slug: "eagle-box-cricket",
    number: "06",
    name: "Eagle Box Cricket",
    oneLiner: "A fixture and points-table manager built as an internship project.",
    tech: ["Next.js"],
    year: 2026,
    liveUrl: "https://eagle-box-cricket-iota.vercel.app/",
    githubUrl: "https://github.com/MPoornaChandu/eagle-box-cricket",
    problem: "A cricket tournament needs one place to schedule fixtures, record results, and keep standings current for organizers and viewers.",
    built: [
      "Built team management, fixture scheduling, and match-result entry with cricket overs validation.",
      "Calculated tournament points and Net Run Rate for the sortable standings table.",
      "Added a public scoreboard with Supabase Realtime updates and polling as a backup.",
      "Built reports with CSV and print-friendly exports for tournament operations.",
    ],
  },
];

export function projectPreview(slug: string) {
  return `/projects/${slug}.webp`;
}
