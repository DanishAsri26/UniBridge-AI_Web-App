import { z } from "zod";
import { getSupabaseServerClient, isEmailAllowed } from "@/lib/supabase/server";

/**
 * Password sign-up (companion to the magic-link flow). Same optional
 * ALLOWED_EMAIL_DOMAINS allowlist and error messages as send-magic-link.
 * Generic error responses never reveal whether an email already exists, and
 * the password is never logged. Uses the anon-key server client so RLS
 * applies; no schema changes — profile fields travel as user metadata.
 */
const signUpSchema = z.object({
  email: z.string().trim(),
  password: z.string().min(8).max(72),
  fullName: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  university: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export async function POST(req: Request) {
  let email: string;
  let password: string;
  let fullName: string | undefined;
  let university: string | undefined;
  try {
    const body: unknown = await req.json().catch(() => null);
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    const parsed = signUpSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Please enter a valid email and a password of 8 to 72 characters." },
        { status: 400 },
      );
    }
    email = parsed.data.email;
    password = parsed.data.password;
    fullName = parsed.data.fullName;
    university = parsed.data.university;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  // The domain error only fires when a restriction is actually configured.
  if (!isEmailAllowed(email)) {
    return Response.json(
      { error: "Please use your university email, or try Demo Mode" },
      { status: 403 },
    );
  }

  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${new URL(req.url).origin}/api/auth/callback`,
        // User metadata (no schema change); the step 0.6 trigger creates the
        // profiles row from the auth user.
        data: fullName || university ? { full_name: fullName, university } : undefined,
      },
    });
    if (error) {
      // Generic message only: never reveal whether the email is taken.
      console.error("[api/auth/sign-up] signUp failed (details omitted):", error.status);
      return Response.json(
        { error: "Could not create the account. Please try again." },
        { status: 400 },
      );
    }
    // needsConfirmation: email confirmation enabled → no session comes back.
    return Response.json(
      { ok: true, needsConfirmation: !data.session },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("[api/auth/sign-up] Supabase unavailable:", e);
    return Response.json({ error: "Sign-up is not available right now. Please try again." }, { status: 502 });
  }
}
