import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { RevisionWorkbench } from "@/components/features/revision/revision-workbench";

export const metadata: Metadata = { title: "Revision sheet — UniBridge AI" };

/**
 * Revision sheet page (step 2.5, Flow F). Items live in the browser
 * (localStorage) so Demo Mode works with no login and no database.
 */
export default function RevisionPage() {
  return (
    <AppShell>
      <RevisionWorkbench />
    </AppShell>
  );
}
