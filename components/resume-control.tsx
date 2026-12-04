"use client";

import { motion } from "framer-motion";
import { useMagnet } from "@/hooks/use-magnet";

export function ResumeControl({ magnetic = false }: { magnetic?: boolean }) {
  const { attach, offset } = useMagnet(magnetic);

  return (
    <a ref={attach} className="resume-control font-mono" href="/resume.pdf" download>
      <motion.span className="resume-face" style={offset}>
        Resume <span aria-hidden="true">↓</span>
      </motion.span>
    </a>
  );
}
