"use client";

import { useEffect, useRef, useState } from "react";

// Hidden at the top, where the wordmark has the stage; drops in once you scroll.
// On phones it collapses to a single menu button.
export default function Nav() {
  const [on, setOn] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const y = window.scrollY;
      setOn(y > 40);
      if (y <= 40) {
        setOpen(false);
        // A clicked link keeps focus, which would hold the nav on screen.
        const active = document.activeElement;
        if (active instanceof HTMLElement && ref.current?.contains(active)) active.blur();
      }
      // The page background shows when you pull past an edge:
      // orange above the hero, dark below the footer.
      const nearBottom = y > (root.scrollHeight - window.innerHeight) / 2;
      root.style.backgroundColor = nearBottom ? "var(--ink)" : "";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Close the phone menu on Escape or a tap outside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <nav
      ref={ref}
      className={["nav", on && "on", open && "open"].filter(Boolean).join(" ")}
      aria-label="Main"
    >
      <a className="logo" href="#top">
        boffaroo
      </a>
      <button
        className="burger"
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="nav-links"
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
      </button>
      <div className="links" id="nav-links">
        <a className="link" href="#work" onClick={close}>
          Work
        </a>
        <a className="link" href="#how" onClick={close}>
          How it goes
        </a>
        <a className="link" href="#idea" onClick={close}>
          Pitch an idea
        </a>
        <a className="btn solid small" href="#project" onClick={close}>
          Let&rsquo;s talk
        </a>
      </div>
    </nav>
  );
}
