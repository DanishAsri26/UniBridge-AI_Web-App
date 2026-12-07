import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server-client";

/**
 * Magic-link landing point. Supabase redirects here with a code in the query
 * string; we exchange it for a session (sets the auth cookies) and send the
 * user to the dashboard — or back to /login with an error message.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";
  const errorDescription = searchParams.get("error_description");

  if (errorDescription) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorDescription)}`);
  }

  if (code) {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent("The sign-in link expired or was already used. Request a new one.")}`,
    );
  }

  return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent("Missing sign-in code in the link.")}`);
}
