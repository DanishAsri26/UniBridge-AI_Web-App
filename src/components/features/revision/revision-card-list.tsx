"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { FEATURES } from "@/components/layout/features";
import { downloadPanelPdf } from "@/components/features/decoder/decoder-panel";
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
 * The revision sheet's cards: collapsed by default (source badge, title, date,
 * a short preview, and per-item View / Download PDF controls) so a long sheet
 * stays scannable. "View" expands the full markdown inline (tables included);
 * "Download PDF" opens the same print-styled document the decoder panels use.
 * Move up / down / Remove keep their controls, reduced to compact arrows.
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
        {items.map((item, index) => (
          <RevisionCard
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            onMoveUp={() => moveRevisionItemUp(index)}
            onMoveDown={() => moveRevisionItemDown(index)}
            onRemove={() => removeRevisionItem(item.id)}
          />
        ))}
      </ol>
    </div>
  );
}

function RevisionCard({
  item,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  item: RevisionItem;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const feature = FEATURES.find((f) => f.id === item.source);
  // Plain-text preview: strip markdown symbols (table pipes, bold, headings)
  // so the collapsed card reads cleanly. Full content via View / Download PDF.
  const preview = item.body
    .replace(/^#+\s+/gm, "")
    .replace(/\*\*/g, "")
    .replace(/^\|.*\|$/gm, (line) => line.replace(/\|/g, " ").replace(/\s+/g, " ").trim())
    .replace(/^[-*]\s+/gm, "• ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
  const previewText = `${preview}${preview.length < item.body.replace(/\s+/g, " ").length ? "…" : ""}`;

  return (
    <li className="rounded-card border border-line bg-card p-5 print:break-inside-avoid">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-small">
            <span
              className={`${feature?.pastelClass ?? "bg-revision"} rounded-field px-2 py-0.5 font-medium text-ink`}
            >
              {feature?.name ?? item.source}
            </span>
            <span className="text-ink-2">
              Item {index + 1} of {total} · {new Date(item.createdAt).toLocaleString()}
            </span>
          </p>
          <h2 className="mt-2 text-base font-semibold text-revision-strong">{item.title}</h2>
        </div>
        <div className="flex shrink-0 gap-2 print:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={onMoveUp}
            disabled={index === 0}
            aria-label={`Move ${item.title} up`}
          >
            ↑
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onMoveDown}
            disabled={index === total - 1}
            aria-label={`Move ${item.title} down`}
          >
            ↓
          </Button>
          <Button variant="ghost" size="sm" onClick={onRemove} aria-label={`Remove ${item.title}`}>
            Remove
          </Button>
        </div>
      </div>

      {expanded ? (
        <div className="mt-3 max-w-none space-y-2 text-[15px] leading-relaxed text-ink [&_li]:my-1 [&_p]:my-2 [&_strong]:font-semibold [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-ink/30 [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_th]:border [&_th]:border-ink/40 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.body}</ReactMarkdown>
        </div>
      ) : (
        <p className="mt-2 text-small text-ink-2">{previewText}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2 print:hidden">
        <Button variant="outline" size="sm" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Collapse" : "View"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            downloadPanelPdf(
              item.title,
              `Saved ${new Date(item.createdAt).toLocaleDateString()} — UniBridge AI revision sheet`,
              item.body,
              null,
            )
          }
        >
          ⬇ Download PDF
        </Button>
      </div>
    </li>
  );
}
