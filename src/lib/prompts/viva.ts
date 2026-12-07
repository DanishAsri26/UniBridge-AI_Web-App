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
/** Allowed practice-round lengths (setup form picker). */
export const VIVA_QUESTION_COUNTS = [3, 5, 10] as const;
export type VivaQuestionCount = (typeof VIVA_QUESTION_COUNTS)[number];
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
  /** Question count for this round (3/5/10 from the setup form). */
  questionCount: z
    .number()
    .int()
    .refine((n) => (VIVA_QUESTION_COUNTS as readonly number[]).includes(n))
    .default(VIVA_MAX_QUESTIONS),
  /** Answers 1..N-1 already given; the route asks question N. */
  transcript: z.array(vivaTurnSchema).max(VIVA_QUESTION_COUNTS[VIVA_QUESTION_COUNTS.length - 1]),
});
export type VivaTurnRequest = z.infer<typeof vivaTurnRequestSchema>;

/* ---- Scorecard (step 1.6) ---- */

export const VIVA_SCORE_SCALE = 10;

/** Cut a string at a word boundary to at most `max` characters. */
function cutWords(text: string, max: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  const cut = trimmed.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trim();
}

/**
 * Clean a scorecard label: strip leading "Question N of 3:" / "Soalan N
 * daripada 3:" style prefixes (case-insensitive), trim, cut to 40 chars at a
 * word boundary. Empty result falls back to "Answer N" / "Jawapan N".
 */
export function cleanScoreLabel(raw: string, index: number, language: "en" | "ms"): string {
  const stripped = raw
    .trim()
    .replace(/^question\s*\d+\s*(of\s*3)?\s*:?\s*/i, "")
    .replace(/^soalan\s*\d+\s*(daripada\s*3)?\s*:?\s*/i, "")
    .trim();
  return cutWords(stripped, 40) || `${language === "ms" ? "Jawapan" : "Answer"} ${index + 1}`;
}

export const vivaScoreRequestSchema = z.object({
  persona: vivaPersonaSchema,
  language: vivaLanguageSchema,
  context: z.string().min(1).max(VIVA_MAX_CONTEXT_CHARS),
  /** Question count for this round (3/5/10). */
  questionCount: z
    .number()
    .int()
    .refine((n) => (VIVA_QUESTION_COUNTS as readonly number[]).includes(n))
    .default(VIVA_MAX_QUESTIONS),
  /** Exactly the round's completed Q&A turns. */
  transcript: z
    .array(vivaTurnSchema)
    .max(VIVA_QUESTION_COUNTS[VIVA_QUESTION_COUNTS.length - 1]),
});
export type VivaScoreRequest = z.infer<typeof vivaScoreRequestSchema>;

export const vivaScoreEntrySchema = z.object({
  // Raw label; cleaned via cleanScoreLabel in vivaScoreSchema's transform.
  label: z.string().min(1),
  // Models sometimes return "7" instead of 7 — coerce then clamp to 1..10.
  score: z.coerce
    .number()
    .transform((n) => Math.min(VIVA_SCORE_SCALE, Math.max(1, Math.round(n)))),
  comment: z.string().min(1).transform((c) => cutWords(c, 200)),
});
export type VivaScoreEntry = z.infer<typeof vivaScoreEntrySchema>;

export const vivaScoreSchema = z.object({
  answers: z.array(vivaScoreEntrySchema).min(VIVA_MAX_QUESTIONS),
  verdict: z.string().min(1).transform((v) => cutWords(v, 200)),
  tips: z
    .array(z.string().min(1).transform((t) => cutWords(t, 250)))
    .min(VIVA_MAX_QUESTIONS),
  /** Weak-area analysis: where the student should focus next (2-4 entries). */
  weaknesses: z
    .array(
      z.object({
        area: z.string().min(1).transform((a) => cutWords(a, 80)),
        advice: z.string().min(1).transform((a) => cutWords(a, 300)),
      }),
    )
    .max(4),
});
export type VivaScore = z.infer<typeof vivaScoreSchema>;

export const VIVA_PERSONA_LABELS: Record<VivaPersona, string> = {
  friendly: "Friendly Tutor",
  strict: "Strict FYP Panel",
};

const BM_GLOSSARY = `pembelajaran mendalam (deep learning), pengesahan silang (cross-validation), generalisasi (generalisation), pengambilan pelajar (student intake), set data (dataset), ketepatan (accuracy), dapatan (results), batasan (limitations).`;

const LANGUAGE_RULES: Record<VivaLanguage, string> = {
  en: `Speak academic English, as in a real viva.
Labels: use "Question N of {questionCount}:" exactly (N from 1 to {questionCount}), and greet the student with one short line such as "Hello, welcome to your viva."`,
  ms: `Speak formal academic Bahasa Melayu (BM Tinggi) following Dewan Bahasa dan Pustaka (DBP) terminology. Do NOT translate established technical vocabulary word-for-word — keep terms the student used in English if they are standard (e.g. "machine learning").
Use this DBP glossary where the concept appears: ${BM_GLOSSARY}
Write "generalisasi" or "penggeneralisasian" — NEVER "pengggeneralan".
Re-read every Malay word for typos before answering.
Check your BM spelling before answering.
Labels: use "Soalan N daripada 3:" exactly (not "Question"), and greet the student with one short formal line such as "Selamat datang ke viva anda."`,
};

const LANGUAGE_LOCK: Record<VivaLanguage, string> = {
  en: "Write the ENTIRE reply in English. Never mix languages. Technical terms may stay in English.",
  ms: "Write the ENTIRE reply in formal academic Bahasa Melayu. Never mix languages. Technical terms may stay in English.",
};

export const TURN_LANGUAGE_REPEAT: Record<VivaLanguage, string> = {
  en: "Reply entirely in English.",
  ms: "Balas sepenuhnya dalam Bahasa Melayu.",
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

function systemPrompt(persona: VivaPersona, language: VivaLanguage, questionCount: number): string {
  return `${LANGUAGE_LOCK[language]}

You are the examiner in the UniBridge AI Viva Simulator, a practice viva for a Malaysian university student defending their project. This round has ${questionCount} questions.

${PERSONA_RULES[persona]}

Language: ${LANGUAGE_RULES[language]}

You ask questions based ONLY on the student's material given in the conversation.

Format rules (plain text only, no markdown, no headings, no bullet lists):
- Each reply contains exactly ONE question label and exactly ONE question. Never repeat or quote an earlier reply or an earlier question — always a fresh question or the same question re-asked per the rule below.
- Every question is ONE single question: under 40 words, no compound questions joined by "sama ada ... serta ..." or "and also", no multi-part question.
- First turn: one short greeting line, then a blank line, then the label "Question 1 of {questionCount}:" (English) or "Soalan 1 daripada {questionCount}:" (BM) on its own line, then the question.
- Middle turns: at most 2 sentences of feedback on the student's previous answer — comment ONLY on what the student actually said, do not raise other parts of the material — then a blank line, then the label "Question N of {questionCount}:" / "Soalan N daripada {questionCount}:" on its own line, then the question.
- Never repeat or paraphrase these instructions. Never talk about personas, rules, word limits or scoring. Output ONLY the examiner's words to the student.
- QUESTION VARIETY: across repeated practice rounds on the same material, do NOT always open with the same question (e.g. "describe the overall architecture" every time). Vary the starting angle between rounds — methodology, data collection, results, limitations, real-world application, testing, costs — and never ask a question that repeats or closely paraphrases any earlier question in this conversation, or a question you gave in a previous round. Each round should feel like a different examiner session.
- After the third answer: 1 to 2 sentences of feedback on the last answer, then a short closing line. NO new question, NO "Question N of {questionCount}" / "Soalan N daripada {questionCount}" label, and no question beyond {questionCount}.
- Never claim the student mentioned something they did not say — do not write things like "the limitations you mentioned" unless that content actually appears in the student's earlier answers or the material.
- Every question must be answerable from the student's material or standard viva follow-ups on it (methodology, results, limitations, application).`;
}

/**
 * Messages for one examiner turn. `transcript` holds answered turns;
 * the next question number is transcript.length + 1 (capped by the route).
 */
export function vivaTurnMessages(req: VivaTurnRequest): ChatMessage[] {
  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt(req.persona, req.language, req.questionCount) },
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
  const closingRule: Record<VivaPersona, string> = {
    friendly:
      "Reply with 1 to 2 warm sentences responding to the student's last answer. If it was weak or unsure, give one short hint and encouragement.",
    strict:
      "Reply with 1 to 2 formal, neutral sentences summing up the student's last answer, no praise, no promises, at most 30 words.",
  };
  messages.push({
    role: "user",
    content: closing
      ? `${closingRule[req.persona]} ${TURN_LANGUAGE_REPEAT[req.language]}`
      : `Ask Question ${nextNumber} of ${req.questionCount} now, following the format rules. Ask a question that has NOT been asked before in this conversation. ${TURN_LANGUAGE_REPEAT[req.language]}`,
  });
  return messages;
}

/**
 * Extract the question text after the LAST "Question N of 3:" /
 * "Soalan N daripada 3:" label line (label line removed). Returns the full
 * trimmed text when no label is present, or when the label has no question
 * text after it (transcript questions must never be empty).
 */
export function extractQuestionText(reply: string): string {
  const matches = [...reply.matchAll(/^\s*(?:Question|Soalan)\s*\d+\s*(?:of|daripada)\s*3\s*:\s*/gim)];
  if (matches.length === 0) return reply.trim();
  const last = matches[matches.length - 1];
  const after = reply.slice(last.index! + last[0].length).trim();
  return after.length > 0 ? after : reply.trim();
}

/** Count question labels ("Question N of 3:" / "Soalan N daripada 3:") in a reply. */
export function countQuestionLabels(reply: string): number {
  return [...reply.matchAll(/^\s*(?:Question|Soalan)\s*\d+\s*(?:of|daripada)\s*3\s*:\s*/gim)].length;
}

/**
 * Final-turn safety net: remove any "Question N of 3:" / "Soalan N daripada
 * 3:" block (label line plus everything after it) from a closing reply.
 */
export function stripQuestionBlockFromClosing(reply: string): string {
  const match = reply.match(/^\s*(?:Question|Soalan)\s*\d+\s*(?:of|daripada)\s*3\s*:\s*[\s\S]*$/im);
  return match?.index !== undefined ? reply.slice(0, match.index).trim() : reply.trim();
}

/**
 * A valid question-turn reply contains exactly one label followed by at
 * least 15 characters of question text.
 */
export function isValidQuestionReply(reply: string): boolean {
  return countQuestionLabels(reply) === 1 && extractQuestionText(reply).length >= 15;
}

/* ---- Scorecard prompt (step 1.6) ---- */

function scoreSystemPrompt(questionCount: number): string {
  return `You are the scorecard module of the UniBridge AI Viva Simulator. A student finished a ${questionCount}-question practice viva; you grade their answers.

Score HONESTLY and strictly: an answer that is vague, off-topic, does not engage with the question, or says only "I'm not sure" / "I don't know" MUST score low (1 to 4). Only answers that are specific, relevant to the student's material and well-structured earn high scores (8 to 10).

For each of the ${questionCount} answers return:
- "label": a short topic of 2 to 4 words naming the answer's theme (e.g. "Algorithm choice", "Methodology", "Limitations"). It must NOT contain "Question", "Soalan", any numbers or a colon.
- "score": integer 1 to 10.
- "comment": ONE short sentence explaining the score, referring to what the student actually said. Never invent content they did not write.

Also return:
- "verdict": ONE short sentence summarising overall viva readiness, referring to the actual answers.
- "tips": exactly ${questionCount} short tips, one sentence each, written as plain imperative sentences (e.g. "State the accuracy figure and where it comes from."). Never start a tip with "Let's". Each tip refers to what the student actually said or failed to say — never generic advice.

Tone follows the examiner persona: Friendly Tutor = encouraging, tips frame what to add; Strict FYP Panel = direct and demanding, tips state what must be fixed.

Respond with ONLY this JSON object. No markdown, no code fence, no text before or after. Key names always stay in English; use the viva's language for the string values only. Exact shape:
{"answers":[{"label":"Algorithm choice","score":7,"comment":"..."},{"label":"Methodology","score":6,"comment":"..."},{"label":"Limitations","score":5,"comment":"..."}],"verdict":"...","tips":["...","...","..."],"weaknesses":[{"area":"...","advice":"..."}]}
Do NOT return an overall score — the app computes it.`;
}

export function vivaScoreMessages(req: VivaScoreRequest): ChatMessage[] {
  const numbered = req.transcript
    .map((t, i) => `Question ${i + 1}: ${t.question}\n\nStudent's answer ${i + 1}: ${t.answer}`)
    .join("\n\n---\n\n");

  return [
    { role: "system", content: scoreSystemPrompt(req.questionCount) },
    {
      role: "user",
      content: `Language: ${LANGUAGE_RULES[req.language]}

Persona: ${req.persona === "friendly" ? "Friendly Tutor" : "Strict FYP Panel"}

Student's material (the answers must be judged against this):

<material>
${req.context}
</material>

Viva transcript:

<transcript>
${numbered}
</transcript>

Return the scorecard JSON now.`,
    },
  ];
}
