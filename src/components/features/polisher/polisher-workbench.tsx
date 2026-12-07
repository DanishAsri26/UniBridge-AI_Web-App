"use client";

import { useState } from "react";
import { PenLine } from "lucide-react";
import { Mascot } from "@/components/layout/mascot";
import { StateBlock } from "@/components/layout/state-block";
import { getSample, type PolisherTarget } from "@/data/samples";
import { PolishDiff } from "./polish-diff";
import { RegisterToggle } from "./register-toggle";
import { VocabList } from "./vocab-list";
import { usePolisherStream } from "./use-polisher-stream";

const MAX_CHARS = 12_000;

const TEXT_TYPES: { value: string; label: string }[] = [
  { value: "essay", label: "Essay" },
  { value: "assignment", label: "Assignment" },
  { value: "email", label: "Email" },
  { value: "notes", label: "Notes" },
];

const SAMPLE = getSample("mpu-essay-perpaduan");
const SAMPLE_TEXT = SAMPLE?.text ?? "";

/**
 * Academic Register Polisher (Flow D): paste rough notes, pick target
 * register + text type, Polish → side-by-side original/polished and the
 * vocabulary panel. Input is kept on error so Retry works.
 */
export function PolisherWorkbench({
  initialText,
  initialTarget,
}: {
  initialText: string;
  initialTarget: PolisherTarget;
}) {
  const [text, setText] = useState(initialText);
  const [target, setTarget] = useState<PolisherTarget>(initialTarget);
  const [textType, setTextType] = useState("essay");
  const [isSample, setIsSample] = useState(Boolean(initialText));
  const { state, polish, stop } = usePolisherStream();

  const busy = state.status === "polishing";
  const trimmed = text.trim();
  const overLimit = text.length > MAX_CHARS;

  function runPolish() {
    if (!trimmed || overLimit) return;
    void polish({ text, target, textType });
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center gap-4">
        <span className="bg-polisher rounded-full flex h-12 w-12 items-center justify-center">
          <PenLine aria-hidden size={20} strokeWidth={1.75} className="text-polisher-strong" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-h1 text-ink">Register Polisher</h1>
            {isSample && (
              <span className="bg-polisher text-ink rounded-full inline-flex items-center gap-1.5 px-2.5 py-1">
                <PenLine aria-hidden size={12} strokeWidth={1.75} className="text-polisher-strong" />
                <span className="text-label uppercase">Sample</span>
              </span>
            )}
          </div>
          <p className="text-small text-ink-2">
            Rough Manglish or English → formal Malay or Academic English, side by side.
          </p>
        </div>
        <RegisterToggle value={target} onChange={setTarget} disabled={busy} />
        <Mascot name="chilling" size="lg" speech="Relaks, I'll polish it." />
      </header>

      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-label text-ink-2 uppercase">Text type</span>
          <select
            value={textType}
            onChange={(e) => setTextType(e.target.value)}
            disabled={busy}
            className="bg-canvas rounded-field border-line focus-visible:ring-ink h-11 border px-3 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            {TEXT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-label text-ink-2 uppercase">Your draft</span>
          <textarea
            className="bg-canvas rounded-field border-line focus-visible:ring-ink min-h-44 w-full border p-4 text-body text-ink focus-visible:ring-2 focus-visible:ring-offset-2"
            placeholder="Paste your rough notes here…"
            value={text}
            maxLength={MAX_CHARS}
            onChange={(e) => {
              setText(e.target.value);
              if (e.target.value !== SAMPLE_TEXT) setIsSample(false);
            }}
            disabled={busy}
            aria-describedby="char-count"
          />
          <span id="char-count" className="text-label text-ink-2">
            {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={runPolish}
            disabled={busy || !trimmed || overLimit}
            className="bg-ink text-canvas focus-visible:ring-ink rounded-full h-11 px-6 text-body font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50"
          >
            {busy ? "Polishing…" : "Polish"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setText(SAMPLE_TEXT);
              setIsSample(true);
            }}
            className="bg-panel text-ink focus-visible:ring-ink rounded-full h-11 px-6 text-body font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50"
          >
            Use MPU sample
          </button>
          {busy && (
            <button
              type="button"
              onClick={stop}
              className="bg-panel text-ink focus-visible:ring-ink rounded-full h-11 px-6 text-body font-semibold focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              Stop
            </button>
          )}
          {state.status === "done" && state.elapsedMs !== null && (
            <span className="text-small text-ink-2">
              Polished in {(state.elapsedMs / 1000).toFixed(1)} s
              {state.demoFallback ? " · saved example" : ""}
            </span>
          )}
          {overLimit && (
            <p className="text-small text-revision-strong" role="alert">
              Text is over the {MAX_CHARS.toLocaleString()}-character limit.
            </p>
          )}
          {!trimmed && !busy && text.length > 0 && (
            <p className="text-small text-ink-2">Paste some text to polish first.</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-8" aria-live={busy ? "polite" : undefined}>
        {state.status === "idle" && !state.polished ? (
          <StateBlock
            variant="empty"
            message="Nothing polished yet. Try the MPU essay sample."
            sampleHref="/polisher?sample=mpu-essay-perpaduan"
            sampleLabel="Try the MPU essay sample"
            mascotHint="Paste your draft to start!"
          />
        ) : null}

        {state.status === "polishing" && !state.polished ? (
          <StateBlock variant="loading" label="Polishing your text" />
        ) : null}

        {state.status === "error" ? (
          <StateBlock variant="error" message={state.error} onRetry={runPolish} />
        ) : null}

        {(state.polished || state.status === "done") && (
          <>
            <PolishDiff
              original={trimmed}
              polished={state.polished}
              vocab={state.vocab}
              target={target}
              streaming={busy}
            />
            {(state.vocab.length > 0 || state.vocabMissing) && (
              <VocabList changes={state.vocab} missing={state.vocabMissing} />
            )}
            {state.status === "done" && state.demoFallback && (
              <span className="bg-polisher text-ink rounded-full inline-flex items-center gap-1.5 px-2.5 py-1 self-start">
                <PenLine aria-hidden size={12} strokeWidth={1.75} className="text-polisher-strong" />
                <span className="text-label uppercase">Saved example</span>
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
