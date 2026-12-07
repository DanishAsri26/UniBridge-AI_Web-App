"use client";

import Link from "next/link";

/**
 * Empty state for the revision sheet: explains the sheet and points users to
 * the three features whose "Add to revision sheet" actions feed it.
 * Hidden when printing.
 */
export function RevisionEmptyState() {
  return (
    <div className="rounded-card border border-line bg-card p-8 text-center print:hidden">
      <p className="text-[16px] font-medium text-ink">Your revision sheet is empty</p>
      <p className="mx-auto mt-2 max-w-md text-small text-ink-2">
        Save results to it from Lecture Decoder, Register Polisher or the Viva Simulator — then
        reorder them here and export everything as Markdown or PDF.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3 text-small">
        <Link href="/decoder" className="underline">
          Go to Lecture Decoder
        </Link>
        <Link href="/polisher" className="underline">
          Go to Register Polisher
        </Link>
        <Link href="/viva" className="underline">
          Go to Viva Simulator
        </Link>
      </div>
    </div>
  );
}
