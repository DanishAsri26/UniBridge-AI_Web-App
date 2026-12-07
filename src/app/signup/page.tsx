"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";
import { Mascot } from "@/components/layout/mascot";

/**
 * Sign up (US-2 companion to /login): collects full name, email, password and
 * optional university, then creates the account via /api/auth/sign-up. When
 * email confirmation is on the user is told to check their inbox; otherwise
 * the session cookie is already set and they go straight to the dashboard.
 * Demo Mode stays available without any account.
 */
export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [university, setUniversity] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const passwordsMatch = password === confirmPassword;
  const canSubmit =
    status !== "sending" &&
    fullName.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 8 &&
    password.length <= 72 &&
    passwordsMatch;

  async function requestSignUp() {
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          ...(fullName.trim() ? { fullName: fullName.trim() } : {}),
          ...(university.trim() ? { university: university.trim() } : {}),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        needsConfirmation?: boolean;
      } | null;
      if (!res.ok) {
        setError(data?.error ?? `Sign-up failed (${res.status}).`);
        setStatus("idle");
        return;
      }
      if (data?.needsConfirmation) {
        setStatus("sent");
        return;
      }
      // Session already established server-side; go to the dashboard.
      router.push("/dashboard");
    } catch {
      setError("Could not reach the sign-up service. Check your connection and try again.");
      setStatus("idle");
    }
  }

  async function sendSignUp(e: React.FormEvent) {
    e.preventDefault();
    await requestSignUp();
  }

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
                Choose a password. You can also sign in later with a magic link.
              </p>
            </header>
          </div>

          {status === "sent" ? (
            <div className="flex flex-col gap-2" role="status">
              <p className="text-body text-ink">Check your email to confirm your account.</p>
              <p className="text-small text-ink-2">
                We sent a confirmation link to <strong>{email}</strong>. After confirming you can
                sign in with your password or a magic link.
              </p>
            </div>
          ) : (
            <form onSubmit={sendSignUp} className="flex flex-col gap-4">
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
                <label htmlFor="signup-password" className="text-label text-ink-2 uppercase">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    aria-describedby="signup-password-hint"
                    className="bg-canvas border-line focus-visible:ring-ink rounded-field w-full border p-4 pr-12 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    disabled={status === "sending"}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-ink-2 focus-visible:ring-ink absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                  </button>
                </div>
                <p id="signup-password-hint" className="text-small text-ink-2">
                  At least 8 characters
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="signup-confirm" className="text-label text-ink-2 uppercase">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="signup-confirm"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    className="bg-canvas border-line focus-visible:ring-ink rounded-field w-full border p-4 pr-12 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError(null);
                    }}
                    disabled={status === "sending"}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-ink-2 focus-visible:ring-ink absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                  </button>
                </div>
                {confirmPassword.length > 0 && !passwordsMatch && (
                  <p className="text-small" role="alert">
                    Passwords do not match yet.
                  </p>
                )}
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
                    onClick={() => void requestSignUp()}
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
                disabled={!canSubmit}
              >
                {status === "sending" ? "Creating account…" : "Create account"}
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
