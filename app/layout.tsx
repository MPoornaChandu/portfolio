import type { Metadata } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { CustomCursor } from "@/components/custom-cursor";
import { IntroLoader } from "@/components/intro-loader";
import { SmoothScroll } from "@/components/smooth-scroll";
import { TwinChat } from "@/components/twin/twin-chat";
import { siteDescription, siteName, siteTitle, siteUrl } from "@/data/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--type-display" });
const body = Inter({ subsets: ["latin"], variable: "--type-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--type-mono" });

const introStorageKey = "poorna-portfolio:intro-seen";
const prepareIntro = `(() => {
  try {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || sessionStorage.getItem(${JSON.stringify(introStorageKey)})) return;
    const root = document.documentElement;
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
    const deadline = setTimeout(finish, 2800);
    document.addEventListener('animationend', onEnd);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    motion.addEventListener('change', onMotion);
    root.dataset.intro = 'playing';
  } catch {}
})();`;

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: siteTitle,
  description: siteDescription,
  alternates: { canonical: "/" },
  openGraph: { title: siteTitle, description: siteDescription, url: "/", siteName, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prepareIntro }} />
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
