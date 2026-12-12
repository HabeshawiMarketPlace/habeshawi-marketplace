import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

const resend = new Resend(process.env.RESEND_API_KEY);

const TO_EMAIL =
  process.env.ADMIN_NOTIFICATION_EMAIL ?? "habeshawi2023@gmail.com";

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL ??
  "Habeshawi Marketplace <onboarding@resend.dev>";

const TOPICS = [
  "General question",
  "Problem with my listing",
  "Payment or refund",
  "Report a listing",
  "Advertising / promotions",
  "Other",
];

// Simple limit: 5 messages per hour per visitor (resets if the server restarts).
const hits = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden field: real people leave it empty, bots fill it in.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name ?? "").trim().slice(0, 100);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const topic = TOPICS.includes(String(body.topic)) ? String(body.topic) : "Other";
  const message = String(body.message ?? "").trim().slice(0, 4000);

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Please fill in your name, email, and message." },
      { status: 400 }
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (message.length < 10) {
    return NextResponse.json(
      { error: "Please write a little more in your message." },
      { status: 400 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (tooMany(ip)) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: email,
      subject: `[Contact] ${topic} - ${name}`.replace(/[\r\n]+/g, " "),
      html: `
        <p><strong>New message from the contact form</strong></p>
        <p>Name: ${escapeHtml(name)}<br/>
        Email: ${escapeHtml(email)}<br/>
        Topic: ${escapeHtml(topic)}</p>
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      `,
    });

    if (error) {
      console.error("Contact email failed:", error);
      return NextResponse.json(
        { error: "We could not send your message. Please email us directly." },
        { status: 502 }
      );
    }
  } catch (err) {
    console.error("Contact email error:", err);
    return NextResponse.json(
      { error: "We could not send your message. Please email us directly." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}