"use client";

import { motion } from "framer-motion";
import { useMagnet } from "@/hooks/use-magnet";

export function ResumeControl({ available, magnetic = false }: { available: boolean; magnetic?: boolean }) {
  const { attach, offset } = useMagnet(magnetic);

  const label = (
    <motion.span className="resume-face" style={offset}>
      Resume <span aria-hidden="true">↓</span>
    </motion.span>
  );

  return available ? (
    <a ref={attach} className="resume-control font-mono" href="/resume.pdf" download>{label}</a>
  ) : (
    <button ref={attach} className="resume-control font-mono" type="button" aria-disabled="true" title="Resume coming later">
      {label}
    </button>
  );
}
