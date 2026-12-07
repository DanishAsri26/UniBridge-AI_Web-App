import { streamChat, modelFast } from "@/lib/ilmu";
import {
  vivaTurnRequestSchema,
  vivaTurnMessages,
  stripQuestionBlockFromClosing,
  VIVA_MAX_QUESTIONS,
} from "@/lib/prompts/viva";

export const maxDuration = 110;

/**
 * One streamed examiner turn for the Viva Simulator (step 1.5).
 *
 * The client sends { persona, language, context, transcript } where
 * transcript holds completed Q&A turns. The next question number is
 * transcript.length + 1; asking beyond 3 questions or an out-of-order
 * transcript (empty answers) is rejected with 400 so demo data stays valid.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = vivaTurnRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid viva request payload." }, { status: 400 });
  }
  const { persona, language, context, transcript, questionCount } = parsed.data;

  // Out-of-order / incomplete transcripts: every prior turn must have an answer.
  if (transcript.some((t) => !t.answer.trim() || !t.question.trim())) {
    return Response.json(
      { error: "Conversation is out of order. Please start over." },
      { status: 400 },
    );
  }
  if (transcript.length > questionCount) {
    return Response.json(
      { error: `A viva round has at most ${questionCount} questions.` },
      { status: 400 },
    );
  }

  console.log(
    `[api/viva/turn] persona=${persona} language=${language} transcript=${transcript.length}/${questionCount}`,
  );

  // Final turn: the reply must be feedback + closing only. Buffer the whole
  // stream and strip any "Question N of 3" block the model adds by mistake.
  const isFinalTurn = transcript.length >= questionCount;

  try {
    const stream = streamChat({
      model: modelFast(),
      messages: vivaTurnMessages({ persona, language, context, transcript, questionCount }),
      temperature: 1.0,
      signal: req.signal,
    });
    const first = await stream.next(); // touch the first token so key/permission errors throw here

    return new Response(
      new ReadableStream<string>({
        async start(controller) {
          if (isFinalTurn) {
            try {
              let text = first.done ? "" : first.value;
              if (!first.done) {
                for await (const delta of stream) text += delta;
              }
              controller.enqueue(stripQuestionBlockFromClosing(text));
            } catch (e) {
              controller.error(e);
              return;
            }
            controller.close();
            return;
          }
          if (!first.done) controller.enqueue(first.value);
          try {
            for await (const delta of stream) controller.enqueue(delta);
          } catch (e) {
            // Mid-stream failure: error the stream so the client knows the
            // reply was cut off and offers Retry, instead of treating the
            // partial question as complete.
            controller.error(e);
            return;
          }
          controller.close();
        },
      }),
      { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("[api/viva/turn] ILMU call failed:", e);
    return Response.json(
      { error: "ILMU is not responding right now. Please try again." },
      { status: 502 },
    );
  }
}
