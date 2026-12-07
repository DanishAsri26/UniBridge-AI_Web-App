import { getServerUser, isEmailAllowed, getSupabaseServerClient } from "@/lib/supabase/server";
import { z } from "zod";

export const maxDuration = 30;

/** DB enums: persona uses friendly_tutor / strict_fyp_panel (migration step 0.6). */
const dbPersona = z.enum(["friendly", "strict"]).transform((p) =>
  p === "friendly" ? ("friendly_tutor" as const) : ("strict_fyp_panel" as const),
);

const saveRequestSchema = z.object({
  persona: dbPersona,
  language: z.enum(["en", "ms"]),
  context: z.string().min(1).max(12_000),
  transcript: z
    .array(z.object({ question: z.string().min(1), answer: z.string().min(1) }))
    .length(3),
  score: z.object({
    verdict: z.string().min(1).max(200),
    answers: z.array(z.object({ score: z.number().int().min(1).max(10) })).length(3),
    tips: z.array(z.string().min(1)).length(3),
  }),
});

/**
 * Persist a completed viva round for a signed-in user (step 1.7).
 * Anonymous users (Demo Mode) get 401 and the client stays silent — nothing
 * is ever written without a cookie session, and all writes run with the
 * user's own anon-key session so RLS keeps each user to their own rows.
 */
export async function POST(req: Request) {
  const user = await getServerUser();
  if (!user?.email) {
    return Response.json({ error: "Not signed in." }, { status: 401 });
  }
  if (!isEmailAllowed(user.email)) {
    return Response.json({ error: "Email domain not allowed." }, { status: 403 });
  }

  const parsed = saveRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid viva round payload." }, { status: 400 });
  }
  const { persona, language, context, transcript, score } = parsed.data;

  const supabase = getSupabaseServerClient();
  const overall = Math.round(
    (score.answers.reduce((acc, a) => acc + a.score, 0) / score.answers.length) * 10,
  ) / 10;

  // The material is stored as a text document once per round (documents table).
  const title = context.trim().split("\n")[0]?.slice(0, 100) || "Pasted material";
  const { data: doc, error: docError } = await supabase
    .from("documents")
    .insert({ user_id: user.id, title, source_type: "text", extracted_text: context })
    .select("id")
    .single();
  if (docError || !doc) {
    console.error("[api/viva/save] documents insert failed:", docError?.message);
    return Response.json({ error: "Could not save the material." }, { status: 502 });
  }

  const { data: session, error: sessionError } = await supabase
    .from("viva_sessions")
    .insert({
      user_id: user.id,
      document_id: doc.id,
      persona,
      language,
      overall_score: overall,
      tips: score.tips,
    })
    .select("id")
    .single();
  if (sessionError || !session) {
    console.error("[api/viva/save] viva_sessions insert failed:", sessionError?.message);
    return Response.json({ error: "Could not save the viva round." }, { status: 502 });
  }

  const turns = transcript.map((t, i) => ({
    session_id: session.id,
    turn_no: i + 1,
    question: t.question,
    answer: t.answer,
    clarity_score: score.answers[i]?.score ?? null,
  }));
  const { error: turnsError } = await supabase.from("viva_turns").insert(turns);
  if (turnsError) {
    console.error("[api/viva/save] viva_turns insert failed:", turnsError.message);
    return Response.json({ error: "Could not save the viva turns." }, { status: 502 });
  }

  return Response.json({ ok: true, sessionId: session.id }, { headers: { "Cache-Control": "no-store" } });
}
