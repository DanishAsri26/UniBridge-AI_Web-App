import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Mascot } from "@/components/layout/mascot";

export const metadata: Metadata = { title: "Revision sheet — UniBridge AI" };

/**
 * Revision sheet (US-6) is not built in v1 — honest placeholder, no fake
 * functionality: explains what the feature will do and links back to the
 * dashboard. The rail and dashboard card both point here.
 */
export default function RevisionPage() {
  return (
    <AppShell>
      <div className="flex flex-col gap-8">
        <header className="flex flex-wrap items-center gap-4">
          <span className="bg-revision rounded-full flex h-12 w-12 items-center justify-center">
            <ClipboardList
              aria-hidden
              size={20}
              strokeWidth={1.75}
              className="text-revision-strong"
            />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-h1 text-ink">Revision sheet</h1>
            <p className="text-small text-ink-2">
              Save your decoded lectures, polished drafts and viva tips in one study guide.
            </p>
          </div>
          <Mascot name="chilling" size="lg" speech="Coming soon, okay?" />
        </header>

        <div className="bg-revision rounded-card flex flex-col items-start gap-4 p-6">
          <p className="text-body text-ink max-w-[70ch]">
            The revision sheet is coming soon. You&rsquo;ll be able to keep every
            &ldquo;Add to revision sheet&rdquo; item here and export the whole guide
            before your exam.
          </p>
          <Link
            href="/dashboard"
            className="bg-ink text-canvas focus-visible:ring-ink rounded-full font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 inline-flex h-11 items-center gap-2 px-5 text-body"
          >
            <ArrowLeft aria-hidden size={16} strokeWidth={1.75} />
            Back to dashboard
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
