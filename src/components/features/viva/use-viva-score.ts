"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  vivaScoreSchema,
  type VivaPersona,
  type VivaLanguage,
  type VivaScore,
  type VivaTurn,
} from "@/lib/prompts/viva";

export type VivaScoreStatus = "idle" | "scoring" | "done" | "error";
export type VivaSaveStatus = "idle" | "saving" | "saved" | "error";

type VivaScoreInput = { persona: VivaPersona; language: VivaLanguage; context: string };

/**
 * Scores a completed 3-question round. `score()` is called automatically when
 * the chat round becomes "done"; Stop (via the shared abort ref passed in)
 * and Retry reuse the same transcript.
 */
export function useVivaScore(
  roundOver: boolean,
  transcript: VivaTurn[],
  input: VivaScoreInput | null,
  externalAbort?: AbortController | null,
) {
  const [status, setStatus] = useState<VivaScoreStatus>("idle");
  const [score, setScore] = useState<VivaScore | null>(null);
  const [error, setError] = useState("");
  /** Step 1.7: persist the round for signed-in users; anonymous users never write. */
  const [saveStatus, setSaveStatus] = useState<VivaSaveStatus>("idle");
  const transcriptRef = useRef(transcript);
  transcriptRef.current = transcript;
  const autoFiredRef = useRef(false);
  /** In-flight scoring fetch, aborted by reset() so a stale result can never
   * resurrect the previous round's scorecard. */
  const abortRef = useRef<AbortController | null>(null);

  async function saveRound(input: VivaScoreInput, reqScore: VivaScore, reqTranscript: VivaTurn[]) {
    setSaveStatus("saving");
    try {
      const res = await fetch("/api/viva/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, transcript: reqTranscript, score: reqScore }),
      });
      if (res.status === 401) {
        // Anonymous / Demo Mode: no write, no UI.
        setSaveStatus("idle");
        return;
      }
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }

  /** Only attempt a save when the browser has a Supabase session. */
  const maybeSave = useCallback(
    async (reqInput: VivaScoreInput, reqScore: VivaScore, reqTranscript: VivaTurn[]) => {
      try {
        const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
        const {
          data: { session },
        } = await getSupabaseBrowserClient().auth.getSession();
        if (!session?.user) return; // Demo Mode / anonymous: nothing saved, nothing shown
        void saveRound(reqInput, reqScore, reqTranscript);
      } catch {
        // Supabase env vars missing: behave like Demo Mode.
      }
    },
    [],
  );

  const run = useCallback(
    async (reqInput: VivaScoreInput, reqTranscript: VivaTurn[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      // Also cancel when Stop aborts the shared external controller.
      externalAbort?.signal.addEventListener("abort", () => controller.abort(), { once: true });

      setStatus("scoring");
      setError("");
      try {
        const res = await fetch("/api/viva/score", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...reqInput, transcript: reqTranscript }),
          signal: controller.signal,
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error ?? `API returned ${res.status}`);
        }
        const parsed = vivaScoreSchema.safeParse(await res.json());
        if (!parsed.success) throw new Error("The scorecard came back malformed. Try again.");
        setScore(parsed.data);
        setStatus("done");
        void maybeSave(reqInput, parsed.data, reqTranscript);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setStatus("error");
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    },
    [externalAbort, maybeSave],
  );

  // Auto-score once the round completes.
  useEffect(() => {
    if (roundOver && !autoFiredRef.current && input) {
      autoFiredRef.current = true;
      void run(input, transcriptRef.current);
    }
    if (!roundOver) autoFiredRef.current = false;
  }, [roundOver, input, run]);

  const retry = useCallback(() => {
    if (input) void run(input, transcriptRef.current);
  }, [input, run]);

  const retrySave = useCallback(() => {
    if (score && input) void saveRound(input, score, transcriptRef.current);
  }, [score, input]);

  const reset = useCallback(() => {
    // Abort any in-flight scoring fetch so a late result can't overwrite the
    // cleared state when Try again / Switch persona starts a fresh round.
    abortRef.current?.abort();
    abortRef.current = null;
    autoFiredRef.current = false;
    setStatus("idle");
    setScore(null);
    setError("");
    setSaveStatus("idle");
  }, []);

  return { status, score, error, retry, reset, saveStatus, retrySave };
}

/** Overall score = mean of the three per-answer scores, rounded to 1 decimal. */
export function overallScore(score: VivaScore): number {
  const sum = score.answers.reduce((acc, a) => acc + a.score, 0);
  return Math.round((sum / score.answers.length) * 10) / 10;
}
