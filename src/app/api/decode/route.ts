import { streamChat, modelMain } from "@/lib/ilmu";
import { decoderMessages } from "@/lib/prompts/decoder";
import { extractResultSchema } from "@/lib/pdf";

export const maxDuration = 110;

const decodeInputSchema = extractResultSchema.pick({ text: true });

export async function POST(req: Request) {
  let lectureText: string;
  try {
    const body = decodeInputSchema.parse(await req.json());
    if (!body.text.trim()) {
      return Response.json({ error: "Lecture text is empty." }, { status: 400 });
    }
    lectureText = body.text;
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const upstream = new ReadableStream<string>({
    async start(controller) {
      try {
        for await (const delta of streamChat({
          model: modelMain(),
          messages: decoderMessages(lectureText),
          reasoningEffort: "low",
        })) {
          controller.enqueue(delta);
        }
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "ILMU request failed";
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
