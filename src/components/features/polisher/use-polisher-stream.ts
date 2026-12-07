"use client";

import { useCallback, useRef, useState } from "react";
import { POLISH_VOCAB_SEPARATOR_RE } from "@/lib/prompts/polisher";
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
  /** true when the model sent no separator line at all (vocab stays empty). */
  vocabMissing: boolean;
  /** true when the server served the cached demo answer (x-demo-fallback: 1). */
  demoFallback: boolean;
};

const INITIAL: PolisherState = {
  status: "idle",
  polished: "",
  vocab: [],
  error: "",
  elapsedMs: null,
  vocabMissing: false,
  demoFallback: false,
};

/** Split one vocab line `casual ||| formal ||| reason`; null when incomplete. */
function parseVocabLine(line: string): VocabChange | null {
  const parts = line.split("|||").map((p) => p.trim());
  if (parts.length < 3 || !parts[0] || !parts[1]) return null;
  return { casual: parts[0], formal: parts[1], reason: parts.slice(2).join(" ") };
}

/**
 * Split the raw output at the (tolerantly matched) separator: text before →
 * polished text, lines after → vocabulary changes. Vocab lines that are still
 * arriving are ignored, so nothing flickers while streaming.
 */
function splitPolish(raw: string): { polished: string; vocab: VocabChange[]; found: boolean } {
  const match = POLISH_VOCAB_SEPARATOR_RE.exec(raw);
  if (!match) return { polished: raw, vocab: [], found: false };
  const polished = raw.slice(0, match.index).trim();
  const vocab = parseVocabBlock(raw.slice(match.index + match[0].length));
  return { polished, vocab, found: true };
}
/**
 * Streams /api/polish and splits the raw output at the separator line via
 * splitPolish. If the model never sends a separator, the polished text is
 * still shown and vocab stays empty (flagged via vocabMissing) instead of
 * erroring.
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
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          raw += decoder.decode(value, { stream: true });
          const parts = splitPolish(raw);
          setState((s) => ({
            ...s,
            status: "polishing",
            polished: parts.polished,
            vocab: parts.vocab,
          }));
        }

        const parts = splitPolish(raw);
        setState((s) => ({
          ...s,
          status: "done",
          elapsedMs: Math.round(performance.now() - started),
          polished: parts.polished,
          vocab: parts.vocab,
          vocabMissing: !parts.found,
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
