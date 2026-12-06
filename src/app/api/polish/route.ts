import { z } from "zod";
import { streamChat, modelMain } from "@/lib/ilmu";
import { polisherMessages, polishInputSchema } from "@/lib/prompts/polisher";
import { FALLBACK_AFTER_MS, getFallback, isFallbackEnabled } from "@/data/fallback";

export const maxDuration = 110;

/**
 * Polish request → which cached fallback applies (if any). The MPU demo
 * sample is matched by its title signature; other inputs get no fallback.
 * Den adds the polisher fallback entry later — until then getFallback
 * returns undefined and we fall through to the normal 502.
 */
function matchFallback(text: string) {
  if (!isFallbackEnabled()) return undefined;
  if (/Perpaduan dalam Masyarakat Majmuk/i.test(text)) {
    return getFallback("polisher", "mpu-essay-perpaduan");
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
  let input: ReturnType<typeof polishInputSchema.parse>;
  try {
    input = polishInputSchema.parse(await req.json());
    if (!input.text.trim()) {
      return Response.json({ error: "Text is empty." }, { status: 400 });
    }
  } catch (e) {
    const message = e instanceof z.ZodError ? e.issues[0]?.message : undefined;
    return Response.json({ error: message ?? "Invalid request body." }, { status: 400 });
  }

  const fallback = matchFallback(input.text);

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
        messages: polisherMessages(input),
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
      `[api/polish] serving fallback "${fallback.label}" (${timedOut ? "timeout >20s" : "ILMU error"})`,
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
