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
    const zones = Array.from(
      document.querySelectorAll<HTMLElement>("[data-edge]"),
    );
    let override: string | null = null;
    let frame = 0;
    let settle = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    // Phones fade their bar to a new colour instead of snapping, so the
    // change is started this many milliseconds before a section's edge
    // reaches the top, judged from the current scroll speed.
    const LEAD_MS = 80;
    const MAX_LEAD_PX = 48;

    const apply = (color: string) => {
      if (root.style.getPropertyValue("--edge") !== color)
        root.style.setProperty("--edge", color);
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
        if (meta.getAttribute("content") !== color)
          meta.setAttribute("content", color);
      });
    };

    const update = (atRest = false) => {
      frame = 0;
      const now = performance.now();
      const speed = atRest
        ? 0
        : (window.scrollY - lastY) / Math.max(1, now - lastT); // px per ms, down is positive
      lastY = window.scrollY;
      lastT = now;
      const probe =
        1 + Math.max(-MAX_LEAD_PX, Math.min(MAX_LEAD_PX, speed * LEAD_MS));
      if (!root.classList.contains("intro-done")) return; // the intro owns the colour until it ends
      if (override) return apply(override);
      // Where no zone is under the edge, stay with the first one (the hero):
      // when pulled past the top, and across the thin dark ticker, which is
      // left unmarked so the bar does not flash dark between orange and cream.
      let color = zones[0]?.dataset.edge ?? "#ff7f11";
      for (const zone of zones) {
        const box = zone.getBoundingClientRect();
        if (box.top <= probe && box.bottom > probe) color = zone.dataset.edge!; // nested zones come later and win
      }
      apply(color);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(() => update());
      // Once scrolling stops, settle on exactly what is under the top edge.
      window.clearTimeout(settle);
      settle = window.setTimeout(() => update(true), 140);
    };
    // A full-screen layer (an opened project) can take over the colour.
    const onOverride = (e: Event) => {
      override = (e as CustomEvent<string | null>).detail;
      queue();
    };

    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    // After a reload partway down, the intro opens onto the page instead of
    // onto the orange hero, so the bar has to follow it there.
    window.addEventListener("intro:away", queue);
    window.addEventListener("edge:override", onOverride);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("intro:away", queue);
      window.removeEventListener("edge:override", onOverride);
    };
  }, []);

  return null;
}
