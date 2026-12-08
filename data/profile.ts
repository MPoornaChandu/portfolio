import { projects } from "./projects";
import { skillGroups } from "./skills";

export const profile = {
  name: "Poorna Chandu Moida",
  role: "Generative AI Developer",
  location: "Hyderabad, India",
  education: {
    institution: "NxtWave Institute of Advanced Technologies (NIAT)",
    degree: "B.Tech in Computer Science and Engineering",
    specialisation: "Generative AI",
    years: "2025–2029",
    currentYear: "Second year",
  },
  internship: {
    title: "Full Stack AI Native Intern",
    organisation: "Eagle Box Cricket",
    location: "Remote",
    date: "June 2026",
    work: [
      "Contributed team management, fixture scheduling, and match-result workflows with ball-accurate cricket overs validation.",
      "Implemented points table and Net Run Rate calculation alongside sortable standings and CSV/print exports.",
      "Built responsive Next.js, TypeScript, Tailwind CSS, and Framer Motion views with Supabase Realtime updates and 5s polling fallback within a one-month internship using AI-assisted development.",
    ],
  },
  certifications: {
    subject: "Public Speaking (Introduction to Public Speaking, Speaking to Inform, Speaking to Persuade)",
    courses: 3,
    institution: "University of Washington via Coursera",
    year: 2026,
  },
  work: "Builds AI agents, retrieval-augmented generation (RAG) apps, intelligent automation tools, and full-stack web applications.",
  projectsCount: "6 projects built",
  projects: projects.map(({ name, oneLiner, tech, status, statusLabel, liveUrl, githubUrl }) => ({
    name,
    description: oneLiner,
    tech,
    status: statusLabel,
    liveUrl: status === "live" ? liveUrl : null,
    githubUrl,
  })),
  skills: skillGroups.map(({ title, skills }) => ({
    group: title,
    skills: skills.map((s) => s.name),
  })),
  languages: ["Telugu (native)", "English (professional working)"],
  currentlyLearning: "Strengthening Python and TypeScript fundamentals.",
  openTo: ["AI-training work", "internships", "freelance projects"],
  contact: {
    email: "poornachandu343@gmail.com",
    linkedin: "https://www.linkedin.com/in/moida-poorna-chandu/",
    github: "https://github.com/MPoornaChandu",
  },
} as const;
