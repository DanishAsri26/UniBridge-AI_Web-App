import { getSupabaseServerClient, isEmailAllowed } from "@/lib/supabase/server";

/**
 * Send a Supabase magic link (PKCE flow). The email-domain allowlist is
 * enforced here on the server, never only in the form.
 */
export async function POST(req: Request) {
  let email: string;
  try {
    const body = (await req.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim() : "";
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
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
