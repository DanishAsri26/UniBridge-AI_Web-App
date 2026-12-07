"use client";

import { Button } from "@/components/ui/button";
import { FEATURES } from "@/components/layout/features";
import {
  buildRevisionMarkdown,
  moveRevisionItemDown,
  moveRevisionItemUp,
  removeRevisionItem,
  type RevisionItem,
} from "@/lib/revision";

type RevisionCardListProps = {
  items: RevisionItem[];
  sheetTitle: string;
};

/**
 * The revision sheet's cards: rose tokens, source label, one-line markdown
 * body, Move up / Move down / Remove controls (all with visible labels).
 * Numbers and dates are printed as text; nothing relies on colour alone.
 */
export function RevisionCardList({ items, sheetTitle }: RevisionCardListProps) {
  function downloadMarkdown() {
    const md = buildRevisionMarkdown(items, sheetTitle);
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "revision-sheet.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={downloadMarkdown} disabled={items.length === 0}>
          Download Markdown
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.print()} disabled={items.length === 0}>
          Print to PDF
        </Button>
        <p className="text-small text-ink-2" aria-live="polite">
          {items.length} {items.length === 1 ? "item" : "items"} on the sheet
        </p>
      </div>

      <ol className="space-y-4">
        {items.map((item, index) => {
          const feature = FEATURES.find((f) => f.id === item.source);
          return (
            <li
              key={item.id}
              className="rounded-card border border-line bg-card p-5 print:break-inside-avoid"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-small">
                    <span
                      className={`${feature?.pastelClass ?? "bg-revision"} rounded-field px-2 py-0.5 font-medium text-ink`}
                    >
                      {feature?.name ?? item.source}
                    </span>
                    <span className="text-ink-2">
                      Item {index + 1} of {items.length} · {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </p>
                  <h2 className="mt-2 text-base font-semibold text-revision-strong">{item.title}</h2>
                </div>
                <div className="flex shrink-0 gap-2 print:hidden">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => moveRevisionItemUp(index)}
                    disabled={index === 0}
                  >
                    Move up
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => moveRevisionItemDown(index)}
                    disabled={index === items.length - 1}
                  >
                    Move down
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeRevisionItem(item.id)}>
                    Remove
                  </Button>
                </div>
              </div>
              {/* Body is plain markdown text; scores/numbers stay as text. */}
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-sans text-[16px] leading-relaxed text-ink">
                {item.body}
              </pre>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
