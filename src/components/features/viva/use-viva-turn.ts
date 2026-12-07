"use client";

import { useCallback, useRef, useState } from "react";
import {
  VIVA_MAX_QUESTIONS,
  type VivaPersona,
  type VivaLanguage,
  type VivaTurn,
} from "@/lib/prompts/viva";

export type VivaStatus = "idle" | "asking" | "error" | "done";

export type VivaMessage =
  | { role: "examiner"; persona: VivaPersona; language: VivaLanguage; text: string; streaming: boolean }
  | { role: "student"; text: string };

export type VivaState = {
  status: VivaStatus;
  messages: VivaMessage[];
  /** Completed Q&A turns, reusable by the step 1.6 scorecard. */
  transcript: VivaTurn[];
  error: string;
};

const INITIAL: VivaState = {
  status: "idle",
  messages: [],
  transcript: [],
  error: "",
};

/**
 * Drives the 3-turn viva loop. `ask()` streams one examiner turn into a new
 * AI bubble; when it finishes and the round is complete the state becomes
 * "done" so the scorecard (step 1.6) can consume `transcript`.
 */
export function useVivaTurn() {
  const [state, setState] = useState<VivaState>(INITIAL);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState((s) => {
      if (s.status !== "asking") return s;
      const messages = [...s.messages];
      const last = messages[messages.length - 1];
      // A partial/empty examiner turn must not become a question the student
      // can answer: drop empty bubbles, finalise partial ones as failed text
      // and force a Retry instead.
      if (last?.role === "examiner") {
        if (!last.text.trim()) messages.pop();
        else messages[messages.length - 1] = { ...last, streaming: false };
      }
      return { ...s, status: "idle", messages };
    });
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState(INITIAL);
  }, []);

  /** `transcriptOverride` is the transcript as of THIS request, used when
   * `answer()` records a new turn and asks the next question in one go. */
  const ask = useCallback(
    async (
      input: { persona: VivaPersona; language: VivaLanguage; context: string; questionCount: number },
      transcriptOverride?: VivaTurn[],
    ) => {
      const transcript = transcriptOverride ?? state.transcript;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState((s) => {
        const messages = [...s.messages];
        // Retry on a failed/empty examiner turn reuses that bubble instead of
        // appending a second one.
        const last = messages[messages.length - 1];
        if (last?.role === "examiner" && !last.text.trim()) {
          messages[messages.length - 1] = { ...last, persona: input.persona, language: input.language, text: "", streaming: true };
        } else {
          messages.push({ role: "examiner", persona: input.persona, language: input.language, text: "", streaming: true });
        }
        return { ...s, status: "asking", error: "", messages };
      });
      try {
        const res = await fetch("/api/viva/turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            persona: input.persona,
            language: input.language,
            context: input.context,
            questionCount: input.questionCount,
            transcript,
          }),
          signal: controller.signal,
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error ?? `API returned ${res.status}`);
        }
        if (!res.body) throw new Error("No response stream from server.");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let text = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
          setState((s) => {
            const messages = [...s.messages];
            const last = messages[messages.length - 1];
            if (last?.role === "examiner") {
              messages[messages.length - 1] = { ...last, text, streaming: true };
            }
            return { ...s, messages };
          });
        }
        if (!text.trim()) throw new Error("The examiner returned an empty reply. Try again.");

        // Once streamed, this examiner turn holds the question the student answers.
        setState((s) => {
          const messages = s.messages.map((m, i) =>
            m.role === "examiner" && i === s.messages.length - 1 ? { ...m, streaming: false } : m,
          );
          if (s.transcript.length >= VIVA_MAX_QUESTIONS) {
            return { ...s, status: "done", messages };
          }
          return { ...s, status: "idle", messages };
        });
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        // Mark the failed turn: its bubble keeps any partial text (the UI
        // disables answering on it) and Retry re-asks the same question.
        setState((s) => ({
          ...s,
          status: "error",
          error: e instanceof Error ? e.message : "Something went wrong",
          messages: s.messages.map((m, i) =>
            m.role === "examiner" && i === s.messages.length - 1 ? { ...m, streaming: false } : m,
          ),
        }));
      } finally {
        abortRef.current = null;
      }
    },
    [state.transcript],
  );

  /** Submit the student's answer to the last streamed question and ask the next one.
   * The transcript is computed once and used for both state and the request. */
  const answer = useCallback(
    async (answerText: string, input: { persona: VivaPersona; language: VivaLanguage; context: string; questionCount: number }) => {
      const last = state.messages[state.messages.length - 1];
      if (last?.role !== "examiner" || !last.text.trim()) return;
      const nextTranscript = [...state.transcript, { question: last.text, answer: answerText }];
      setState((s) => ({
        ...s,
        messages: [...s.messages, { role: "student", text: answerText }],
        transcript: nextTranscript,
      }));
      await ask(input, nextTranscript);
    },
    [ask, state.messages, state.transcript],
  );

  return { state, ask, answer, stop, reset };
}
