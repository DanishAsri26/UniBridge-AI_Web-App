import { z } from "zod";
import { getSupabaseServerClient, isEmailAllowed } from "@/lib/supabase/server";

/**
 * Send a Supabase magic link (PKCE flow). The email-domain allowlist is
 * enforced here on the server, never only in the form.
 *
 * Optional fullName/university (from /signup) travel in options.data as
 * full_name/university so Supabase stores them as user metadata; requests
 * without them behave exactly as before.
 */
const sendMagicLinkSchema = z.object({
  email: z.string().trim(),
  fullName: z
    .string()
    .trim()
    .max(100, "Name and university are limited to 100 characters.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  university: z
    .string()
    .trim()
    .max(100, "Name and university are limited to 100 characters.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export async function POST(req: Request) {
  let email: string;
  let fullName: string | undefined;
  let university: string | undefined;
  try {
    const body: unknown = await req.json().catch(() => null);
    // A non-object body (bad JSON, arrays, strings) gets the generic message;
    // the 100-character message only covers name/university length errors.
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    const parsed = sendMagicLinkSchema.safeParse(body);
    if (!parsed.success) {
      const tooLong = parsed.error.issues.some((issue) => issue.code === "too_big");
      return Response.json(
        {
          error: tooLong
            ? "Name and university are limited to 100 characters."
            : "Invalid request.",
        },
        { status: 400 },
      );
    }
    email = parsed.data.email;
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
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${new URL(req.url).origin}/api/auth/callback`,
        // User metadata: picked up by the step 0.6 trigger to fill profiles
        // (profiles.email is set by the trigger; extra fields live here).
        data: fullName || university ? { full_name: fullName, university } : undefined,
      },
    });
    if (error) {
      console.error("[api/auth/send-magic-link] signInWithOtp failed:", error.message);
      return Response.json({ error: "Could not send the sign-in email. Please try again." }, { status: 502 });
    }
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[api/auth/send-magic-link] Supabase unavailable:", e);
    return Response.json({ error: "Sign-in is not available right now. Please try again." }, { status: 502 });
  }
}
