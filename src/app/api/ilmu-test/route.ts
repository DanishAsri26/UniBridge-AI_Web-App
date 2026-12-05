import { streamChat, modelFast } from "@/lib/ilmu";

export const maxDuration = 110;

export async function POST(req: Request) {
  let prompt: string;
  try {
    const body = (await req.json()) as { prompt?: unknown };
    if (typeof body.prompt !== "string" || !body.prompt.trim()) {
      return new Response(JSON.stringify({ error: "prompt is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    prompt = body.prompt;
  } catch {
    return new Response(JSON.stringify({ error: "invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const upstream = new ReadableStream<string>({
    async start(controller) {
      try {
        for await (const delta of streamChat({
          model: modelFast(),
          messages: [
            { role: "system", content: "You are a helpful assistant. Answer concisely." },
            { role: "user", content: prompt },
          ],
        })) {
          controller.enqueue(delta);
        }
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "ILMU request failed";
        // The client page parses each chunk as a UTF-8 string, so send the
        // error inline as a sentinel line instead of a non-200 status.
        controller.enqueue(`\n[ILMU_ERROR] ${message}\n`);
        controller.close();
      }
    },
  });

  return new Response(upstream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
