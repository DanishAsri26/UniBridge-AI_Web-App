"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import { Mascot } from "@/components/layout/mascot";
import { DecoderPanel } from "./decoder-panel";
import { useDecoderStream } from "./use-decoder-stream";
import { MAX_PDF_BYTES, MAX_PDF_PAGES } from "@/lib/pdf";
import { DECODER_MAX_CHARS } from "@/lib/prompts/decoder";

/**
 * Rojak Lecture Decoder: upload a lecture PDF, then choose which output to
 * read — Penjelasan Rojak or Exam Prediction — via buttons.
 */
export function DecoderWorkbench({
  initialText = "",
  initialName = null,
}: {
  initialText?: string;
  /** Label shown for pre-filled text that came from a sample instead of a PDF. */
  initialName?: string | null;
}) {
  const [lectureText, setLectureText] = useState(initialText);
  const [pdfName, setPdfName] = useState<string | null>(initialName);
  const [inputWarning, setInputWarning] = useState<string | null>(null);
  const [view, setView] = useState<"rojak" | "exam">("rojak");
  const [lecturerTips, setLecturerTips] = useState("");
  const [extracting, setExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { state, decode, stop } = useDecoderStream();

  async function onPickFile(file: File) {
    setExtracting(true);
    setInputWarning(null);
    if (file.size > MAX_PDF_BYTES) {
      setInputWarning(`PDF is ${(file.size / 1024 / 1024).toFixed(1)} MB — limit is 10 MB.`);
      setExtracting(false);
      return;
    }
    const form = new FormData();
    form.append("file", file);

    // The multipart POST goes through the session-refresh middleware, which can
    // briefly stall while auth cookies refresh — a transient failure retries
    // once automatically. The previously loaded file is NEVER removed on
    // failure: changing files requires no manual cleanup.
    const extractOnce = async (signal: AbortSignal) => {
      const res = await fetch("/api/extract", {
        method: "POST",
        body: form,
        signal,
        // avoid browser-level cache weirdness on repeated Change-PDF clicks
        headers: { "Cache-Control": "no-cache" },
      });
      const data = (await res.json()) as {
        error?: string;
        text?: string;
        truncated?: boolean;
        warning?: string | null;
      };
      return { res, data };
    };

    let lastError = "";
    for (let attempt = 1; attempt <= 2; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30_000);
      try {
        const { res, data } = await extractOnce(controller.signal);
        clearTimeout(timeout);
        if (!res.ok || !data.text) {
          lastError = data.error ?? `Extraction failed (${res.status}).`;
          break; // server gave a real answer — retrying won't change it
        }
        setLectureText(data.text);
        setPdfName(file.name);
        // Two distinct cut-offs to warn about: page cap (server-side) and the
        // decoder's per-request character cap (model context / latency).
        const warnings: string[] = [];
        if (data.truncated && data.warning) warnings.push(data.warning);
        if (data.text.length > DECODER_MAX_CHARS) {
          warnings.push(
            `Decoding the first ${DECODER_MAX_CHARS.toLocaleString()} characters of this document — the rest is beyond the AI's per-request limit.`,
          );
        }
        setInputWarning(warnings.length > 0 ? warnings.join(" ") : null);
        setExtracting(false);
        return;
      } catch {
        clearTimeout(timeout);
        lastError = "Could not upload the PDF. Check your connection and try again.";
        // network/abort failure: retry once before showing the error
      }
    }
    setExtracting(false);
    setInputWarning(`${lastError} Your previously loaded file is still active.`);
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
            Upload an English lecture PDF → get a Penjelasan Rojak (Manglish) and an Exam Prediction
            (English).
          </p>
        </div>
        <Mascot name="excited" size="lg" speech="Upload your lecture, I decode!" />
      </header>

      <div className="space-y-2">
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
          <Button
            variant={lectureText ? "default" : "outline"}
            size="sm"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
          >
            {extracting ? "Uploading…" : lectureText ? "Change PDF" : "Upload PDF"}
          </Button>
          <Button size="sm" disabled={busy || extracting || !lectureText.trim()} onClick={() => void decode({ text: lectureText, lecturerTips })}>
            {busy ? "Decoding…" : "Decode"}
          </Button>
          {busy && (
            <Button
              size="sm"
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={stop}
            >
              Stop
            </Button>
          )}
          {state.status === "done" && state.elapsedMs !== null && (
            <span className="text-small text-ink-2">Decoded in {(state.elapsedMs / 1000).toFixed(1)} s</span>
          )}
        </div>
        {pdfName && (
          <p className="text-xs text-muted-foreground">
            📄 <span className="font-medium text-foreground">{pdfName}</span>
          </p>
        )}
        {inputWarning && (
          <p className="bg-revision text-ink rounded-field p-3 text-small" role="alert">
            {inputWarning}
          </p>
        )}
        {state.status === "error" && (
          <p className="bg-revision text-ink rounded-field p-3 text-small" role="alert">
            {state.error}{" "}
            <button className="underline" onClick={() => void decode({ text: lectureText, lecturerTips })}>
              Retry
            </button>{" "}
            — your document is kept.
          </p>
        )}
      </div>

      <div className="space-y-3">
        {/* View switcher: user picks which output to read */}
        <div className="flex gap-2" role="tablist" aria-label="Decoder output view">
          <Button
            variant={view === "rojak" ? "default" : "outline"}
            size="sm"
            role="tab"
            aria-selected={view === "rojak"}
            onClick={() => setView("rojak")}
          >
            Penjelasan Rojak
          </Button>
          <Button
            variant={view === "exam" ? "default" : "outline"}
            size="sm"
            role="tab"
            aria-selected={view === "exam"}
            onClick={() => setView("exam")}
          >
            Exam Prediction
          </Button>
        </div>

        {view === "exam" && (
          <div className="rounded-card border border-line bg-panel p-3 space-y-2">
            <label htmlFor="lecturer-tips" className="text-xs font-medium text-foreground">
              Optional — tips from your lecturer about the exam{" "}
              <span className="text-muted-foreground font-normal">
                (e.g. &ldquo;section B will focus on recursion&rdquo;). Woven into the prediction.
              </span>
            </label>
            <textarea
              id="lecturer-tips"
              rows={2}
              maxLength={2000}
              className="w-full rounded-field border border-line bg-canvas p-2 text-sm outline-none focus-visible:ring-ink focus-visible:ring-2"
              placeholder="What did your lecturer say might come out?"
              value={lecturerTips}
              onChange={(e) => setLecturerTips(e.target.value)}
              disabled={busy}
            />
            <div>
              <Button
                size="sm"
                disabled={busy || !lectureText.trim()}
                onClick={() => void decode({ text: lectureText, lecturerTips })}
              >
                {busy
                  ? "Generating…"
                  : lecturerTips.trim()
                    ? "Generate now"
                    : "Generate without tips"}
              </Button>
              {busy && (
                <Button
                  size="sm"
                  className="ml-2 bg-red-600 text-white hover:bg-red-700"
                  onClick={stop}
                >
                  Stop
                </Button>
              )}
            </div>
          </div>
        )}

        {view === "rojak" ? (
          <DecoderPanel
            title="Penjelasan Rojak"
            subtitle="Manglish / bahasa santai, senior-to-junior style"
            content={state.rojak}
            streaming={busy}
            accent="rojak"
            sourceName={pdfName}
            revisionSource="decoder"
          />
        ) : (
          <DecoderPanel
            title="Exam Prediction"
            subtitle="AI prediction of likely exam questions — not a guarantee"
            content={state.summary}
            streaming={busy}
            accent="exam"
            sourceName={pdfName}
            revisionSource="decoder"
          />
        )}
      </div>

      <p className="text-label text-ink-2">
        PDFs: max {MAX_PDF_BYTES / 1024 / 1024} MB, up to {MAX_PDF_PAGES} pages. The AI decodes the first {DECODER_MAX_CHARS.toLocaleString()} characters per request; long documents are cut with a warning.
      </p>
    </div>
  );
}
