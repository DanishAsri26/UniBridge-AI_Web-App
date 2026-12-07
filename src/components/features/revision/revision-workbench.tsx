"use client";

import { useEffect } from "react";
import { setRevisionScope } from "@/lib/revision";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useRevisionItems } from "./use-revision-items";
import { RevisionCardList } from "./revision-card-list";
import { RevisionEmptyState } from "./revision-empty-state";

/**
 * Revision sheet workbench (step 2.5, Flow F): cards from the localStorage
 * store, Download Markdown and Print to PDF, empty state when nothing saved.
 * Loading placeholder only during hydration so SSR output matches.
 */
export function RevisionWorkbench() {
  const items = useRevisionItems();

  // Scope the store to the signed-in user (or demo when anonymous).
  useEffect(() => {
    try {
      const supabase = getSupabaseBrowserClient();
      supabase.auth.getUser().then(({ data }) => {
        setRevisionScope(data.user?.id ?? null);
      });
    } catch {
      setRevisionScope(null);
    }
  }, []);

  if (items === null) {
    return <p className="text-small text-ink-2">Loading your revision sheet…</p>;
  }

  return (
    <div className="space-y-6">
      {/* Print stylesheet: hide the rail/nav and all interactive controls so
          the printed sheet is just the title and the cards. */}
      <style
        dangerouslySetInnerHTML={{
          __html: `@media print { nav[aria-label="Main navigation"], nav[aria-label="Feature navigation"] { display: none !important; } }`,
        }}
      />
      <header>
        <h1 className="text-2xl font-semibold">Revision sheet</h1>
        <p className="text-small text-ink-2">
          Saved results, in your order. Export as Markdown or print to PDF — stored in this browser
          only.
        </p>
      </header>

      {items.length === 0 ? <RevisionEmptyState /> : <RevisionCardList items={items} sheetTitle="UniBridge AI — Revision sheet" />}
    </div>
  );
}
