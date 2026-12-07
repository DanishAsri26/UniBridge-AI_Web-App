"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mascot } from "@/components/layout/mascot";

/**
 * University sign-in (US-2): magic link via PKCE. The domain allowlist is
 * enforced server-side in /api/auth/send-magic-link; this form only renders
 * its error message. Demo Mode stays available without any sign-in.
 */
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/auth/send-magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? `Sign-in failed (${res.status}).`);
        setStatus("idle");
        return;
      }
      setStatus("sent");
    } catch {
      setError("Could not reach the sign-in service. Check your connection and try again.");
      setStatus("idle");
    }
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
              name="in-love"
              size="lg"
              speech="Jom sign in!"
              bubbleSide="right"
              mobile="show"
              priority
            />
            <header className="flex flex-col gap-1">
              <h1 className="text-h2 text-ink">Sign in to UniBridge AI</h1>
              <p className="text-small text-ink-2">
                We&rsquo;ll email you a magic link — no password needed.
              </p>
            </header>
          </div>

          {status === "sent" ? (
            <div className="flex flex-col gap-2" role="status">
              <p className="text-body text-ink">
                Check your email — a sign-in link is on its way to{" "}
                <strong>{email}</strong>.
              </p>
              <p className="text-small text-ink-2">
                The link opens the app and signs you in automatically.
              </p>
            </div>
          ) : (
            <form onSubmit={sendMagicLink} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="login-email" className="text-label text-ink-2 uppercase">
                  Email
                </label>
                <input
                  id="login-email"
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

              {error && (
                <div
                  className="bg-revision text-ink rounded-field flex flex-col items-start gap-2 p-4"
                  role="alert"
                >
                  <p className="text-small">{error}</p>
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
                disabled={status === "sending" || !email.trim()}
              >
                {status === "sending" ? "Sending…" : "Send magic link"}
              </button>
            </form>
          )}
        </section>

        <p className="text-small text-ink-2">
          New here?{" "}
          <Link
            href="/signup"
            className="text-ink focus-visible:ring-ink rounded-full font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            Create an account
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
