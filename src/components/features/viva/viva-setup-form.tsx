"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { VIVA_PERSONA_LABELS, VIVA_MAX_CONTEXT_CHARS, VIVA_MAX_QUESTIONS, VIVA_QUESTION_COUNTS, type VivaLanguage, type VivaPersona } from "@/lib/prompts/viva";
import { FYP_SAMPLE } from "./fyp-sample";

export type VivaSetup = {
  persona: VivaPersona;
  language: VivaLanguage;
  context: string;
  /** Chosen round length (3/5/10). */
  questionCount: number;
};

type VivaSetupFormProps = {
  started: boolean;
  /** Pre-filled material (used by "Switch persona" so the text is kept). */
  initialContext?: string;
  /** Persona pre-selected from a sample's defaults (dashboard card link). */
  initialPersona?: VivaPersona;
  onStart: (setup: VivaSetup) => void;
};

/**
 * Setup: paste material, pick persona and language, start the viva.
 * Hidden once the round starts (the chat takes over).
 */
export function VivaSetupForm({
  started,
  initialContext,
  initialPersona,
  onStart,
}: VivaSetupFormProps) {
  const [persona, setPersona] = useState<VivaPersona>(initialPersona ?? "friendly");
  const [language, setLanguage] = useState<VivaLanguage>("en");
  const [questionCount, setQuestionCount] = useState<number>(VIVA_MAX_QUESTIONS);
  const [context, setContext] = useState(initialContext ?? "");
  // The page's sample context arrives via an effect after first render (the
  // ?sample= param is read client-side), so sync it in when it appears.
  const initialContextRef = useRef(initialContext ?? "");
  useEffect(() => {
    if (initialContext && !initialContextRef.current) {
      initialContextRef.current = initialContext;
      setContext(initialContext);
    }
  }, [initialContext]);
  const tooLong = context.length > VIVA_MAX_CONTEXT_CHARS;

  if (started) return null;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="viva-context" className="text-small text-ink-2 font-medium">
          Your material (abstract or slides text)
        </label>
        <textarea
          id="viva-context"
          className="bg-canvas rounded-field border-line focus-visible:ring-ink min-h-40 w-full border p-4 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
          placeholder="Paste your FYP abstract or slides text here…"
          value={context}
          onChange={(e) => setContext(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setContext(FYP_SAMPLE)}>
            Use FYP sample
          </Button>
          <span className={`text-label ${tooLong ? "text-revision-strong" : "text-ink-2"}`}>
            {context.length}/{VIVA_MAX_CONTEXT_CHARS} characters
          </span>
        </div>
        {tooLong && (
          <p className="text-small text-revision-strong">
            Your material is too long — trim it to {VIVA_MAX_CONTEXT_CHARS} characters or fewer.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="space-y-2">
          <legend className="text-small text-ink-2 font-medium">Examiner persona</legend>
          {(["friendly", "strict"] as const).map((p) => (
            <label key={p} className="flex items-center gap-2 text-body text-ink">
              <input
                type="radio"
                name="persona"
                checked={persona === p}
                onChange={() => setPersona(p)}
              />
              {VIVA_PERSONA_LABELS[p]}
              <span className="text-label text-ink-2">
                {p === "friendly" ? "Encouraging, hints allowed" : "Probing, no hints"}
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-small text-ink-2 font-medium">Viva language</legend>
          {(["en", "ms"] as const).map((l) => (
            <label key={l} className="flex items-center gap-2 text-body text-ink">
              <input
                type="radio"
                name="language"
                checked={language === l}
                onChange={() => setLanguage(l)}
              />
              {l === "en" ? "English" : "Bahasa Melayu (Formal academic)"}
            </label>
          ))}
        </fieldset>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-small text-ink-2 font-medium">Number of questions</legend>
        <div className="flex flex-wrap gap-2">
          {VIVA_QUESTION_COUNTS.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setQuestionCount(count)}
              aria-pressed={questionCount === count}
              className={`rounded-field border px-4 py-1.5 text-body transition-colors ${
                questionCount === count
                  ? "bg-ink text-canvas border-ink font-semibold"
                  : "bg-canvas border-line text-ink hover:bg-panel"
              }`}
            >
              {count} questions
            </button>
          ))}
        </div>
      </fieldset>

      <Button
        size="sm"
        disabled={!context.trim() || tooLong}
        onClick={() => onStart({ persona, language, context, questionCount })}
      >
        Start viva
      </Button>
    </div>
  );
}
