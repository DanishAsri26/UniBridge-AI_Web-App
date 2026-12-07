"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Mascot } from "@/components/layout/mascot";

type SigninMode = "magic" | "password";

/**
 * University sign-in (US-2): Password or Magic link (PKCE), switchable with
 * two clearly labelled options. The magic-link path is exactly the previous
 * behaviour; password mode posts to /api/auth/sign-in-password. The domain
 * allowlist is enforced server-side; this form only renders error messages.
 * Demo Mode stays available without any sign-in.
 */
export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<SigninMode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  async function signInWithPassword(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/auth/sign-in-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? `Sign-in failed (${res.status}).`);
        setStatus("idle");
        return;
      }
      // Session cookie is set server-side; go to the dashboard.
      router.push("/dashboard");
    } catch {
      setError("Could not reach the sign-in service. Check your connection and try again.");
      setStatus("idle");
    }
  }

  const modeTabs: { id: SigninMode; label: string }[] = [
    { id: "magic", label: "Magic link" },
    { id: "password", label: "Password" },
  ];

  return (
    <main className="bg-canvas text-ink flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-8 text-center">
        <Link
          href="/"
          aria-label="UniBridge AI home"
          className="focus-visible:ring-ink rounded-card mx-auto flex w-fit justify-center focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Image
            src="/assets/logo/unibridge-logo.png"
            alt="UniBridge AI logo"
            width={264}
            height={132}
            className="object-contain block"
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
                {mode === "magic"
                  ? "We'll email you a magic link — no password needed."
                  : "Sign in with the email and password you signed up with."}
              </p>
            </header>
          </div>

          {/* Mode switch: two clearly labelled options */}
          <div
            role="tablist"
            aria-label="Sign-in method"
            className="bg-canvas border-line rounded-field grid grid-cols-2 gap-1 border p-1"
          >
            {modeTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => {
                  setMode(tab.id);
                  setError(null);
                }}
                className={`focus-visible:ring-ink rounded-field h-10 text-body font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 ${
                  mode === tab.id ? "bg-ink text-canvas" : "text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {status === "sent" && mode === "magic" ? (
            <div className="flex flex-col gap-2" role="status">
              <p className="text-body text-ink">
                Check your email — a sign-in link is on its way to <strong>{email}</strong>.
              </p>
              <p className="text-small text-ink-2">
                The link opens the app and signs you in automatically.
              </p>
            </div>
          ) : mode === "magic" ? (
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
                  <button
                    type="button"
                    onClick={() => void sendMagicLink(new Event("submit") as unknown as React.FormEvent)}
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
                disabled={status === "sending" || !email.trim()}
              >
                {status === "sending" ? "Sending…" : "Send magic link"}
              </button>
            </form>
          ) : (
            <form onSubmit={signInWithPassword} className="flex flex-col gap-4">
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

              <div className="flex flex-col gap-2">
                <label htmlFor="login-password" className="text-label text-ink-2 uppercase">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="bg-canvas border-line focus-visible:ring-ink rounded-field w-full border p-4 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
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
                    onClick={() => void signInWithPassword(new Event("submit") as unknown as React.FormEvent)}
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
                disabled={status === "sending" || !email.trim() || !password}
              >
                {status === "sending" ? "Signing in…" : "Sign in"}
              </button>

              <p className="text-small text-ink-2">
                Forgot your password? Use the magic link instead.
              </p>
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
