import { projects } from "./projects";
import { skillGroups } from "./skills";

export const profile = {
  name: "Poorna Chandu Moida",
  location: "Hyderabad",
  education: {
    institution: "NIAT",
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
      "Built a fixture and points-table manager.",
      "Built a responsive dashboard with Next.js, TypeScript, Tailwind CSS, and Framer Motion.",
      "Shipped the project in one month using AI-assisted development.",
    ],
  },
  certifications: {
    subject: "Public Speaking",
    courses: 3,
    institution: "University of Washington via Coursera",
    year: 2026,
  },
  work: "Builds AI agents, retrieval-augmented generation (RAG) apps, and automations using an AI-first approach.",
  projects: projects.map(({ name, oneLiner, tech, liveUrl, githubUrl }) => ({
    name, description: oneLiner, tech, liveUrl, githubUrl,
  })),
  skills: skillGroups.map(({ title, tags }) => ({ group: title, skills: tags })),
  languages: ["Telugu", "English"],
  currentlyLearning: "Strengthening Python and TypeScript fundamentals.",
  openTo: ["AI-training work", "internships", "freelance projects"],
  contact: {
    email: "poornachandu343@gmail.com",
    linkedin: "https://www.linkedin.com/in/moida-poorna-chandu/",
    github: "https://github.com/MPoornaChandu",
  },
} as const;
