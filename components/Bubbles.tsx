"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/content";

type Body = { x: number; y: number; vx: number; vy: number; r: number; phase: number };
type Open = { i: number; x: number; y: number };

const FEATURED_SCALE = 1.3; // headliners are a little bigger, nothing louder
const css = (vars: Record<string, string | number>) => vars as React.CSSProperties;

function Icon({ project }: { project: Project }) {
  if (project.icon) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="tile" src={project.icon} alt="" />;
  }
  // Placeholder icon: the first letter of the project's name.
  const letter = project.name.replace(/^Project\s+/i, "").charAt(0);
  return (
    <span className="tile" aria-hidden="true">
      {letter}
    </span>
  );
}

// The work section: every project is a bubble drifting in one field.
// Click one and it bursts open to fill the screen, like the intro mandarin.
export default function Bubbles({ projects }: { projects: Project[] }) {
  const field = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const paused = useRef(false);
  const [view, setView] = useState<"bubbles" | "list">("bubbles");
  const [open, setOpen] = useState<Open | null>(null);
  const [shown, setShown] = useState(false);

  // Physics: a soft pull to the middle, a slow wander, and bubbles that
  // shoulder each other (and step aside for the cursor). Phones get a
  // still, tidy cluster instead.
  useEffect(() => {
    const el = field.current;
    if (!el || view !== "bubbles") return;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>(".bubble"));
    const wide = window.matchMedia("(min-width: 721px)");
    const pointer = { x: -9999, y: -9999 };
    let bodies: Body[] = [];
    let W = 0;
    let H = 0;
    let frame = 0;
    let visible = false;

    const step = (t: number) => {
      for (const b of bodies) {
        b.vx += (W / 2 - b.x) * 0.00016 + Math.cos(t * 0.0006 + b.phase) * 0.018;
        b.vy += (H / 2 - b.y) * 0.0016 + Math.sin(t * 0.0005 + b.phase * 1.3) * 0.018;
        const dx = b.x - pointer.x;
        const dy = b.y - pointer.y;
        const d = Math.hypot(dx, dy);
        const reach = b.r + 60;
        if (d < b.r) {
          // Under the cursor: hold still so it is easy to click.
          b.vx *= 0.6;
          b.vy *= 0.6;
        } else if (d < reach) {
          const push = (1 - (d - b.r) / 60) * 0.35;
          b.vx += (dx / d) * push;
          b.vy += (dy / d) * push;
        }
        b.vx *= 0.92;
        b.vy *= 0.92;
        b.x += b.vx;
        b.y += b.vy;
      }
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.01;
          const min = a.r + b.r + 8;
          if (d < min) {
            const push = (min - d) / 2;
            const nx = dx / d;
            const ny = dy / d;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;
          }
        }
      }
      for (const b of bodies) {
        b.x = Math.min(W - b.r - 4, Math.max(b.r + 4, b.x));
        b.y = Math.min(H - b.r - 4, Math.max(b.r + 4, b.y));
      }
    };

    const draw = () => {
      bodies.forEach((b, i) => {
        nodes[i].style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
      });
    };

    const layout = () => {
      if (!wide.matches) {
        el.classList.remove("floating");
        nodes.forEach((n) => n.removeAttribute("style"));
        bodies = [];
        return;
      }
      el.classList.add("floating");
      W = el.clientWidth;
      H = el.clientHeight;
      const scale = projects.map((p) => (p.featured ? FEATURED_SCALE : 1));
      const total = scale.reduce((sum, k) => sum + k * k, 0);
      const base = Math.min(H * 0.19, Math.sqrt((0.5 * W * H) / (Math.PI * total)));
      bodies = nodes.map((_, i) => ({
        x: bodies[i]?.x ?? W / 2 + (Math.random() - 0.5) * W * 0.9,
        y: bodies[i]?.y ?? H / 2 + (Math.random() - 0.5) * H * 0.6,
        vx: 0,
        vy: 0,
        r: base * scale[i],
        phase: i * 1.7,
      }));
      nodes.forEach((n, i) => {
        n.style.width = n.style.height = `${bodies[i].r * 2}px`;
        n.style.fontSize = `${bodies[i].r * 0.42}px`;
      });
      for (let s = 0; s < 260; s++) step(s * 16); // settle before the first paint
      draw();
    };

    const tick = (t: number) => {
      if (visible && !paused.current && bodies.length) {
        step(t);
        draw();
      }
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) el.classList.add("live");
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    const resized = new ResizeObserver(layout);

    layout();
    seen.observe(el);
    resized.observe(el);
    wide.addEventListener("change", layout);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      wide.removeEventListener("change", layout);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [projects, view]);

  const openProject = (i: number, e: React.MouseEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    lastFocus.current = e.currentTarget;
    setOpen({ i, x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  const close = useCallback(() => {
    setShown(false);
    window.setTimeout(() => {
      setOpen(null);
      lastFocus.current?.focus({ preventScroll: true });
    }, 600);
  }, []);

  // While a project is open: grow the sheet, hold the bubbles still,
  // lock the page behind it, and let Escape close it.
  useEffect(() => {
    paused.current = open !== null;
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      setShown(true);
      closeButton.current?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const root = document.documentElement;
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      root.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const current = open ? projects[open.i] : null;

  return (
    <>
      <div className="work-head">
        <h2 data-reveal>
          Things we&rsquo;ve <em>made.</em>
        </h2>
        <div
          className="toggle view"
          data-kind={view === "list" ? "idea" : "project"}
          role="group"
          aria-label="How to show the projects"
        >
          <button type="button" aria-pressed={view === "bubbles"} onClick={() => setView("bubbles")}>
            Bubbles
          </button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
            List
          </button>
        </div>
      </div>

      {view === "bubbles" ? (
        <div className="field" ref={field}>
          {projects.map((p, i) => (
            <div
              className={`bubble t-${p.tone}${p.featured ? " featured" : ""}`}
              key={p.name}
              style={css({ "--i": i })}
            >
              <button type="button" aria-label={`${p.name}, ${p.kind}`} onClick={(e) => openProject(i, e)}>
                <Icon project={p} />
                <span className="name">{p.name}</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rows">
          {projects.map((p, i) => (
            <button className={`prow t-${p.tone}`} type="button" key={p.name} onClick={(e) => openProject(i, e)}>
              <span className="dot-icon">
                <Icon project={p} />
              </span>
              <span className="prow-text">
                <strong>{p.name}</strong>
                <span>
                  {p.kind} · {p.platform}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {open && current && (
        <>
          <div className="burst" aria-hidden="true" style={css({ "--x": `${open.x}px`, "--y": `${open.y}px` })}>
            {Array.from({ length: 14 }, (_, k) => (
              <i key={k} style={css({ "--a": `${k * (360 / 14)}deg`, "--d": `${6 + (k % 3) * 2.5}rem` })} />
            ))}
          </div>
          <div
            className={`sheet t-${current.tone}${shown ? " in" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={current.name}
            style={css({ "--x": `${open.x}px`, "--y": `${open.y}px` })}
          >
            <button className="close" type="button" ref={closeButton} onClick={close} aria-label="Close project">
              ×
            </button>
            <div className="sheet-body">
              <div className="sheet-text">
                <Icon project={current} />
                <h3>{current.name}</h3>
                <p className="kind">
                  {current.kind} · {current.platform}
                </p>
                <p>{current.blurb}</p>
                <span className="chip">Placeholder</span>
              </div>
              <div className="mock">
                <div className="phone">
                  <i />
                  <i />
                  <i />
                  <b />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
