import { User } from "lucide-react";
import {
  RECENT_ITEMS,
  VIVA_CLARITY_SCORES,
  VIVA_LATEST_SCORE,
} from "@/data/samples/demo-dashboard";
import { getFeature } from "./features";

/**
 * Dashboard right panel (design guide section 4): greeting, viva clarity bar
 * chart (value printed on each bar) and recent work. Demo Mode placeholder
 * data from src/data/samples/demo-dashboard.ts.
 */
const MAX_SCORE = 10;

export function DashboardRightPanel() {
  const viva = getFeature("viva");

  return (
    <div className="flex flex-col gap-8 p-6">
      <div className="flex items-center gap-3">
        <span className="bg-canvas text-ink rounded-full flex h-11 w-11 items-center justify-center">
          <User aria-hidden size={20} strokeWidth={1.75} />
        </span>
        <p className="text-h2 text-ink">Hi there 👋</p>
      </div>

      <section aria-labelledby="viva-clarity-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="viva-clarity-heading" className="text-small text-ink-2">
            Viva clarity, last 5 rounds
          </h2>
          <p className={`text-h2 ${viva.strongClass}`}>{VIVA_LATEST_SCORE} latest</p>
        </div>
        <div className="bg-canvas rounded-field flex h-36 items-end justify-between gap-2 p-3">
          {VIVA_CLARITY_SCORES.map(({ round, score }) => (
            <div key={round} className="flex h-full w-full flex-col items-center justify-end gap-1">
              <span className="text-label text-ink-2">{score}</span>
              <div
                className="bg-viva-strong w-full rounded-t-full"
                style={{ height: `${(score / MAX_SCORE) * 100}%` }}
              />
              <span className="text-label text-ink-2">{round}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="recent-heading" className="flex flex-col gap-4">
        <h2 id="recent-heading" className="text-small text-ink-2">
          Recent
        </h2>
        <ul className="flex flex-col gap-3">
          {RECENT_ITEMS.map((item) => (
            <li key={item.title} className="bg-canvas rounded-field p-4">
              <p className="text-small font-semibold text-ink">{item.title}</p>
              <p className="text-label text-ink-2 mt-1">{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
