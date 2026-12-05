"use client";

import { useCallback, useRef, useState } from "react";
import { DECODE_SEPARATOR } from "@/lib/prompts/decoder";

export type DecoderStatus = "idle" | "extracting" | "decoding" | "done" | "error";

export type DecoderState = {
  status: DecoderStatus;
  rojak: string;
  summary: string;
  error: string;
  elapsedMs: number | null;
};

const INITIAL: DecoderState = {
  status: "idle",
  rojak: "",
  summary: "",
  error: "",
  elapsedMs: null,
};

/**
 * Streams /api/decode and splits the raw output into the two panels at the
 * DECODE_SEPARATOR line. Text before the separator → rojak, after → summary,
 * so both panels fill progressively as tokens arrive.
 */
export function useDecoderStream() {
  const [state, setState] = useState<DecoderState>(INITIAL);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState((s) => (s.status === "decoding" || s.status === "extracting" ? { ...s, status: "idle" } : s));
  }, []);

  const decode = useCallback(
    async (input: { text: string; pages?: number; totalPages?: number; warning?: string | null }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState({ ...INITIAL, status: "decoding" });
      const started = performance.now();
      try {
        const res = await fetch("/api/decode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: input.text }),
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
          const sepIdx = raw.indexOf(DECODE_SEPARATOR);
          if (sepIdx !== -1) split = true;
          setState((s) => ({
            ...s,
            status: "decoding",
            rojak: split ? raw.slice(0, sepIdx).trim() : raw,
            summary: split ? raw.slice(sepIdx + DECODE_SEPARATOR.length).trim() : "",
          }));
        }

        if (raw.includes("[ILMU_ERROR]")) {
          throw new Error(raw.split("[ILMU_ERROR]")[1]?.trim() ?? "ILMU error");
        }
        if (!split) {
          throw new Error("Model reply was missing the Exam Summary section. Try again.");
        }
        setState((s) => ({ ...s, status: "done", elapsedMs: Math.round(performance.now() - started) }));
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

  return { state, decode, stop };
}
