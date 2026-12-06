"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { VIVA_MAX_QUESTIONS, VIVA_PERSONA_LABELS, type VivaPersona } from "@/lib/prompts/viva";
import type { useVivaTurn } from "./use-viva-turn";

type VivaChatProps = {
  persona: VivaPersona;
  state: ReturnType<typeof useVivaTurn>["state"];
  busy: boolean;
  onAnswer: (answer: string) => void;
  onStop: () => void;
  onRetry: () => void;
};

/**
 * Viva chat: examiner bubbles (persona name on every AI bubble), student
 * bubbles right-aligned white, progress bar with "Question X of 3" always
 * visible, and a normal textarea answer box.
 */
export function VivaChat({ persona, state, busy, onAnswer, onStop, onRetry }: VivaChatProps) {
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const questionNumber = Math.min(state.transcript.length + 1, VIVA_MAX_QUESTIONS);
  const roundOver = state.status === "done";
  const canAnswer =
    !busy && !roundOver && state.status === "idle" &&
    state.messages[state.messages.length - 1]?.role === "examiner";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.messages]);

  function send() {
    const text = draft.trim();
    if (!text || !canAnswer) return;
    setDraft("");
    onAnswer(text);
  }

  return (
    <div className="space-y-3">
      {/* Progress: always visible */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>
            {roundOver ? "Round complete" : `Question ${questionNumber} of ${VIVA_MAX_QUESTIONS}`}
          </span>
          <span>{Math.round(((questionNumber - 1) / VIVA_MAX_QUESTIONS) * 100)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all motion-reduce:transition-none"
            style={{ width: `${((questionNumber - 1) / VIVA_MAX_QUESTIONS) * 100}%` }}
          />
        </div>
      </div>

      {/* Bubbles */}
      <div className="space-y-3">
        {state.messages.map((m, i) =>
          m.role === "examiner" ? (
            <div key={i} className="max-w-[85%] rounded-2xl rounded-tl-none border p-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {VIVA_PERSONA_LABELS[m.persona]}
              </p>
              <p className="text-[16px] leading-relaxed whitespace-pre-wrap" lang={m.language === "ms" ? "ms" : undefined}>
                {m.text || (m.streaming ? "…" : "")}
                {m.streaming && m.text && <span className="animate-pulse motion-reduce:animate-none">▍</span>}
              </p>
            </div>
          ) : (
            <div key={i} className="ml-auto max-w-[85%] rounded-2xl border bg-card p-4">
              <p className="mb-1 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                You
              </p>
              <p className="text-[16px] leading-relaxed whitespace-pre-wrap">{m.text}</p>
            </div>
          ),
        )}
        <div ref={bottomRef} />
      </div>

      {/* Error + Retry: transcript kept */}
      {state.status === "error" && (
        <p className="rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-900">
          {state.error}{" "}
          <button className="underline" onClick={onRetry}>
            Retry
          </button>{" "}
          — your answers are kept.
        </p>
      )}

      {/* Answer box */}
      {canAnswer && (
        <div className="space-y-2">
          <textarea
            className="min-h-24 w-full rounded-2xl border p-3 text-[16px]"
            placeholder="Type your answer…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
            }}
            disabled={busy}
          />
          <div className="flex items-center gap-2">
            <Button size="sm" disabled={!draft.trim() || busy} onClick={send}>
              Send answer
            </Button>
            <span className="text-xs text-muted-foreground">⌘/Ctrl + Enter to send</span>
          </div>
        </div>
      )}

      {busy && (
        <Button variant="ghost" size="sm" onClick={onStop}>
          Stop
        </Button>
      )}

      {roundOver && (
        <p className="rounded-2xl border p-4 text-sm text-muted-foreground">
          Round complete with {persona === "friendly" ? VIVA_PERSONA_LABELS.friendly : VIVA_PERSONA_LABELS.strict}.
          The scorecard will appear here in step 1.6.
        </p>
      )}
    </div>
  );
}
