import { NextResponse } from "next/server";
import { Resend } from "resend";
import { site } from "@/lib/content";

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

const LABEL = { project: "Project", idea: "Idea" } as const;

// Sends the submission to the team inbox through Resend, from a noreply
// address on our own domain. Reply-To is the visitor, so answering the
// email answers them. RESEND_API_KEY and RESEND_EMAIL_DOMAIN are set by the
// Vercel integration.
async function deliver(submission: Submission): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    // No key (a checkout without `vercel env pull`): log locally so the form
    // can be tried, but never claim success in production.
    if (process.env.NODE_ENV !== "production") {
      console.log("[contact] no RESEND_API_KEY, not delivered:", submission);
      return true;
    }
    console.error("[contact] RESEND_API_KEY is missing");
    return false;
  }

  const domain = process.env.RESEND_EMAIL_DOMAIN ?? "boffaroo.com";
  const { error } = await new Resend(key).emails.send({
    from: `${site.name} website <noreply@${domain}>`,
    to: [site.email],
    replyTo: submission.email,
    subject: `${LABEL[submission.kind]} from ${submission.name}`,
    text: [
      `${LABEL[submission.kind]} submitted on ${domain}`,
      "",
      `Name:  ${submission.name}`,
      `Email: ${submission.email}`,
      "",
      submission.message,
    ].join("\n"),
  });
  if (error) console.error("[contact] Resend refused the email:", error);
  return !error;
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
  if (!delivered) return NextResponse.json({ error: "not_delivered" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
