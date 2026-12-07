import { User } from "lucide-react";
import { RecentWorkList } from "./recent-work-list";
import { VivaClarityChart } from "./viva-clarity-chart";

/**
 * Greeting + viva clarity chart + recent work, extracted from the /history
 * page work (team feedback 2026-12-07: history content had no function on the
 * dashboard). Not rendered anywhere in v1 — kept for when a signed-in
 * dashboard needs it again (step 1.7+). The chart and recent list are the
 * same components /history renders as cards.
 */
export function DashboardRightPanel() {
  return (
    <div className="flex flex-col gap-8 p-6">
      <div className="flex items-center gap-3">
        <span className="bg-canvas text-ink rounded-full flex h-11 w-11 items-center justify-center">
          <User aria-hidden size={20} strokeWidth={1.75} />
        </span>
        <p className="text-h2 text-ink">Hi there 👋</p>
      </div>

      <VivaClarityChart />
      <RecentWorkList />
    </div>
  );
}
