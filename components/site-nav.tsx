"use client";

import { useEffect, useRef, useState } from "react";
import { ChromeText } from "@/components/chrome-text";
import { Monogram } from "@/components/monogram";
import { ResumeControl } from "@/components/resume-control";

const links = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export function SiteNav({ resumeAvailable, onProjectPage = false }: { resumeAvailable: boolean; onProjectPage?: boolean }) {
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("hero");
  const sectionPath = onProjectPage ? "/" : "";

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
    let pivot = Math.max(window.scrollY, 0);
    let concealed = false;
    let frame = 0;

    function update() {
      const { scrollHeight, clientHeight } = document.documentElement;
      const scrollY = Math.max(0, Math.min(window.scrollY, scrollHeight - clientHeight));
      if (scrollY < 72) {
        concealed = false;
        pivot = scrollY;
      } else if (concealed) {
        pivot = Math.max(pivot, scrollY);
        if (scrollY < pivot - 8) {
          concealed = false;
          pivot = scrollY;
        }
      } else {
        pivot = Math.min(pivot, scrollY);
        if (scrollY > pivot + 8) {
          concealed = true;
          pivot = scrollY;
        }
      }
      setHidden(concealed);

      const marker = window.innerHeight * 0.44;
      let current = "hero";
      for (const section of sections) {
        if (section.getBoundingClientRect().top > marker) break;
        current = section.id;
      }
      setActive(current);
      frame = 0;
    }

    function queueUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function closeOnDesktop() {
      if (desktop.matches) menu.current?.close();
    }

    update();
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", queueUpdate);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, []);

  function openMenu() {
    if (!menu.current || menu.current.open) return;
    menu.current.showModal();
    setOpen(true);
  }

  return (
    <>
      <header className="site-header" data-hidden={hidden}>
        <div className="nav-inner">
          <a className="brand-link" href={`${sectionPath}#hero`} aria-label="Poorna Chandu · Home">
            <Monogram className="nav-monogram" />
          </a>
          <nav className="desktop-nav" aria-label="Main">
            {links.map(({ id, label }) => (
              <a key={id} className="nav-link" href={`${sectionPath}#${id}`} aria-current={active === id ? "location" : undefined}>
                {label}
              </a>
            ))}
            <ResumeControl available={resumeAvailable} magnetic />
          </nav>
          <button
            type="button"
            className="menu-toggle font-mono"
            aria-haspopup="dialog"
            aria-controls="mobile-menu"
            aria-expanded={open}
            onClick={openMenu}
          >
            Menu <span className="menu-glyph" aria-hidden="true" />
          </button>
        </div>
      </header>

      <dialog
        className="mobile-menu"
        id="mobile-menu"
        ref={menu}
        aria-label="Navigation menu"
        onClose={(event) => { if (!event.currentTarget.open) setOpen(false); }}
        data-lenis-prevent
      >
        <div className="mobile-menu-inner">
          <div className="mobile-menu-bar">
            <Monogram className="nav-monogram" />
            <button type="button" className="menu-toggle font-mono" onClick={() => menu.current?.close()}>
              Close <span className="menu-glyph menu-glyph--close" aria-hidden="true" />
            </button>
          </div>
          <nav className="mobile-nav" aria-label="Mobile">
            {links.map(({ id, label }) => (
              <a
                key={id}
                href={`${sectionPath}#${id}`}
                aria-current={active === id ? "location" : undefined}
                onClick={(event) => {
                  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) menu.current?.close();
                }}
              >
                <ChromeText>{label}</ChromeText>
              </a>
            ))}
          </nav>
          <div className="mobile-resume"><ResumeControl available={resumeAvailable} /></div>
        </div>
      </dialog>
    </>
  );
}
