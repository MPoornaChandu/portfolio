"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./case-study.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ProjectImage({ src, alt }: { src: string; alt: string }) {
  const frame = useRef<HTMLElement>(null);
  const mask = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, ({ conditions }) => {
      const scrollTrigger = { trigger: frame.current, start: "top 94%", once: true };
      if (conditions?.reduce) {
        gsap.from(mask.current, { opacity: 0, duration: 0.25, clearProps: "opacity", scrollTrigger });
        return;
      }

      gsap.fromTo(mask.current, { clipPath: "inset(0 100% 0 0)" }, {
        clipPath: "inset(0 0% 0 0)",
        duration: 0.95,
        ease: "power3.inOut",
        clearProps: "clipPath",
        scrollTrigger,
      });
    });
    return () => media.revert();
  }, { scope: frame });

  return (
    <figure className={styles.imageFrame} ref={frame}>
      <div className={styles.imageMask} ref={mask}>
        <Image src={src} alt={alt} width={1440} height={900} sizes="(max-width: 767px) 92vw, (max-width: 1660px) 87vw, 1440px" priority />
      </div>
    </figure>
  );
}
