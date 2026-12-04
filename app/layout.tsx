import type { Metadata } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { CustomCursor } from "@/components/custom-cursor";
import { IntroLoader } from "@/components/intro-loader";
import { SmoothScroll } from "@/components/smooth-scroll";
import { TwinChat } from "@/components/twin/twin-chat";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--type-display" });
const body = Inter({ subsets: ["latin"], variable: "--type-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--type-mono" });

const introStorageKey = "poorna-portfolio:intro-seen";
const introLimit = 2800;
const prepareIntro = `(() => {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || sessionStorage.getItem(${JSON.stringify(introStorageKey)})) return;
    sessionStorage.setItem(${JSON.stringify(introStorageKey)}, '1');
    const root = document.documentElement;
    root.dataset.introStart = String(performance.now());
    root.dataset.intro = 'pending';
    setTimeout(() => {
      if (root.dataset.intro === 'pending') {
        delete root.dataset.intro;
        delete root.dataset.introStart;
      }
    }, ${introLimit});
  } catch {}
})();`;

export const metadata: Metadata = {
  title: "Poorna Chandu Moida — AI Engineer & Full-Stack Developer",
  description: "Portfolio of Poorna Chandu Moida, a Computer Science student in Hyderabad building AI agents, RAG apps and automations.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prepareIntro }} />
      </head>
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>
        <IntroLoader limitMs={introLimit} />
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
