"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { isUniversityEmail, LOGIN_EMAIL_ERROR } from "@/lib/supabase/university-email";

/**
 * University sign-in (step 1.7, Flow B). Magic link only — no passwords.
 * .edu.my checked client-side for instant feedback AND server-side by the
 * ILMU-independent Supabase flow (the link only goes to valid addresses).
 */
export function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isUniversityEmail(email)) {
      setStatus("error");
      setError(LOGIN_EMAIL_ERROR);
      return;
    }
    setStatus("sending");
    const supabase = getSupabaseBrowserClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
    const { error: err } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${appUrl}/api/auth/callback`,
        shouldCreateUser: true,
      },
    });
    if (err) {
      setStatus("error");
      setError(err.message);
      return;
    }
    setStatus("sent");
  }

  const urlError = searchParams.get("error");

  return (
    <main className="bg-canvas text-ink flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-md space-y-6">
        <header className="space-y-2 text-center">
          <h1 className="text-display">Sign in</h1>
          <p className="text-body text-ink-2">
            Malaysian university students only — we send a magic link to your
            <span className="font-semibold"> .edu.my </span>email. No password needed.
          </p>
        </header>

        {status === "sent" ? (
          <div className="rounded-card border border-emerald-200 bg-emerald-50 p-4 text-sm">
            ✉️ Magic link sent to <span className="font-semibold">{email}</span>. Check your inbox
            (and spam folder) and open the link to finish signing in.
          </div>
        ) : (
          <form onSubmit={sendMagicLink} className="space-y-3">
            <input
              type="email"
              required
              placeholder="you@university.edu.my"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-field border border-line bg-canvas px-4 py-3 text-body focus-visible:ring-ink focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas outline-none"
              aria-label="University email"
            />
            <button
              type="submit"
              disabled={status === "sending" || email.trim().length === 0}
              className="bg-ink text-canvas w-full rounded-field px-4 py-3 text-body font-semibold disabled:opacity-50"
            >
              {status === "sending" ? "Sending link…" : "Send magic link"}
            </button>
          </form>
        )}

        {(error || urlError) && status !== "sent" && (
          <p className="rounded-card border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            {error || urlError}
          </p>
        )}

        <p className="text-center text-small text-ink-2">
          No .edu.my email?{" "}
          <Link href="/dashboard" className="underline">
            Try Demo Mode
          </Link>{" "}
          — no sign-in needed.
        </p>
      </div>
    </main>
  );
}
