"use client";

import { Fragment, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChromeText } from "@/components/chrome-text";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function SectionTitle({ id, children, className = "" }: { id: string; children: string | string[]; className?: string }) {
  const title = useRef<HTMLHeadingElement>(null);
  const lines = Array.isArray(children) ? children : [children];

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, ({ conditions }) => {
      const reduced = conditions?.reduce;
      gsap.from("[data-title-line]", {
        ...(reduced ? { opacity: 0 } : { yPercent: 110 }),
        duration: reduced ? 0.28 : 0.82,
        stagger: 0.105,
        ease: reduced ? "power1.out" : "power4.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: title.current, start: "top 92%", once: true },
      });
    }, title);
    return () => media.revert();
  }, { scope: title });

  return (
    <h2 ref={title} className={`section-title ${className}`} id={id}>
      {lines.map((line, index) => (
        <Fragment key={`${line}-${index}`}>
          {index > 0 && " "}
          <span className="section-title-mask"><ChromeText data-title-line>{line}</ChromeText></span>
        </Fragment>
      ))}
    </h2>
  );
}
