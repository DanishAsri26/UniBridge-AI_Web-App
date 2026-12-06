"use client";

import { useCallback, useRef, useState } from "react";
import { POLISH_VOCAB_SEPARATOR } from "@/lib/prompts/polisher";
import type { PolisherTarget } from "@/data/samples";

export type PolisherStatus = "idle" | "polishing" | "done" | "error";

export type VocabChange = {
  casual: string;
  formal: string;
  reason: string;
};

export type PolisherState = {
  status: PolisherStatus;
  polished: string;
  vocab: VocabChange[];
  error: string;
  elapsedMs: number | null;
  /** true when the server served the cached demo answer (x-demo-fallback: 1). */
  demoFallback: boolean;
};

const INITIAL: PolisherState = {
  status: "idle",
  polished: "",
  vocab: [],
  error: "",
  elapsedMs: null,
  demoFallback: false,
};

/** Split one vocab line `casual ||| formal ||| reason`; null when incomplete. */
function parseVocabLine(line: string): VocabChange | null {
  const parts = line.split("|||").map((p) => p.trim());
  if (parts.length < 3 || !parts[0] || !parts[1]) return null;
  return { casual: parts[0], formal: parts[1], reason: parts.slice(2).join(" ") };
}

/**
 * Streams /api/polish and splits the raw output at the POLISH_VOCAB_SEPARATOR
 * line: text before → polished text, lines after → vocabulary changes. Vocab
 * lines that are still arriving are ignored, so nothing flickers while
 * streaming.
 */
export function usePolisherStream() {
  const [state, setState] = useState<PolisherState>(INITIAL);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState((s) => (s.status === "polishing" ? { ...s, status: "idle" } : s));
  }, []);

  const polish = useCallback(
    async (input: { text: string; target: PolisherTarget; textType: string }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState({ ...INITIAL, status: "polishing" });
      const started = performance.now();
      try {
        const res = await fetch("/api/polish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: controller.signal,
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error ?? `API returned ${res.status}`);
        }
        if (!res.body) throw new Error("No response stream from server.");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let raw = "";
        let split = false;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          raw += decoder.decode(value, { stream: true });
          const sepIdx = raw.indexOf(POLISH_VOCAB_SEPARATOR);
          if (sepIdx !== -1) split = true;
          setState((s) => ({
            ...s,
            status: "polishing",
            polished: split ? raw.slice(0, sepIdx).trim() : raw,
            vocab: split ? parseVocabBlock(raw.slice(sepIdx + POLISH_VOCAB_SEPARATOR.length)) : [],
          }));
        }

        if (!split) {
          throw new Error("Model reply was missing the vocabulary list. Try again.");
        }
        setState((s) => ({
          ...s,
          status: "done",
          elapsedMs: Math.round(performance.now() - started),
        }));
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setState((s) => ({
          ...s,
          status: "error",
          error: e instanceof Error ? e.message : "Something went wrong",
        }));
      } finally {
        abortRef.current = null;
      }
    },
    [],
  );

  return { state, polish, stop };
}

function parseVocabBlock(block: string): VocabChange[] {
  const changes: VocabChange[] = [];
  const lines = block.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const parsed = parseVocabLine(lines[i]);
    // The last line is often half-arrived while streaming; parseVocabLine
    // returns null for it and we simply leave it out until it completes.
    if (parsed) changes.push(parsed);
  }
  return changes;
}
