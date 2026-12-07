import { useEffect, useState, type RefObject } from "react";

export function useSceneVisibility(target: RefObject<Element | null>) {
  const [active, setActive] = useState(false);
  const [visited, setVisited] = useState(false);

  useEffect(() => {
    if (!target.current || typeof IntersectionObserver === "undefined") return;
    let onScreen = false;

    function sync() {
      const visible = onScreen && !document.hidden;
      setActive(visible);
      if (visible) setVisited(true);
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting && entry.intersectionRatio >= 0.01;
      sync();
    }, { threshold: 0.01 });
    observer.observe(target.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [target]);

  return { active, visited };
}
