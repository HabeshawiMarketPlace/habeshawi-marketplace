"use client";

import { useState } from "react";

const TOPICS = [
  "General question",
  "Problem with my listing",
  "Payment or refund",
  "Report a listing",
  "Advertising / promotions",
  "Other",
];

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#087531] focus:ring-2 focus:ring-green-100";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // hidden spam trap
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSending(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, website }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setSent(true);
    } catch {
      setError("Could not connect. Please check your internet and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-4xl font-black text-[#064d2b]">Contact Us</h1>
        <p className="mt-3 leading-7 text-slate-600">
          Questions, a problem with a listing, or want to advertise? Send us a
          message and we will reply by email. You can also reach us at{" "}
          <a
            href="mailto:habeshawi2023@gmail.com"
            className="font-semibold text-[#087531] underline"
          >
            habeshawi2023@gmail.com
          </a>{" "}
          or call 240-391-8621.
        </p>

        {sent ? (
          <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-6">
            <h2 className="text-xl font-bold text-green-800">
              Message sent. Thank you!
            </h2>
            <p className="mt-2 text-green-900">
              We got your message and will reply to {email} as soon as we can.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl bg-white p-6 shadow-sm md:p-8"
          >
            <label className="block font-semibold text-slate-800">
              Your name <span className="text-red-600">*</span>
              <input
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                required
              />
            </label>

            <label className="mt-5 block font-semibold text-slate-800">
              Your email <span className="text-red-600">*</span>
              <input
                type="email"
                className={inputClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={200}
                required
              />
            </label>

            <label className="mt-5 block font-semibold text-slate-800">
              Topic
              <select
                className={inputClass}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                {TOPICS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>

            <label className="mt-5 block font-semibold text-slate-800">
              Message <span className="text-red-600">*</span>
              <textarea
                className={inputClass}
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={4000}
                required
              />
            </label>

            {/* Spam trap: people never see this field */}
            <div className="hidden" aria-hidden="true">
              <label>
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
            </div>

            {error ? (
              <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 font-medium text-red-700">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={sending}
              className="mt-6 w-full rounded-xl bg-[#087531] px-6 py-3 font-bold text-white hover:bg-[#064d2b] disabled:opacity-60"
            >
              {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}