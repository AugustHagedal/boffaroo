"use client";

import { useEffect } from "react";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Glides to in-page links. Done by hand instead of CSS `scroll-behavior`,
// because browsers switch that off when the system has animations disabled
// (common on Windows), which made links jump instead of move.
export default function SmoothScroll() {
  useEffect(() => {
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const hash = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute("href");
      const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!hash || !target) return;
      e.preventDefault();

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const wanted = target.getBoundingClientRect().top + window.scrollY - margin;
      const to = Math.min(max, Math.max(0, wanted));
      const from = window.scrollY;
      const duration = Math.min(1100, 450 + Math.abs(to - from) * 0.25);
      const start = performance.now();

      stop();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        window.scrollTo(0, from + (to - from) * ease(t));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
      history.pushState(null, "", hash === "#top" ? location.pathname + location.search : hash);
    };

    // Let go the moment the visitor scrolls for themselves.
    const cancelOn = ["wheel", "touchstart", "keydown"] as const;
    document.addEventListener("click", onClick);
    cancelOn.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    return () => {
      stop();
      document.removeEventListener("click", onClick);
      cancelOn.forEach((name) => window.removeEventListener(name, stop));
    };
  }, []);

  return null;
}
