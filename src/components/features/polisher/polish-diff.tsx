"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { VocabChange } from "./use-polisher-stream";
import type { PolisherTarget } from "@/data/samples";

/**
 * Original / Polished panels side by side (design guide section 6). In the
 * polished text, words that appear as formal words in the vocab list are
 * underlined. Panels stack under 768px with tabs to switch.
 */
export function PolishDiff({
  original,
  polished,
  vocab,
  target,
  streaming,
}: {
  original: string;
  polished: string;
  vocab: VocabChange[];
  target: PolisherTarget;
  streaming: boolean;
}) {
  const [tab, setTab] = useState<"original" | "polished">("polished");
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (streaming && bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [polished, streaming]);

  const formalWords = new Set(vocab.map((c) => c.formal.toLowerCase()));
  const panelClass = "rounded-card min-w-0 p-6";

  return (
    <div>
      {/* Tabs only under 768px (panels are side by side above). */}
      <div className="mb-4 flex gap-2 md:hidden" role="tablist" aria-label="Compare panels">
        {(["original", "polished"] as const).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`focus-visible:ring-ink rounded-full text-label px-4 py-2 capitalize focus-visible:ring-2 focus-visible:ring-offset-2 ${
              tab === key ? "bg-ink text-canvas" : "bg-panel text-ink"
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section
          className={`${panelClass} bg-panel ${tab === "original" ? "" : "hidden md:block"}`}
          aria-label="Original"
        >
          <h2 className="text-h2 text-ink">Original</h2>
          <div className="mt-3 max-h-[28rem] overflow-y-auto">
            <p className="text-body text-ink max-w-[70ch] whitespace-pre-wrap">{original}</p>
          </div>
        </section>

        <section
          className={`${panelClass} bg-polisher ${tab === "polished" ? "" : "hidden md:block"}`}
          aria-label="Polished"
        >
          <h2 className="text-h2 text-ink">Polished</h2>
          <div
            ref={bodyRef}
            className="mt-3 max-h-[28rem] overflow-y-auto"
            aria-live={streaming ? "polite" : undefined}
          >
            <div
              lang={target === "formal-malay" ? "ms" : "en"}
              className="text-body text-ink max-w-[70ch] whitespace-pre-wrap"
            >
              {polished ? (
                <>
                  <HighlightedText text={polished} formalWords={formalWords} />
                  {streaming && <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-current align-middle" />}
                </>
              ) : (
                <span className="text-ink-2 italic">Waiting for the first words…</span>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/** Underline formal words from the vocab list inside the polished text. */
function HighlightedText({ text, formalWords }: { text: string; formalWords: Set<string> }) {
  if (formalWords.size === 0) return <>{text}</>;
  const pattern = new RegExp(
    `(${[...formalWords].map(escapeRegExp).join("|")})`,
    "gi",
  );
  return (
    <>
      {text.split(pattern).map((part, i) =>
        formalWords.has(part.toLowerCase()) ? (
          <u key={i} className="underline decoration-polisher-strong decoration-2 underline-offset-4">
            {part}
          </u>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

function escapeRegExp(word: string): string {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
