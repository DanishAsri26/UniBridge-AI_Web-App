import { NextResponse } from "next/server";
import { getSupabaseServerClient, isEmailAllowed } from "@/lib/supabase/server";

/**
 * PKCE callback: exchange the ?code= from the magic-link email for a session
 * (cookies set server-side), then continue to the dashboard. Enforce the
 * allowlist here too, so a link minted for a non-allowed email cannot sign in.
 */
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const code = new URL(req.url).searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.user) {
      console.error("[api/auth/callback] exchange failed:", error?.message);
      return NextResponse.redirect(`${origin}/login?error=expired`);
    }
    if (!isEmailAllowed(data.user.email ?? "")) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/login?error=domain`);
    }
    return NextResponse.redirect(`${origin}/dashboard`);
  } catch (e) {
    console.error("[api/auth/callback] Supabase unavailable:", e);
    return NextResponse.redirect(`${origin}/login?error=unavailable`);
  }
}
