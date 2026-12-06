"use client";

import { ArrowRight } from "lucide-react";
import type { VocabChange } from "./use-polisher-stream";

/**
 * Vocabulary changes panel (design guide section 5): old word on revision
 * rose with strike-through, new word on polisher mint with 600 weight. The
 * reason is visible as small text (and on hover via the title attribute).
 */
export function VocabList({ changes }: { changes: VocabChange[] }) {
  return (
    <section aria-labelledby="vocab-heading" className="rounded-card bg-panel p-6">
      <h2 id="vocab-heading" className="text-h2 text-ink">
        Vocabulary changes ({changes.length})
      </h2>
      <ul className="mt-4 flex flex-col gap-2">
        {changes.map((change, i) => (
          <li
            key={`${change.casual}-${i}`}
            className="bg-canvas rounded-field focus-within:ring-ink flex flex-wrap items-center gap-x-3 gap-y-1 p-3 focus-within:ring-2 focus-within:ring-offset-1"
            title={`${change.casual} → ${change.formal}: ${change.reason}`}
          >
            <span className="bg-revision rounded-full text-ink px-2.5 py-1 text-small line-through">
              {change.casual}
            </span>
            <ArrowRight aria-hidden size={14} strokeWidth={1.75} className="text-ink-2" />
            <span className="bg-polisher rounded-full text-ink px-2.5 py-1 text-small font-semibold">
              {change.formal}
            </span>
            <span className="text-label text-ink-2 w-full">{change.reason}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
