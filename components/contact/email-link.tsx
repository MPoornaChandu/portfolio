"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useMagnet } from "@/hooks/use-magnet";
import styles from "./contact.module.css";

export function EmailLink({ address }: { address: string }) {
  const { attach, offset } = useMagnet();
  const [notice, setNotice] = useState("");
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyAddress() {
    let message = "Email address copied.";
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      message = "Clipboard unavailable. You can copy the address from the email link.";
    }

    setNotice(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 4200);
  }

  return (
    <>
      <a
        ref={attach}
        className={`${styles.email} font-mono`}
        href={`mailto:${address}`}
        onClick={() => { void copyAddress(); }}
      >
        <motion.span className={styles.emailFace} style={offset}>
          {address}
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="8" y="8" width="12" height="12" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </motion.span>
        <span className="sr-only"> (copies the address and opens your email app)</span>
      </a>
      <p className={styles.toast} role="status" data-visible={Boolean(notice)}>{notice}</p>
    </>
  );
}
