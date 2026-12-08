import type { Metadata } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { CustomCursor } from "@/components/custom-cursor";
import { IntroLoader } from "@/components/intro-loader";
import { SmoothScroll } from "@/components/smooth-scroll";
import { TwinChat } from "@/components/twin/twin-chat";
import { profile } from "@/data/profile";
import { SITE_URL, siteDescription, siteName, siteTitle } from "@/data/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--type-display" });
const body = Inter({ subsets: ["latin"], variable: "--type-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--type-mono" });

const introStorageKey = "poorna-portfolio:intro-seen";
const prepareIntro = `(() => {
  try {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const root = document.documentElement;
    root.dataset.heroReveal = 'pending';
    if (sessionStorage.getItem(${JSON.stringify(introStorageKey)})) return;
    const finish = () => {
      clearTimeout(deadline);
      delete root.dataset.intro;
      document.removeEventListener('animationend', onEnd);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      motion.removeEventListener('change', onMotion);
      if (document.activeElement?.matches('[data-intro-skip]')) document.getElementById('main')?.focus({ preventScroll: true });
      try { sessionStorage.setItem(${JSON.stringify(introStorageKey)}, '1'); } catch {}
    };
    const onEnd = (event) => { if (event.animationName === 'introLifetime' && event.target.matches('.intro')) finish(); };
    const onClick = (event) => { if (event.target instanceof Element && event.target.closest('[data-intro-skip]')) finish(); };
    const onKey = (event) => { if (event.key === 'Escape') finish(); };
    const onMotion = () => { if (motion.matches) finish(); };
    const deadline = setTimeout(finish, 1800);
    document.addEventListener('animationend', onEnd);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    motion.addEventListener('change', onMotion);
    root.dataset.intro = 'playing';
  } catch {}
})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: siteTitle,
  description: siteDescription,
  alternates: { canonical: SITE_URL },
  openGraph: { title: siteTitle, description: siteDescription, url: SITE_URL, siteName, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image", title: siteTitle, description: siteDescription, images: [`${SITE_URL}/opengraph-image`] },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}#person`,
      name: profile.name,
      url: SITE_URL,
      jobTitle: profile.role,
      description: profile.work,
      email: `mailto:${profile.contact.email}`,
      address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" },
      affiliation: { "@type": "CollegeOrUniversity", name: profile.education.institution },
      sameAs: [profile.contact.github, profile.contact.linkedin],
      knowsAbout: ["Generative AI", "AI Agents", "LangGraph", "Retrieval-Augmented Generation", "Next.js", "TypeScript", "Python", "FastAPI"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      url: SITE_URL,
      name: siteTitle,
      description: siteDescription,
      author: { "@id": `${SITE_URL}#person` },
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prepareIntro }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </head>
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>
        <IntroLoader />
        <SmoothScroll>
          <div id="site-shell">
            <a className="skip-link" href="#main">Skip to content</a>
            {children}
            <TwinChat />
          </div>
        </SmoothScroll>
        <CustomCursor />
      </body>
    </html>
  );
}
