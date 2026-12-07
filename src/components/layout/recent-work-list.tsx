import Link from "next/link";
import { RECENT_ITEMS } from "@/data/samples/demo-dashboard";
import { getFeature } from "./features";

/**
 * Recent work list (design guide sections 4 and 5): the feature badge always
 * shows icon + name, never colour alone. Each item links to its feature page
 * with the demo sample pre-filled via ?sample=. Demo Mode placeholder data
 * from src/data/samples/demo-dashboard.ts.
 */
export function RecentWorkList() {
  return (
    <section aria-labelledby="recent-heading" className="flex flex-col gap-4">
      <h2 id="recent-heading" className="text-h2 text-ink">
        Recent
      </h2>
      <ul className="flex flex-col gap-3">
        {RECENT_ITEMS.map((item) => {
          const feature = getFeature(item.feature);
          const href = `${feature.href}?sample=${item.sampleId}`;
          return (
            <li key={item.title}>
              <Link
                href={href}
                className="bg-canvas text-ink focus-visible:ring-ink rounded-card focus-visible:ring-2 focus-visible:ring-offset-2 flex items-center gap-4 p-4 transition-colors hover:brightness-[1.02]"
              >
                <span className="bg-panel text-ink rounded-full flex h-9 w-9 shrink-0 items-center justify-center">
                  <feature.icon
                    aria-hidden
                    size={16}
                    strokeWidth={1.75}
                    className={feature.strongClass}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-small font-semibold text-ink block truncate">
                    {item.title}
                  </span>
                  <span className="text-label text-ink-2 mt-1 block">{item.detail}</span>
                </span>
                <span className="text-label text-ink-2 shrink-0 uppercase">
                  {feature.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
