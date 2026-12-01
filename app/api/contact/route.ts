import { NextResponse } from "next/server";

type Submission = {
  kind: "project" | "idea";
  name: string;
  email: string;
  message: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parse(body: unknown): Submission | null {
  if (!body || typeof body !== "object") return null;
  const { kind, name, email, message } = body as Record<string, unknown>;
  if (kind !== "project" && kind !== "idea") return null;
  if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") return null;
  const clean = { kind, name: name.trim(), email: email.trim(), message: message.trim() } as Submission;
  if (!clean.name || clean.name.length > 100) return null;
  if (!EMAIL.test(clean.email) || clean.email.length > 200) return null;
  if (!clean.message || clean.message.length > 5000) return null;
  return clean;
}

// TODO: no email provider is connected yet, so nothing is delivered.
// In development the submission is logged so the form can be tried out.
// In production this reports failure, so the form never tells a visitor
// "got it" for a message that went nowhere.
async function deliver(submission: Submission): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") {
    console.log("[contact] submission (not delivered anywhere):", submission);
    return true;
  }
  return false;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  // Honeypot filled in: pretend it worked and drop it.
  if (body && typeof body === "object" && (body as Record<string, unknown>).website) {
    return NextResponse.json({ ok: true });
  }

  const submission = parse(body);
  if (!submission) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const delivered = await deliver(submission);
  if (!delivered) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  return NextResponse.json({ ok: true });
}
