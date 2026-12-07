import { AppShell } from "@/components/layout/app-shell";
import { DemoModePill } from "@/components/layout/demo-mode-pill";
import { DashboardGreeting } from "@/components/layout/dashboard-greeting";
import { Mascot } from "@/components/layout/mascot";
import { SampleGrid } from "./sample-grid";

/**
 * Dashboard (Flow A step 2, design guide section 4): the first screen judges
 * see after Try Demo Mode. Works with no login and no database. The greeting,
 * viva chart and recent work moved to /history (team feedback 2026-12-07);
 * the main content now uses the full width.
 */
export default function DashboardPage() {
  return (
    <AppShell>
      <div className="flex flex-col gap-8">
        <DemoModePill />
        <div className="flex flex-col gap-4">
          <div className="flex flex-col-reverse items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="flex flex-col gap-4">
              <h1 className="text-display">
                Faham rojak, <span lang="ms">hantar formal.</span>
              </h1>
              <DashboardGreeting />
              <p className="text-body text-ink-2 max-w-[70ch]">
                Understand lectures in Manglish. Submit in Formal Malay or Academic English.
              </p>
            </div>
            <Mascot
              name="cool"
              size="hero"
              speech="Steady lah, you got this!"
              alt="UniBridge mascot wearing sunglasses and giving a thumbs up"
            />
          </div>
        </div>
        <SampleGrid />
      </div>
    </AppShell>
  );
}
