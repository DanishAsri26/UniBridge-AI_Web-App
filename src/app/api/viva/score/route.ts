import { chatJSON, modelMain } from "@/lib/ilmu";
import {
  vivaScoreRequestSchema,
  vivaScoreSchema,
  vivaScoreMessages,
  cleanScoreLabel,
} from "@/lib/prompts/viva";
import { FALLBACK_AFTER_MS, getFallback, isFallbackEnabled } from "@/data/fallback";

export const maxDuration = 110;

/**
 * Score request → which cached fallback applies (if any). The demo FYP sample
 * is matched by its abstract signature; other transcripts get no fallback.
 */
function matchFallback(context: string) {
  if (!isFallbackEnabled()) return undefined;
  if (/Smart Parking/i.test(context)) {
    return getFallback("viva", "fyp-abstract-smart-parking");
  }
  return undefined;
}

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

  const fallback = matchFallback(parsed.data.context);

  // Race the live call against FALLBACK_AFTER_MS (demo guard, default off).
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = fallback
    ? new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), FALLBACK_AFTER_MS);
      })
    : null;

  const livePromise = (async () => {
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
      return score;
    } catch {
      if (req.signal.aborted) return null;
      console.error("[api/viva/score] scoring failed");
      return null;
    }
  })();

  const winner = await (timeoutPromise ? Promise.race([livePromise, timeoutPromise]) : livePromise);
  if (timer) clearTimeout(timer);

  if (winner !== null) {
    return Response.json(winner, { headers: { "Cache-Control": "no-store" } });
  }

  // Live call errored or blew the 20 s budget.
  if (fallback) {
    console.warn(
      `[api/viva/score] serving fallback "${fallback.label}" (${winner === null && !req.signal.aborted && !timer ? "error" : "timeout >20s"})`,
    );
    return Response.json(JSON.parse(fallback.content), {
      headers: { "Cache-Control": "no-store", "X-Demo-Fallback": "1" },
    });
  }

  return new Response(null, { status: req.signal.aborted ? 499 : 502 });
}

