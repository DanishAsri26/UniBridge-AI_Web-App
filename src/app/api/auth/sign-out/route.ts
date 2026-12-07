import { getSupabaseServerClient } from "@/lib/supabase/server";

/** Sign the current user out (clears the auth cookies). */
export async function POST() {
  try {
    const supabase = getSupabaseServerClient();
    await supabase.auth.signOut();
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[api/auth/sign-out] failed:", e);
    return Response.json({ error: "Sign out failed. Please try again." }, { status: 502 });
  }
}
