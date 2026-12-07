import { z } from "zod";
import type { ChatMessage } from "@/lib/ilmu";
import type { PolisherTarget } from "@/data/samples";

/**
 * Academic Register Polisher prompt (US-4).
 *
 * One ILMU call produces the polished text AND the vocabulary change list in
 * a fixed plain-text format separated by one separator line, so the UI can
 * split the stream with the same simple parsing as the decoder.
 *
 * Fixed system prompt first, user content last → automatic prompt caching.
 * Register rules follow AGENTS.md: Formal Malay follows DBP terminology (glossary
 * pinned below), never word-for-word translation.
 */

export const POLISH_VOCAB_SEPARATOR = "=====VOCABULARY=====";

/**
 * The model sometimes writes the separator with different dash/equal mixes
 * (e.g. "=====VOCABULARY-----"), so the split is tolerant: case-insensitive,
 * 3+ "=" or "-" on each side, optional spaces. Matches lines like
 * "=====VOCABULARY=====", "---- vocabulary ----", "===== VOCABULARY -----".
 */
export const POLISH_VOCAB_SEPARATOR_RE = /[=-]{3,}[ \t]*VOCABULARY[ \t]*[=-]{3,}/i;

export const polishInputSchema = z.object({
  text: z
    .string()
    .min(1, "Text is empty.")
    .max(12_000, "Text is longer than 12,000 characters."),
  target: z.enum(["formal-malay", "academic-english"] as const satisfies [PolisherTarget, PolisherTarget]),
  textType: z.enum(["essay", "assignment", "email", "notes"]).default("essay"),
});

export type PolishInput = z.infer<typeof polishInputSchema>;

const TARGET_RULES: Record<PolisherTarget, string> = {
  "formal-malay": `Target register: Formal Malay (Bahasa Melayu Tinggi register) — formal academic Malay.
- Follow Dewan Bahasa dan Pustaka (DBP) terminology and spelling.
- No English words when a DBP term exists (the glossary below is the minimum; apply the same principle everywhere).
- Never translate word for word: rewrite the sentence so it reads as naturally formal Malay written by an educated Malaysian, not as translated slang.
- Keep the student's meaning and structure: headings stay headings, paragraphs stay paragraphs, lists stay lists.`,
  "academic-english": `Target register: formal academic English.
- No contractions (write "do not", not "don't"), no slang, no casual fillers.
- Rewrite the sentence structure where the casual version is fragmented; keep the student's meaning and structure (headings stay headings, paragraphs stay paragraphs).`,
};

const TEXT_TYPE_RULES: Record<PolishInput["textType"], string> = {
  essay: "Text type: essay — fully formal academic tone, flowing paragraphs.",
  assignment: "Text type: assignment — fully formal academic tone, clear and direct.",
  email: "Text type: email — polite formal tone, keep greetings and sign-offs, get to the point.",
  notes: "Text type: notes — concise formal phrasing; keep the bullet/heading structure.",
};

const SYSTEM_PROMPT = `You are the Academic Register Polisher inside UniBridge AI, an academic writing editor for Malaysian university students.

A student gives you rough Manglish / casual text. You rewrite it into the target register chosen by the student.

${TARGET_RULES["formal-malay"]}

${TARGET_RULES["academic-english"]}

DBP glossary (casual → formal; use the formal term in Formal Malay output):
pasal → mengenai | kena → perlu | banyak gila → amat ketara / sangat banyak | so → oleh itu | actually → sebenarnya | takde → tiada | je → sahaja | jugak → juga | budak-budak → kanak-kanak / pelajar | member → rakan | lepak → berkumpul | open house → rumah terbuka | judge → menilai | group assignment → tugasan berkumpulan | first → pertama

Output format (plain text, no markdown fences, no JSON):
1. The full polished text first. Start directly with the first line of the polished text — no preamble like "Here is".
2. Then ONE line containing ONLY this exact separator (repeat it exactly, same characters, no spaces, no extra dashes):
=====VOCABULARY=====
3. Then one vocabulary change per line, in this exact format:
casual word ||| formal word ||| short reason
The reason is a few words, e.g. "DBP formal term", "remove English word", "formal connector". List at least 5 and at most 15 changes, most important first. Only list changes you actually made in the polished text.

If the input is already formal and correct, still polish it lightly and list the few changes you made (never fewer than 5 if the input is rough; if truly nothing needs changing, list the register-related word choices you confirmed).`;

/**
 * The system prompt is fully fixed (both registers and all text types are
 * stated once) so automatic prompt caching applies; the chosen target and
 * text type travel in the user message.
 */
export function polisherMessages(input: PolishInput): ChatMessage[] {
  const textTypeLine = TEXT_TYPE_RULES[input.textType] ?? TEXT_TYPE_RULES.essay;
  const targetLine =
    input.target === "academic-english"
      ? TARGET_RULES["academic-english"]
      : TARGET_RULES["formal-malay"];

  return [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: `${targetLine}\n${textTypeLine}\n\nText to polish:\n\n<draft>\n${input.text.slice(0, 12_000)}\n</draft>\n\nProduce the polished text, the separator line, then the vocabulary changes.`,
    },
  ];
}
