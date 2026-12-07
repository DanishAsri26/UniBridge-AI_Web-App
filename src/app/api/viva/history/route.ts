import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * GET /api/viva/history — the signed-in user's last 10 viva rounds (clarity
 * score per round for the chart, plus session metadata for the recent list).
 * 401 when anonymous: the /history page falls back to Demo Mode placeholder
 * data for that case. RLS guarantees only the user's own rows are visible.
 */
export async function GET() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: "Sign in to see your saved viva rounds." }, { status: 401 });
  }

  const { data: sessions, error } = await supabase
    .from("viva_sessions")
    .select("id, persona, overall_score, created_at, documents(title)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("[api/viva/history] sessions query failed:", error.message);
    return Response.json({ error: "Could not load your viva history." }, { status: 502 });
  }

  const rounds = (sessions ?? []).map((s, i) => ({
    id: s.id,
    // Chart order: oldest first (R1 = earliest of the last 10).
    round: `R${(sessions?.length ?? 0) - i}`,
    score: s.overall_score,
    persona: s.persona,
    createdAt: s.created_at,
    title: (s.documents as { title?: string } | null)?.title ?? "Viva round",
  }));

  return Response.json(
    { rounds: rounds.reverse() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
