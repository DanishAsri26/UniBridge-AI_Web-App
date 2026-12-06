import type { ReactNode } from "react";
import { AppRail } from "./app-rail";

/**
 * Three-zone layout from docs/design-guide.md section 4:
 * rail (88px, Panel) + main (fluid, max 880px content, 48px padding) +
 * right panel (320px, Panel). 16px gap between zones and the window edge.
 * At 768–1279px the right panel moves below main; under 768px the rail
 * becomes a bottom tab bar (AppRail handles both).
 */
export function AppShell({
  children,
  rightPanel,
}: {
  children: ReactNode;
  rightPanel?: ReactNode;
}) {
  return (
    <div className="bg-canvas min-h-screen p-4">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 md:flex-row">
        <AppRail />
        <div className="flex min-w-0 flex-1 flex-col gap-4 xl:flex-row">
          <main className="min-w-0 flex-1">
            <div className="mx-auto flex max-w-[880px] flex-col gap-8 px-6 py-12 pb-28 md:px-12 md:pb-12">
              {children}
            </div>
          </main>
          {rightPanel ? (
            <aside className="bg-panel rounded-panel w-full shrink-0 xl:w-[320px]">
              {rightPanel}
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}
