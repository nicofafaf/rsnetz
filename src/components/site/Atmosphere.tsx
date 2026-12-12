"use client";

import { useEffect, useRef } from "react";

export function Atmosphere() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const progress = height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-px"
        style={{
          background: "var(--color-accent)",
          boxShadow: "0 0 24px 6px rgba(47,193,78,0.5)",
          transform: "translateY(-2px)",
        }}
      />
      <div
        ref={barRef}
        aria-hidden="true"
        className="glow-accent fixed inset-x-0 top-0 z-[101] h-[2px] origin-left bg-gradient-to-r from-accent via-accent-l to-accent"
        style={{ transform: "scaleX(0)" }}
      />
      <div className="grain-overlay" aria-hidden="true" />
      <div className="vignette-overlay" aria-hidden="true" />
    </>
  );
}
