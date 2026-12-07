"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mascot } from "@/components/layout/mascot";

/**
 * Sign up (US-2 companion to /login): collects full name, email and optional
 * university, then requests a magic link. The details travel as user metadata
 * via /api/auth/send-magic-link; no password is ever set. Demo Mode stays
 * available without any account.
 */
export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [university, setUniversity] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function requestMagicLink() {
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/auth/send-magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          ...(fullName.trim() ? { fullName: fullName.trim() } : {}),
          ...(university.trim() ? { university: university.trim() } : {}),
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? `Sign-up failed (${res.status}).`);
        setStatus("idle");
        return;
      }
      setStatus("sent");
    } catch {
      setError("Could not reach the sign-up service. Check your connection and try again.");
      setStatus("idle");
    }
  }

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    await requestMagicLink();
  }

  return (
    <main className="bg-canvas text-ink flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-8 text-center">
        <Link
          href="/"
          aria-label="UniBridge AI home"
          className="focus-visible:ring-ink rounded-card focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Image
            src="/assets/logo/unibridge-logo.png"
            alt="UniBridge AI logo"
            width={264}
            height={132}
            className="object-contain"
            priority
          />
        </Link>

        <section className="rounded-card border border-line bg-card flex w-full flex-col gap-6 p-6 text-left">
          <div className="flex flex-col items-center gap-4">
            <Mascot
              name="waving"
              size="lg"
              speech="Jom sign up!"
              bubbleSide="right"
              mobile="show"
              priority
            />
            <header className="flex flex-col gap-1">
              <h1 className="text-h2 text-ink">Create your UniBridge AI account</h1>
              <p className="text-small text-ink-2">
                No password needed, we email you a magic link
              </p>
            </header>
          </div>

          {status === "sent" ? (
            <div className="flex flex-col gap-2" role="status">
              <p className="text-body text-ink">
                Check your email — a sign-in link is on its way to <strong>{email}</strong>.
              </p>
              <p className="text-small text-ink-2">
                The link opens the app and signs you in automatically.
              </p>
            </div>
          ) : (
            <form onSubmit={sendMagicLink} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="signup-name" className="text-label text-ink-2 uppercase">
                  Full name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  maxLength={100}
                  className="bg-canvas border-line focus-visible:ring-ink rounded-field w-full border p-4 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
                  placeholder="e.g. Nur Aisyah binti Ahmad"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setError(null);
                  }}
                  disabled={status === "sending"}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="signup-email" className="text-label text-ink-2 uppercase">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  className="bg-canvas border-line focus-visible:ring-ink rounded-field w-full border p-4 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  disabled={status === "sending"}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="signup-university" className="text-label text-ink-2 uppercase">
                  University <span className="normal-case">(optional)</span>
                </label>
                <input
                  id="signup-university"
                  type="text"
                  maxLength={100}
                  className="bg-canvas border-line focus-visible:ring-ink rounded-field w-full border p-4 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
                  placeholder="e.g. Universiti Malaya"
                  value={university}
                  onChange={(e) => {
                    setUniversity(e.target.value);
                    setError(null);
                  }}
                  disabled={status === "sending"}
                />
              </div>

              {error && (
                <div
                  className="bg-revision text-ink rounded-field flex flex-col items-start gap-2 p-4"
                  role="alert"
                >
                  <p className="text-small">{error}</p>
                  <button
                    type="button"
                    onClick={() => void requestMagicLink()}
                    className="focus-visible:ring-ink rounded-full font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    Retry
                  </button>
                  <Link
                    href="/dashboard"
                    className="focus-visible:ring-ink rounded-full font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    Try Demo Mode
                  </Link>
                </div>
              )}

              <button
                type="submit"
                className="bg-ink text-canvas focus-visible:ring-ink rounded-full h-11 w-full px-6 text-body font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50"
                disabled={status === "sending" || !fullName.trim() || !email.trim()}
              >
                {status === "sending" ? "Sending…" : "Send magic link"}
              </button>
            </form>
          )}
        </section>

        <p className="text-small text-ink-2">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-ink focus-visible:ring-ink rounded-full font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            Sign in
          </Link>
          .
        </p>
        <p className="text-small text-ink-2">
          No account needed for a quick try —{" "}
          <Link
            href="/dashboard"
            className="text-ink focus-visible:ring-ink rounded-full font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            back to Demo Mode
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
