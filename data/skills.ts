export type SkillGroup = {
  id: string;
  title: string;
  skills: readonly {
    name: string;
    projects: readonly string[];
  }[];
};

export const skillGroups: readonly SkillGroup[] = [
  {
    id: "ai-ml",
    title: "Generative AI & LLMs",
    skills: [
      { name: "Generative AI", projects: ["multi-agent-research-assistant", "documind-rag", "toolmind-ai", "jarvis-portfolio-assistant"] },
      { name: "Gemini API", projects: ["multi-agent-research-assistant", "documind-rag", "toolmind-ai", "trademind-ai", "eagle-box-cricket", "jarvis-portfolio-assistant"] },
      { name: "Prompt Engineering", projects: ["multi-agent-research-assistant", "documind-rag", "jarvis-portfolio-assistant"] },
      { name: "Embeddings", projects: ["documind-rag"] },
      { name: "OCR Pipelines", projects: ["documind-rag"] },
      { name: "Ollama (Local LLMs)", projects: ["trademind-ai"] },
    ],
  },
  {
    id: "agentic-rag",
    title: "Agentic & Retrieval Systems",
    skills: [
      { name: "LangGraph", projects: ["multi-agent-research-assistant"] },
      { name: "Multi-Agent Systems", projects: ["multi-agent-research-assistant", "trademind-ai"] },
      { name: "RAG Systems", projects: ["documind-rag"] },
      { name: "Function Calling", projects: ["toolmind-ai"] },
      { name: "Technical & Risk Analysis", projects: ["trademind-ai"] },
    ],
  },
  {
    id: "backend",
    title: "Backend & APIs",
    skills: [
      { name: "Python", projects: ["trademind-ai", "jarvis-x"] },
      { name: "FastAPI", projects: ["trademind-ai"] },
      { name: "Next.js Route Handlers", projects: ["multi-agent-research-assistant", "documind-rag", "toolmind-ai", "eagle-box-cricket", "jarvis-portfolio-assistant"] },
      { name: "Streaming (SSE / NDJSON)", projects: ["multi-agent-research-assistant", "jarvis-portfolio-assistant"] },
      { name: "Pydantic", projects: ["trademind-ai"] },
    ],
  },
  {
    id: "frontend",
    title: "Frontend & Motion",
    skills: [
      { name: "Next.js", projects: ["multi-agent-research-assistant", "trademind-ai", "documind-rag", "toolmind-ai", "eagle-box-cricket", "jarvis-portfolio-assistant"] },
      { name: "React", projects: ["multi-agent-research-assistant", "trademind-ai", "documind-rag", "toolmind-ai", "eagle-box-cricket", "jarvis-portfolio-assistant"] },
      { name: "TypeScript", projects: ["multi-agent-research-assistant", "trademind-ai", "documind-rag", "toolmind-ai", "eagle-box-cricket", "jarvis-portfolio-assistant"] },
      { name: "Tailwind CSS", projects: ["multi-agent-research-assistant", "trademind-ai", "documind-rag", "toolmind-ai", "eagle-box-cricket", "jarvis-portfolio-assistant"] },
      { name: "GSAP & Framer Motion", projects: ["multi-agent-research-assistant", "documind-rag", "toolmind-ai", "eagle-box-cricket", "jarvis-portfolio-assistant"] },
      { name: "Three.js / WebGL", projects: ["jarvis-portfolio-assistant"] },
    ],
  },
  {
    id: "data-ops",
    title: "Data, Testing & Deployment",
    skills: [
      { name: "Supabase PostgreSQL", projects: ["documind-rag", "eagle-box-cricket"] },
      { name: "pgvector", projects: ["documind-rag"] },
      { name: "Playwright", projects: ["jarvis-x", "trademind-ai", "jarvis-portfolio-assistant"] },
      { name: "Vitest & Pytest", projects: ["multi-agent-research-assistant", "trademind-ai"] },
      { name: "Git / GitHub", projects: ["multi-agent-research-assistant", "trademind-ai", "documind-rag", "toolmind-ai", "jarvis-x", "eagle-box-cricket", "jarvis-portfolio-assistant"] },
      { name: "Vercel & Render", projects: ["multi-agent-research-assistant", "trademind-ai", "documind-rag", "toolmind-ai", "jarvis-portfolio-assistant"] },
    ],
  },
];
