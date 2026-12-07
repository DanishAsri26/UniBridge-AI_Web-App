"use client";

import { History } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { DemoModePill } from "@/components/layout/demo-mode-pill";
import { Mascot } from "@/components/layout/mascot";
import { RecentWorkList } from "@/components/layout/recent-work-list";
import { VivaClarityChart } from "@/components/layout/viva-clarity-chart";
import { useVivaHistory } from "@/components/features/viva/use-viva-history";

/**
 * History page: the viva clarity chart and recent work as full-width cards.
 * Signed in: real saved rounds from Supabase. Anonymous (Demo Mode):
 * placeholder data from src/data/samples/demo-dashboard.ts.
 */
export default function HistoryPage() {
  const vivaHistory = useVivaHistory();

  return (
    <AppShell>
      <div className="flex flex-col gap-8">
        <DemoModePill />
        <header className="flex flex-wrap items-center gap-4">
          <span className="bg-viva rounded-full flex h-12 w-12 items-center justify-center">
            <History aria-hidden size={20} strokeWidth={1.75} className="text-viva-strong" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-h1 text-ink">History</h1>
            <p className="text-small text-ink-2">
              Your recent work and viva progress.
            </p>
          </div>
          <Mascot name="rocket" size="lg" speech="Jom look back, move forward!" />
        </header>

        {/* Stacked at every width: chart on top, recent below (team call 2026-12-07). */}
        <div className="flex flex-col gap-6">
          <div className="bg-viva rounded-card p-6">
            <VivaClarityChart
              rounds={vivaHistory.rounds}
              latestScore={vivaHistory.latestScore}
            />
          </div>
          <div className="bg-viva rounded-card p-6">
            <RecentWorkList history={vivaHistory} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
