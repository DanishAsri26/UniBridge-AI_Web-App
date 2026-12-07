import { streamChat, modelMain } from "@/lib/ilmu";
import { decoderMessages } from "@/lib/prompts/decoder";
import { extractResultSchema } from "@/lib/pdf";
import { FALLBACK_AFTER_MS, getFallback, isFallbackEnabled } from "@/data/fallback";
import { z } from "zod";

export const maxDuration = 110;

const decodeInputSchema = extractResultSchema.pick({ text: true }).extend({
  /** Optional lecturer hints about the exam; woven into the Exam Prediction. */
  lecturerTips: z.string().max(2000).nullish(),
});

/**
 * Decode request → which cached fallback applies (if any).
 * The demo CS sample is matched by its lecture-text signature; other inputs
 * get no fallback (live ILMU only).
 */
function matchFallback(text: string) {
  if (!isFallbackEnabled()) return undefined;
  if (/CS2040/i.test(text) && /BFS|Breadth-First/i.test(text)) {
    return getFallback("decoder", "cs-lecture-graphs");
  }
  return undefined;
}

/** Stream a cached fallback answer with the same chunked shape as a live one. */
function fallbackStream(entry: NonNullable<ReturnType<typeof matchFallback>>): ReadableStream<string> {
  const chunks = entry.content.match(/[\s\S]{1,60}/g) ?? [];
  let i = 0;
  return new ReadableStream<string>({
    pull(controller) {
      if (i < chunks.length) {
        controller.enqueue(chunks[i++]);
      } else {
        controller.close();
      }
    },
  });
}

export async function POST(req: Request) {
  let lectureText: string;
  let lecturerTips: string | undefined;
  try {
    const body = decodeInputSchema.parse(await req.json());
    if (!body.text.trim()) {
      return Response.json({ error: "Lecture text is empty." }, { status: 400 });
    }
    lectureText = body.text;
    lecturerTips = body.lecturerTips?.trim() ? body.lecturerTips : undefined;  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const fallback = matchFallback(lectureText);

  // Race the live call against FALLBACK_AFTER_MS (demo guard, default off).
  let timer: ReturnType<typeof setTimeout> | null = null;
  let timedOut = false;
  const timeoutPromise = fallback
    ? new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          timedOut = true;
          resolve(null);
        }, FALLBACK_AFTER_MS);
      })
    : null;

  const livePromise = (async () => {
    let stream;
    try {
      stream = streamChat({
        model: modelMain(),
        messages: decoderMessages(lectureText, lecturerTips),
        reasoningEffort: "low",
      });
      await stream.next(); // touch the first token so key/permission errors throw here
      return stream;
    } catch {
      return null;
    }
  })();

  const winner = await (timeoutPromise ? Promise.race([livePromise, timeoutPromise]) : livePromise);
  if (timer) clearTimeout(timer);

  if (winner !== null) {
    const firstDelta = (await winner.next()).value ?? "";
    const rest = new ReadableStream<string>({
      async start(controller) {
        controller.enqueue(firstDelta);
        try {
          for await (const delta of winner) controller.enqueue(delta);
        } catch {
          // mid-stream failure: close cleanly; the client shows what arrived.
        }
        controller.close();
      },
    });
    return new Response(rest, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  // Live call errored or blew the 20 s budget.
  if (fallback) {
    console.warn(
      `[api/decode] serving fallback "${fallback.label}" (${timedOut ? "timeout >20s" : "ILMU error"})`,
    );
    return new Response(fallbackStream(fallback), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Demo-Fallback": "1",
      },
    });
  }

  return Response.json({ error: "ILMU is not responding right now. Please try again." }, { status: 502 });
}
