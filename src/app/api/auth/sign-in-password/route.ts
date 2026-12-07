import { z } from "zod";
import { getSupabaseServerClient, isEmailAllowed } from "@/lib/supabase/server";

/**
 * Password sign-in (companion to the magic-link flow). Same optional
 * ALLOWED_EMAIL_DOMAINS allowlist. Failures return one generic message so
 * the endpoint never reveals whether an email exists; the password is never
 * logged. Uses the anon-key server client so RLS applies.
 */
const signInSchema = z.object({
  email: z.string().trim(),
  password: z.string().min(1).max(72),
});

export async function POST(req: Request) {
  let email: string;
  let password: string;
  try {
    const body: unknown = await req.json().catch(() => null);
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    const parsed = signInSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    email = parsed.data.email;
    password = parsed.data.password;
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
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      // One generic message for wrong password, unknown email, etc.
      console.error("[api/auth/sign-in-password] signInWithPassword rejected (details omitted):", error?.status);
      return Response.json({ error: "Incorrect email or password." }, { status: 401 });
    }

    // Best-effort profile fill from sign-up metadata (same pattern as the
    // PKCE callback): copy university into the user's own profiles row when
    // it is still null. Failures never block sign-in.
    try {
      const metadata = (data.user.user_metadata ?? {}) as { university?: unknown };
      const university = typeof metadata.university === "string" ? metadata.university.trim() : "";
      if (university) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("university")
          .eq("id", data.user.id)
          .single();
        if (profile && profile.university === null) {
          const { error: updateError } = await supabase
            .from("profiles")
            .update({ university })
            .eq("id", data.user.id);
          if (updateError) {
            console.error("[api/auth/sign-in-password] profiles university update failed:", updateError.message);
          }
        }
      }
    } catch (profileError) {
      console.error("[api/auth/sign-in-password] profile fill skipped:", profileError);
    }

    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[api/auth/sign-in-password] Supabase unavailable:", e);
    return Response.json({ error: "Sign-in is not available right now. Please try again." }, { status: 502 });
  }
}
