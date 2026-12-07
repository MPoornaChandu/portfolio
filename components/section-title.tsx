"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { ChromeText } from "@/components/chrome-text";

export function SectionTitle({ id, children, className = "" }: { id: string; children: string | string[]; className?: string }) {
  const title = useRef<HTMLHeadingElement>(null);
  const lines = Array.isArray(children) ? children : [children];

  useEffect(() => {
    const heading = title.current;
    if (!heading || typeof IntersectionObserver === "undefined") return;
    heading.dataset.reveal = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      heading.dataset.reveal = "visible";
      observer.disconnect();
    }, { rootMargin: "0px 0px -8%" });
    observer.observe(heading);
    return () => observer.disconnect();
  }, []);

  return (
    <h2 ref={title} className={`section-title ${className}`} id={id}>
      {lines.map((line, index) => (
        <Fragment key={`${line}-${index}`}>
          {index > 0 && " "}
          <span className="section-title-mask" style={{ "--line-delay": `${index * 105}ms` } as CSSProperties}><ChromeText data-title-line>{line}</ChromeText></span>
        </Fragment>
      ))}
    </h2>
  );
}
