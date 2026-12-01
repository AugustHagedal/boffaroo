"use client";

import { useEffect } from "react";

// Keeps the phone's browser bar the same colour as whatever part of the page
// is touching the top of the screen.
//
// Browsers pick that bar colour from different places: Chrome and Samsung
// Internet read the theme-color meta tag, while Safari reads the page
// background. So one value, --edge, drives the html and body background and
// is mirrored into the meta tag, and this component moves it as you scroll.
// Sections declare their colour with data-edge. The intro's own switch from
// cream to orange is timed by the boot script in app/layout.tsx.
export default function EdgeColor() {
  useEffect(() => {
    const root = document.documentElement;
    const zones = Array.from(document.querySelectorAll<HTMLElement>("[data-edge]"));
    let override: string | null = null;
    let frame = 0;

    const apply = (color: string) => {
      if (root.style.getPropertyValue("--edge") !== color) root.style.setProperty("--edge", color);
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
        if (meta.getAttribute("content") !== color) meta.setAttribute("content", color);
      });
    };

    const update = () => {
      frame = 0;
      if (!root.classList.contains("intro-done")) return; // the intro owns the colour until it ends
      if (override) return apply(override);
      // Pulled past the top, nothing is under the edge: stay with the first zone.
      let color = zones[0]?.dataset.edge ?? "#ff7f11";
      for (const zone of zones) {
        const box = zone.getBoundingClientRect();
        if (box.top <= 1 && box.bottom > 1) color = zone.dataset.edge!; // nested zones come later and win
      }
      apply(color);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // A full-screen layer (an opened project) can take over the colour.
    const onOverride = (e: Event) => {
      override = (e as CustomEvent<string | null>).detail;
      queue();
    };

    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("edge:override", onOverride);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("edge:override", onOverride);
    };
  }, []);

  return null;
}
