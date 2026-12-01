"use client";

import { useEffect, useState } from "react";

type Kind = "project" | "idea";
type Status = "idle" | "sending" | "sent" | "error";

const COPY: Record<Kind, { label: string; placeholder: string }> = {
  project: {
    label: "What do you need built?",
    placeholder: "The app, who it's for, and anything you already have.",
  },
  idea: {
    label: "What's the idea?",
    placeholder: "The app you wish existed, and who would use it.",
  },
};

export default function ContactForm({
  email,
  ideaShare,
}: {
  email: string;
  ideaShare: string;
}) {
  const [kind, setKind] = useState<Kind>("project");
  const [status, setStatus] = useState<Status>("idle");

  // "#idea" and "#project" links anywhere on the page pick the mode.
  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash === "idea" || hash === "project") setKind(hash);
    };
    const fromClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href="#idea"], a[href="#project"]');
      if (link) setKind(link.getAttribute("href") === "#idea" ? "idea" : "project");
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", fromClick);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      document.removeEventListener("click", fromClick);
    };
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, kind }),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="form done" role="status">
        <span className="blip" aria-hidden="true" />
        <h3>Got it.</h3>
        <p>Thanks for writing. We&rsquo;ll be in touch.</p>
        <button className="btn ghost" type="button" onClick={() => setStatus("idle")}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="toggle" data-kind={kind} role="group" aria-label="What are you bringing?">
        {(["project", "idea"] as const).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
            I have {k === "project" ? "a project" : "an idea"}
          </button>
        ))}
      </div>

      {/* Both notes share one cell, so the card is the same size in either mode. */}
      <div className="notes">
        <p className="note" data-on={kind === "project"} aria-hidden={kind !== "project"}>
          Tell us what you need. We&rsquo;ll work out the rest.
        </p>
        <p className="note" data-on={kind === "idea"} aria-hidden={kind !== "idea"}>
          If we build it, you keep {ideaShare} of what it becomes.
        </p>
      </div>

      <label>
        <span>Your name <span className="req" aria-hidden="true">*</span></span>
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <label>
        <span>Email <span className="req" aria-hidden="true">*</span></span>
        <input name="email" type="email" required maxLength={200} autoComplete="email" />
      </label>
      <label>
        <span>{COPY[kind].label} <span className="req" aria-hidden="true">*</span></span>
        <textarea
          name="message"
          required
          maxLength={5000}
          rows={5}
          placeholder={COPY[kind].placeholder}
        />
      </label>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <button className="btn solid" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send it"}
      </button>

      {status === "error" && (
        <p className="error" role="alert">
          That didn&rsquo;t send. Try again, or email{" "}
          <a href={`mailto:${email}`}>{email}</a>.
        </p>
      )}
    </form>
  );
}
