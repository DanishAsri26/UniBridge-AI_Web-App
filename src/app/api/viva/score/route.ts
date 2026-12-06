import { chatJSON, modelMain } from "@/lib/ilmu";
import {
  vivaScoreRequestSchema,
  vivaScoreSchema,
  vivaScoreMessages,
  cleanScoreLabel,
} from "@/lib/prompts/viva";

export const maxDuration = 110;

/**
 * Scorecard for a completed 3-question viva round (step 1.6).
 * One non-streaming JSON call on ILMU_MODEL_MAIN (reasoning_effort low);
 * overall score is computed client-side from the three per-answer scores.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = vivaScoreRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Scoring needs a complete 3-question transcript with material." },
      { status: 400 },
    );
  }

  try {
    const score = await chatJSON({
      model: modelMain(),
      messages: vivaScoreMessages(parsed.data),
      parse: (raw) => {
        let json: unknown;
        try {
          json = JSON.parse(raw);
        } catch (e) {
          console.error(
            `[api/viva/score] JSON.parse failed. Raw model text (first 1500 chars):\n${raw.slice(0, 1500)}`,
            e,
          );
          throw e;
        }
        const result = vivaScoreSchema.safeParse(json);
        if (!result.success) {
          console.error(
            `[api/viva/score] Schema validation failed. Raw model text (first 1500 chars):\n${raw.slice(0, 1500)}\nZod issues:`,
            result.error.issues,
          );
          throw new Error("Scorecard JSON failed schema validation");
        }
        return {
          ...result.data,
          answers: result.data.answers.map((a, i) => ({
            ...a,
            label: cleanScoreLabel(a.label, i, parsed.data.language),
          })),
        };
      },
      reasoningEffort: "low",
      signal: req.signal,
    });
    return Response.json(score, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (req.signal.aborted) return new Response(null, { status: 499 });
    console.error("[api/viva/score] scoring failed:", e);
    return Response.json(
      { error: "Scoring is not responding right now. Please try again." },
      { status: 502 },
    );
  }
}
