"use client";

import { motion } from "framer-motion";
import { useMagnet } from "@/hooks/use-magnet";
import styles from "./case-study.module.css";

export function ProjectLink({ href, children, primary = false }: { href: string; children: string; primary?: boolean }) {
  const { attach, offset } = useMagnet();

  return (
    <a ref={attach} className={`${styles.outbound} font-mono`} href={href} target="_blank" rel="noreferrer">
      <motion.span className={primary ? styles.outboundPrimary : styles.outboundFace} style={offset}>{children}</motion.span>
    </a>
  );
}
