"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";

type PanelProps = {
  title: string;
  subtitle: string;
  content: string;
  streaming: boolean;
  accent: "rojak" | "exam";
};

/**
 * One output panel. Auto-scrolls to the bottom while streaming and shows a
 * blinking caret at the end of the text.
 */
export function DecoderPanel({ title, subtitle, content, streaming, accent }: PanelProps) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (streaming && bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [content, streaming]);

  const accentClasses =
    accent === "rojak"
      ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30"
      : "border-sky-200 bg-sky-50/60 dark:border-sky-900 dark:bg-sky-950/30";
  const headingClasses = accent === "rojak" ? "text-emerald-900 dark:text-emerald-200" : "text-sky-900 dark:text-sky-200";

  return (
    <section className={`flex min-h-0 flex-col rounded-card border p-4 ${accentClasses}`}>
      <header className="mb-2">
        <h2 className={`text-base font-semibold ${headingClasses}`}>{title}</h2>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </header>
      <div ref={bodyRef} className="min-h-48 flex-1 overflow-y-auto text-sm leading-relaxed">
        {content ? (
          <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:mt-3 prose-p:my-2 prose-li:my-1">
            <ReactMarkdown>{content}</ReactMarkdown>
            {streaming && <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-current align-middle" />}
          </div>
        ) : (
          <p className="italic text-muted-foreground">
            {streaming ? "Waiting for the first words…" : "Hasil akan muncul di sini."}
          </p>
        )}
      </div>
    </section>
  );
}
