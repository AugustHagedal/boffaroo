"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "@/lib/content";

type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
};
type Open = { i: number; x: number; y: number };
type Drag = {
  i: number;
  dx: number;
  dy: number;
  sx: number;
  sy: number;
  t: number;
  vx: number;
  vy: number;
  moved: boolean;
};

// Each tone's background, for matching the browser bar while a project is open.
const TONE_HEX: Record<Project["tone"], string> = {
  peach: "#ffd2a6",
  ink: "#1b1410",
  leaf: "#2f7d3b",
  mandarin: "#ff7f11",
  cream: "#fffaf0",
};
const setEdge = (color: string | null) =>
  window.dispatchEvent(new CustomEvent("edge:override", { detail: color }));

// The list is alphabetical, by the name without the "Project" in front.
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const plain = (p: Project) => p.name.replace(/^Project\s+/i, "");
const initial = (p: Project) => plain(p).charAt(0).toUpperCase();
const ROW_TOP = 72; // where a row lands when jumped to: clear of the menu button

const FEATURED_SCALE = 1.3; // headliners are a little bigger, nothing louder
// The bubbles are sized for this much: 18 of them, six headliners. Past
// that, they shrink to share the field.
const FULL_FIELD = 12 + 6 * FEATURED_SCALE ** 2;
const css = (vars: Record<string, string | number>) =>
  vars as React.CSSProperties;

function Icon({ project }: { project: Project }) {
  if (project.icon) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="tile" src={project.icon} alt="" draggable={false} />;
  }
  // Placeholder icon: the first letter of the project's name.
  const letter = plain(project).charAt(0);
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
  const sheet = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const paused = useRef(false);
  const dragged = useRef(false); // a drag just ended, so the click that follows is not a tap
  const [view, setView] = useState<"bubbles" | "list">("bubbles");
  const [open, setOpen] = useState<Open | null>(null);
  const [shown, setShown] = useState(false);
  const rows = useRef<HTMLDivElement>(null);
  const scrub = useRef<{ y: number; at: number; h: number; k: number } | null>(
    null,
  );
  const [letter, setLetter] = useState<number | null>(null);

  // The list view, A to Z. Each entry keeps its place in `projects`.
  const listed = useMemo(
    () =>
      projects
        .map((p, i) => ({ p, i }))
        .sort((a, b) => plain(a.p).localeCompare(plain(b.p))),
    [projects],
  );
  const used = useMemo(() => new Set(projects.map(initial)), [projects]);

  // The A to Z strip beside the list on phones. Press or slide along it and
  // the page jumps to the first project at that letter, or the next one after.
  const jump = (bar: HTMLElement, k: number) => {
    const list = rows.current;
    if (!list) return;
    const n = listed.findIndex(({ p }) => initial(p) >= LETTERS[k]);
    const row = list.children[n < 0 ? listed.length - 1 : n];
    const y = window.scrollY;
    const box = list.getBoundingClientRect();
    // Stay where the strip is pinned, so it does not slide out from under
    // the finger at either end of the list.
    const pin = parseFloat(getComputedStyle(bar).top) || 0;
    const min = box.top + y - pin;
    const max = box.bottom + y - pin - bar.offsetHeight;
    const wanted = row.getBoundingClientRect().top + y - ROW_TOP;
    window.scrollTo(0, Math.max(min, Math.min(max, wanted)));
    setLetter(k);
  };
  const scrubTo = (e: React.PointerEvent<HTMLElement>) => {
    const s = scrub.current;
    if (!s) return;
    // Measured from where the finger went down, as the strip itself may
    // move on the first jump.
    const k = Math.max(
      0,
      Math.min(25, Math.floor(s.at + (e.clientY - s.y) / s.h)),
    );
    if (k === s.k) return;
    s.k = k;
    jump(e.currentTarget, k);
  };
  const scrubStart = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const h = box.height / LETTERS.length;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrub.current = { y: e.clientY, at: (e.clientY - box.top) / h, h, k: -1 };
    scrubTo(e);
  };
  const scrubEnd = () => {
    scrub.current = null;
    setLetter(null);
  };

  // Physics: a soft pull to the middle, a slow wander, and bubbles that
  // shoulder each other and step aside for the cursor. Any bubble can be
  // grabbed, dragged through the others and flung, by mouse or by finger.
  useEffect(() => {
    const el = field.current;
    if (!el || view !== "bubbles") return;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>(".bubble"));
    const pointer = { x: -9999, y: -9999 };
    let drag: Drag | null = null;
    let bodies: Body[] = [];
    let W = 0;
    let H = 0;
    let frame = 0;
    let visible = false;

    const step = (t: number) => {
      const held = drag ? bodies[drag.i] : null;
      // The pull is weaker along the field's longer side, so the cluster
      // takes the field's shape: wide on a monitor, tall on a phone.
      const aspect = W / H;
      const kx = 0.0005 / (aspect * aspect);
      const ky = 0.0005 * aspect;
      for (const b of bodies) {
        if (b === held) continue; // the held bubble goes where the finger goes
        b.vx += (W / 2 - b.x) * kx + Math.cos(t * 0.0006 + b.phase) * 0.018;
        b.vy +=
          (H / 2 - b.y) * ky + Math.sin(t * 0.0005 + b.phase * 1.3) * 0.018;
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
            // A held bubble does not give way; the other one takes the whole shove.
            const wa = a === held ? 0 : b === held ? 2 : 1;
            const wb = 2 - wa;
            a.x -= nx * push * wa;
            a.y -= ny * push * wa;
            b.x += nx * push * wb;
            b.y += ny * push * wb;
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
        nodes[i].style.transform =
          `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
      });
    };

    const layout = () => {
      el.classList.add("floating");
      W = el.clientWidth;
      H = el.clientHeight;
      const scale = projects.map((p) => (p.featured ? FEATURED_SCALE : 1));
      // Sized as though the field were full (FULL_FIELD), so a handful of
      // projects keep their size instead of swelling to fill the space.
      const total = Math.max(
        FULL_FIELD,
        scale.reduce((sum, k) => sum + k * k, 0),
      );
      const base = Math.min(
        H * 0.19,
        Math.sqrt((0.5 * W * H) / (Math.PI * total)),
      );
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

    const local = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const onMove = (e: PointerEvent) => {
      if (drag || e.pointerType !== "mouse") return;
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };

    const onDrag = (e: PointerEvent) => {
      if (!drag) return;
      const b = bodies[drag.i];
      const p = local(e);
      const x = p.x + drag.dx;
      const y = p.y + drag.dy;
      const dt = Math.max(1, e.timeStamp - drag.t);
      drag.vx = ((x - b.x) / dt) * 16;
      drag.vy = ((y - b.y) / dt) * 16;
      drag.t = e.timeStamp;
      b.x = x;
      b.y = y;
      b.vx = b.vy = 0;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8)
        drag.moved = true;
    };
    const onUp = () => {
      if (!drag) return;
      const b = bodies[drag.i];
      const cap = (v: number) => Math.max(-32, Math.min(32, v));
      b.vx = cap(drag.vx); // let go and it keeps flying
      b.vy = cap(drag.vy);
      if (drag.moved) {
        dragged.current = true;
        window.setTimeout(() => (dragged.current = false), 350);
      }
      nodes[drag.i].classList.remove("held");
      drag = null;
      window.removeEventListener("pointermove", onDrag);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    const onDown = (e: PointerEvent) => {
      const node = (e.target as Element).closest<HTMLElement>(".bubble");
      const i = node ? nodes.indexOf(node) : -1;
      if (i < 0 || !bodies[i] || (e.pointerType === "mouse" && e.button !== 0))
        return;
      const p = local(e);
      dragged.current = false;
      drag = {
        i,
        dx: bodies[i].x - p.x,
        dy: bodies[i].y - p.y,
        sx: e.clientX,
        sy: e.clientY,
        t: e.timeStamp,
        vx: 0,
        vy: 0,
        moved: false,
      };
      pointer.x = pointer.y = -9999;
      nodes[i].classList.add("held");
      window.addEventListener("pointermove", onDrag);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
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
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      onUp();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [projects, view]);

  const openProject = (i: number, e: React.MouseEvent<HTMLElement>) => {
    if (dragged.current) return; // that was a drag, not a tap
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
    // The browser bar takes the project's colour while its circle covers the
    // top of the screen. Read from the circle's real size each frame, so it
    // is right both as the sheet grows and as it shrinks away.
    const colour = TONE_HEX[projects[open.i].tone];
    const reach = Math.hypot(
      Math.max(open.x, window.innerWidth - open.x) * 0.8,
      open.y,
    );
    let covering: boolean | null = null;
    let tinted: boolean | null = null;
    let lastRadius = 0;
    let lastT = 0;
    let watch = 0;
    const track = () => {
      const el = sheet.current;
      if (el) {
        const m = /circle\(([\d.]+)(px|vmax)/.exec(
          getComputedStyle(el).clipPath,
        );
        const size = m ? parseFloat(m[1]) : 0;
        const radius =
          m?.[2] === "vmax"
            ? (size * Math.max(window.innerWidth, window.innerHeight)) / 100
            : size;
        // Lead the bar by a few frames, as phones fade it rather than snap it.
        const t = performance.now();
        const growth = lastT ? (radius - lastRadius) / (t - lastT) : 0;
        lastRadius = radius;
        lastT = t;
        const now = radius + growth * 80 >= reach;
        const real = radius >= reach;
        if (now !== covering) {
          covering = now;
          setEdge(now ? colour : null);
        }
        // The fixed layer itself stays see-through until it really covers
        // the top: Safari can take the bar colour from a fixed layer's
        // background, and would otherwise switch as the sheet starts to open.
        if (real !== tinted) {
          tinted = real;
          el.style.backgroundColor = real ? colour : "";
        }
      }
      watch = requestAnimationFrame(track);
    };
    watch = requestAnimationFrame(track);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const root = document.documentElement;
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(watch);
      setEdge(null);
      root.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, projects]);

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
          <button
            type="button"
            aria-pressed={view === "bubbles"}
            onClick={() => setView("bubbles")}
          >
            Bubbles
          </button>
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
          >
            List
          </button>
        </div>
      </div>

      {view === "bubbles" ? (
        <>
          <div className="field" ref={field}>
            {projects.map((p, i) => (
              <div
                className={`bubble t-${p.tone}${p.featured ? " featured" : ""}`}
                key={p.name}
                style={css({ "--i": i })}
              >
                <button
                  type="button"
                  aria-label={`${p.name}, ${p.kind}`}
                  onClick={(e) => openProject(i, e)}
                >
                  <Icon project={p} />
                  <span className="name">{p.name}</span>
                </button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="listing">
          <div className="rows" ref={rows}>
            {listed.map(({ p, i }) => (
              <button
                className={`prow t-${p.tone}`}
                type="button"
                key={p.name}
                onClick={(e) => openProject(i, e)}
              >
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
          {/* A shortcut for thumbs; the rows are all reachable without it. */}
          <div
            className="abc"
            aria-hidden="true"
            onPointerDown={scrubStart}
            onPointerMove={scrubTo}
            onPointerUp={scrubEnd}
            onPointerCancel={scrubEnd}
          >
            {LETTERS.map((l, k) => (
              <span
                key={l}
                className={
                  k === letter ? "on" : used.has(l) ? undefined : "off"
                }
              >
                {l}
              </span>
            ))}
            {letter !== null && (
              <b style={css({ "--k": letter })}>{LETTERS[letter]}</b>
            )}
          </div>
        </div>
      )}

      {open && current && (
        <>
          <div
            className="burst"
            aria-hidden="true"
            style={css({ "--x": `${open.x}px`, "--y": `${open.y}px` })}
          >
            {Array.from({ length: 14 }, (_, k) => (
              <i
                key={k}
                style={css({
                  "--a": `${k * (360 / 14)}deg`,
                  "--d": `${6 + (k % 3) * 2.5}rem`,
                })}
              />
            ))}
          </div>
          <div
            className={`sheet t-${current.tone}${shown ? " in" : ""}`}
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-label={current.name}
            style={css({ "--x": `${open.x}px`, "--y": `${open.y}px` })}
          >
            <button
              className="close"
              type="button"
              ref={closeButton}
              onClick={close}
              aria-label="Close project"
            >
              ×
            </button>
            <div className="sheet-scroll">
              <div className="sheet-body">
                <div className="sheet-text">
                  <Icon project={current} />
                  <h3>{current.name}</h3>
                  <p className="kind">
                    {current.kind} · {current.platform}
                  </p>
                  <p>{current.blurb}</p>
                  {current.url && (
                    <a
                      className="visit"
                      href={current.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit {current.url.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </div>
                {current.shot ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="shot"
                    src={current.shot}
                    alt={`${current.name} preview`}
                  />
                ) : (
                  <div className="mock">
                    <div className="phone">
                      <i />
                      <i />
                      <i />
                      <b />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
