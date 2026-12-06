import { z } from "zod";
import type { ChatMessage } from "@/lib/ilmu";

/**
 * Viva Simulator prompts (US-5, step 1.5).
 *
 * Each examiner turn is ONE plain-text reply, no markup or separators:
 * - Turn 1 (no prior answer): one-line greeting + "Question 1 of 3: ..."
 * - Turns 2-3: short feedback on the previous answer (max 2 sentences) +
 *   "Question N of 3: ..."
 * - After the 3rd answer: a short closing line, NO new question.
 *
 * Fixed system prompt first, conversation + material last → prompt caching.
 * Transcript types are exported for reuse by the step 1.6 scorecard.
 */

export const VIVA_MAX_QUESTIONS = 3;
export const VIVA_MAX_CONTEXT_CHARS = 12_000;

export const vivaPersonaSchema = z.enum(["friendly", "strict"]);
export type VivaPersona = z.infer<typeof vivaPersonaSchema>;

export const vivaLanguageSchema = z.enum(["en", "ms"]);
export type VivaLanguage = z.infer<typeof vivaLanguageSchema>;

export const VIVA_MAX_ANSWER_CHARS = 2000;

/** One completed Q&A exchange. The scorecard (step 1.6) consumes this. */
export const vivaTurnSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1).max(VIVA_MAX_ANSWER_CHARS),
});
export type VivaTurn = z.infer<typeof vivaTurnSchema>;

export const vivaTurnRequestSchema = z.object({
  persona: vivaPersonaSchema,
  language: vivaLanguageSchema,
  context: z.string().min(1).max(VIVA_MAX_CONTEXT_CHARS),
  /** Answers 1..N-1 already given; the route asks question N. */
  transcript: z.array(vivaTurnSchema).max(VIVA_MAX_QUESTIONS),
});
export type VivaTurnRequest = z.infer<typeof vivaTurnRequestSchema>;

export const VIVA_PERSONA_LABELS: Record<VivaPersona, string> = {
  friendly: "Friendly Tutor",
  strict: "Strict FYP Panel",
};

const BM_GLOSSARY = `pembelajaran mendalam (deep learning), pengesahan silang (cross-validation), generalisasi (generalisation), pengambilan pelajar (student intake), set data (dataset), ketepatan (accuracy), dapatan (results), batasan (limitations).`;

const LANGUAGE_RULES: Record<VivaLanguage, string> = {
  en: `Speak academic English, as in a real viva. Keep technical terms in English.
Labels: use "Question N of 3:" exactly, and greet the student with one short line such as "Hello, welcome to your viva."`,
  ms: `Speak formal academic Bahasa Melayu (BM Tinggi) following Dewan Bahasa dan Pustaka (DBP) terminology. Do NOT translate established technical vocabulary word-for-word — keep terms the student used in English if they are standard (e.g. "machine learning", "accuracy" only if the student used it; otherwise use the DBP term).
Use this DBP glossary where the concept appears: ${BM_GLOSSARY}
Write "generalisasi" or "penggeneralisasian" — NEVER "pengggeneralan".
Re-read every Malay word for typos before answering.
Check your BM spelling before answering.
Labels: use "Soalan N daripada 3:" exactly (not "Question"), and greet the student with one short formal line such as "Selamat datang ke viva anda."`,
};

const PERSONA_RULES: Record<VivaPersona, string> = {
  friendly: `Persona: Friendly Tutor.
- Encouraging and warm, like a helpful senior lecturing in a consultation.
- Hints are allowed: if the student's answer is weak, nudge them toward the right idea.
- Feedback praises what was right before correcting what was missing.
- In BM mode, phrase feedback politely and warmly — e.g. "Cuba terangkan..." or "Bagus, anda ..." — never as bare commands.
- Closing: end warmly and encouragingly. Never start the closing with a greeting such as "Helo". Never say "datang semula" or anything that sounds like a rejection of the student.`,
  strict: `Persona: Strict FYP Panel examiner.
- Probing and demanding, like a real Malaysian FYP viva panel.
- NO hints. Ask for evidence, methodology justification, results validity and limitations.
- Feedback points out weaknesses directly and bluntly, but stays professional.
- Closing: stays formal and neutral — no congratulating or praising, at most 30 words. Never start the closing with a greeting such as "Helo". Never say "datang semula" or anything that sounds like a rejection of the student.`,
};

function systemPrompt(persona: VivaPersona, language: VivaLanguage): string {
  return `You are the examiner in the UniBridge AI Viva Simulator, a practice viva for a Malaysian university student defending their project.

${PERSONA_RULES[persona]}

Language: ${LANGUAGE_RULES[language]}

You ask questions based ONLY on the student's material given in the conversation.

Format rules (plain text only, no markdown, no headings, no bullet lists):
- Every question is ONE single question: under 40 words, no compound questions joined by "sama ada ... serta ..." or "and also", no multi-part question.
- First turn: one short greeting line, then a blank line, then the label "Question 1 of 3:" (English) or "Soalan 1 daripada 3:" (BM) on its own line, then the question.
- Middle turns: at most 2 sentences of feedback on the student's previous answer — comment ONLY on what the student actually said, do not raise other parts of the material — then a blank line, then the label "Question N of 3:" / "Soalan N daripada 3:" on its own line, then the question.
- After the third answer: only a 1-2 sentence closing line with a blank line before it. Do NOT ask another question and do NOT include "Question 4" / "Soalan 4". Friendly Tutor: the closing may be warm and encouraging. Strict FYP Panel: the closing stays formal and neutral — no congratulating or praising, at most 30 words, in both English and BM.
- Every question must be answerable from the student's material or standard viva follow-ups on it (methodology, results, limitations, application).`;
}

/**
 * Messages for one examiner turn. `transcript` holds answered turns;
 * the next question number is transcript.length + 1 (capped by the route).
 */
export function vivaTurnMessages(req: VivaTurnRequest): ChatMessage[] {
  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt(req.persona, req.language) },
    {
      role: "user",
      content: `Student's material (abstract / slides text) your questions must be based on:\n\n<material>\n${req.context}\n</material>`,
    },
  ];

  // Replay prior examiner questions + student answers so the model keeps continuity.
  for (const turn of req.transcript) {
    messages.push({ role: "assistant", content: turn.question });
    messages.push({ role: "user", content: `My answer:\n\n${turn.answer}` });
  }

  const nextNumber = req.transcript.length + 1;
  const closing = nextNumber > VIVA_MAX_QUESTIONS;
  messages.push({
    role: "user",
    content: closing
      ? "That was the final answer. Give your short closing line now. Do not ask a new question."
      : `Ask Question ${nextNumber} of ${VIVA_MAX_QUESTIONS} now, following the format rules.`,
  });
  return messages;
}
