"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import { Mascot } from "@/components/layout/mascot";
import { DecoderPanel } from "./decoder-panel";
import { useDecoderStream } from "./use-decoder-stream";
import { MAX_PDF_BYTES, MAX_PDF_PAGES } from "@/lib/pdf";
import { getSample } from "@/data/samples";

const SAMPLE_LECTURE = getSample("cs-lecture-graphs")?.text ?? "";

/**
 * Rojak Lecture Decoder: paste lecture text (PDF upload wiring comes with the
 * dashboard samples in step 0.5/2.x), stream two panels side by side.
 * `initialText` pre-fills the textarea when the page opens via `?sample=`.
 */
export function DecoderWorkbench({ initialText = "" }: { initialText?: string }) {
  const [lectureText, setLectureText] = useState(initialText);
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
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center gap-4">
        <span className="bg-decoder rounded-full flex h-12 w-12 items-center justify-center">
          <BookOpen aria-hidden size={20} strokeWidth={1.75} className="text-decoder-strong" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-h1 text-ink">Rojak Lecture Decoder</h1>
          <p className="text-small text-ink-2">
            English lecture → Penjelasan Rojak (Manglish) + Exam Summary (English). Upload PDF atau paste teks.
          </p>
        </div>
        <Mascot name="excited" size="lg" speech="Paste your lecture, I decode!" />
      </header>

      <div className="space-y-2">
        <textarea
          className="bg-canvas rounded-field border-line focus-visible:ring-ink min-h-40 w-full border p-4 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
          placeholder="Paste your English lecture notes here…"
          value={lectureText}
          onChange={(e) => {
            setLectureText(e.target.value);
            setInputWarning(null);
          }}
          disabled={busy}
        />
        <div className="flex flex-wrap items-center gap-3">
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
            <span className="text-small text-ink-2">Decoded in {(state.elapsedMs / 1000).toFixed(1)} s</span>
          )}
        </div>
        {inputWarning && (
          <p className="bg-revision text-ink rounded-field p-3 text-small" role="alert">
            ⚠ {inputWarning}
          </p>
        )}
        {state.status === "error" && (
          <p className="bg-revision text-ink rounded-field p-3 text-small" role="alert">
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

      <p className="text-label text-ink-2">
        PDFs: max {MAX_PDF_BYTES / 1024 / 1024} MB, first {MAX_PDF_PAGES} pages.
      </p>
    </div>
  );
}
