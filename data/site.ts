export const siteName = "Poorna Chandu Moida";
export const siteTitle = `${siteName} — AI Engineer & Full-Stack Developer`;
export const siteDescription = "Portfolio of Poorna Chandu Moida, a Computer Science student in Hyderabad building AI agents, RAG apps and automations.";

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = new URL(process.env.SITE_URL || (productionHost ? `https://${productionHost}` : "http://127.0.0.1:3000"));
