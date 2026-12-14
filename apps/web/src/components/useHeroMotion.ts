import { useEffect, useRef, useState } from "react";

export function useHeroMotion<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [motionActive, setMotionActive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const syncMotion = () => {
      setMotionActive(inView && !document.hidden && !reducedMotion.matches);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncMotion();
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    reducedMotion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
    };
  }, []);

  return { ref, motionActive };
}
