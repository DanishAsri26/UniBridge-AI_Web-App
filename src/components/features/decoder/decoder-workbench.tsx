"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { DecoderPanel } from "./decoder-panel";
import { useDecoderStream } from "./use-decoder-stream";
import { MAX_PDF_BYTES, MAX_PDF_PAGES } from "@/lib/pdf";

const SAMPLE_LECTURE = `CS2040 Week 8: Graph Traversal Algorithms

Breadth-First Search (BFS)
BFS explores a graph level by level, starting from a source vertex. It uses a queue: enqueue the source, then repeatedly dequeue a vertex and enqueue all its unvisited neighbours. Time complexity is O(V + E) with an adjacency list. BFS finds the shortest path in unweighted graphs because it reaches vertices in order of increasing distance from the source.

Depth-First Search (DFS)
DFS goes as deep as possible along each branch before backtracking. It uses a stack (or recursion). Time complexity is also O(V + E). DFS is the basis for cycle detection, topological sorting of DAGs, and finding connected components.

Common exam traps: confusing when BFS vs DFS is appropriate, forgetting that BFS gives shortest paths only for UNWEIGHTED graphs, and off-by-one errors when tracking visited nodes.`;

/**
 * Rojak Lecture Decoder: paste lecture text (PDF upload wiring comes with the
 * dashboard samples in step 0.5/2.x), stream two panels side by side.
 */
export function DecoderWorkbench() {
  const [lectureText, setLectureText] = useState("");
  const [inputWarning, setInputWarning] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { state, decode, stop } = useDecoderStream();

  async function onPickFile(file: File) {
    setInputWarning(null);
    if (file.size > MAX_PDF_BYTES) {
      setInputWarning(`PDF is ${(file.size / 1024 / 1024).toFixed(1)} MB — limit is 10 MB.`);
      return;
    }
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("/api/extract", { method: "POST", body: form });
      const data = (await res.json()) as { error?: string; text?: string; truncated?: boolean; warning?: string | null };
      if (!res.ok || !data.text) {
        setInputWarning(data.error ?? `Extraction failed (${res.status}).`);
        return;
      }
      setLectureText(data.text);
      setInputWarning(data.truncated ? (data.warning ?? null) : null);
    } catch {
      setInputWarning("Could not upload the PDF. Check your connection and try again.");
    }
  }

  const busy = state.status === "decoding";

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Rojak Lecture Decoder</h1>
        <p className="text-sm text-muted-foreground">
          English lecture → Penjelasan Rojak (Manglish) + Exam Summary (English). Upload PDF atau paste teks.
        </p>
      </header>

      <div className="space-y-2">
        <textarea
          className="min-h-40 w-full rounded-card border p-3 text-sm"
          placeholder="Paste your English lecture notes here…"
          value={lectureText}
          onChange={(e) => {
            setLectureText(e.target.value);
            setInputWarning(null);
          }}
          disabled={busy}
        />
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onPickFile(f);
              e.target.value = "";
            }}
          />
          <Button variant="outline" size="sm" disabled={busy} onClick={() => fileInputRef.current?.click()}>
            Upload PDF
          </Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => setLectureText(SAMPLE_LECTURE)}>
            Use CS sample
          </Button>
          <Button size="sm" disabled={busy || !lectureText.trim()} onClick={() => void decode({ text: lectureText })}>
            {busy ? "Decoding…" : "Decode"}
          </Button>
          {busy && (
            <Button variant="ghost" size="sm" onClick={stop}>
              Stop
            </Button>
          )}
          {state.status === "done" && state.elapsedMs !== null && (
            <span className="text-xs text-muted-foreground">Decoded in {(state.elapsedMs / 1000).toFixed(1)} s</span>
          )}
        </div>
        {inputWarning && (
          <p className="rounded-card border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
            ⚠ {inputWarning}
          </p>
        )}
        {state.status === "error" && (
          <p className="rounded-card border border-red-300 bg-red-50 p-2 text-xs text-red-900">
            {state.error}{" "}
            <button className="underline" onClick={() => void decode({ text: lectureText })}>
              Retry
            </button>{" "}
            — your text is kept.
          </p>
        )}
      </div>

      <div className="grid min-h-0 gap-4 lg:grid-cols-2">
        <DecoderPanel
          title="Penjelasan Rojak"
          subtitle="Manglish / bahasa santai, senior-to-junior style"
          content={state.rojak}
          streaming={busy}
          accent="rojak"
        />
        <DecoderPanel
          title="Exam Summary"
          subtitle="Clean English — what the exam will ask"
          content={state.summary}
          streaming={busy}
          accent="exam"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        PDFs: max {MAX_PDF_BYTES / 1024 / 1024} MB, first {MAX_PDF_PAGES} pages.
      </p>
    </div>
  );
}
