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
      ? "bg-decoder border-line"
      : "bg-canvas border-line";
  const headingClasses = accent === "rojak" ? "text-decoder-strong" : "text-polisher-strong";

  return (
    <section className={`flex min-h-0 flex-col rounded-card border p-6 ${accentClasses}`}>
      <header className="mb-2">
        <h2 className={`text-h3 ${headingClasses}`}>{title}</h2>
        <p className="text-small text-ink-2">{subtitle}</p>
      </header>
      <div ref={bodyRef} className="min-h-48 flex-1 overflow-y-auto text-body text-ink max-w-[70ch]">
        {content ? (
          <div className="flex flex-col gap-2 [&_ul]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1 [&_ul]:pl-5 [&_h1]:hidden [&_h2]:text-h3 [&_h2]:text-ink [&_h3]:text-h3 [&_h2]:mt-2 [&_h3]:mt-2 [&_p]:flex [&_p]:flex-col [&_p]:gap-1">
            <ReactMarkdown>{content}</ReactMarkdown>
            {streaming && (
              <span className="bg-ink ml-0.5 inline-block h-4 w-2 animate-pulse motion-reduce:animate-none align-middle" aria-hidden />
            )}
          </div>
        ) : (
          <p className="text-small text-ink-2 italic">
            {streaming ? "Waiting for the first words…" : "Your results will appear here."}
          </p>
        )}
      </div>
    </section>
  );
}
