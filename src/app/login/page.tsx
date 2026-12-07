"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
    <div className="mx-auto max-w-md space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Sign in to UniBridge AI</h1>
        <p className="text-sm text-muted-foreground">
          We&rsquo;ll email you a magic link — no password needed.
        </p>
      </header>

      {status === "sent" ? (
        <div className="space-y-3 rounded-2xl border p-5">
          <p className="text-[16px]">
            Check your inbox — a sign-in link is on its way to <strong>{email}</strong>.
          </p>
          <p className="text-sm text-muted-foreground">
            The link opens the app and signs you in automatically.
          </p>
        </div>
      ) : (
        <form onSubmit={sendMagicLink} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="login-email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              className="w-full rounded-2xl border p-3 text-sm"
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
            <div className="space-y-2 rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-900">
              <p>{error}</p>
              <Link href="/dashboard" className="underline">
                Try Demo Mode
              </Link>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={status === "sending" || !email.trim()}>
            {status === "sending" ? "Sending…" : "Send magic link"}
          </Button>
        </form>
      )}

      <p className="text-sm text-muted-foreground">
        No account needed for a quick try —{" "}
        <Link href="/dashboard" className="underline">
          use Demo Mode
        </Link>{" "}
        without signing in.
      </p>
    </div>
  );
}
