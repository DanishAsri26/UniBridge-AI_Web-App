import Link from "next/link";
import { RECENT_ITEMS } from "@/data/samples/demo-dashboard";
import { getFeature } from "./features";
import type { VivaHistoryState } from "@/components/features/viva/use-viva-history";

type RecentWork = {
  title: string;
  detail: string;
  feature: "decoder" | "polisher" | "viva";
  href: string;
};

/**
 * Recent work list (design guide sections 4 and 5): the feature badge always
 * shows icon + name, never colour alone.
 *
 * Signed in (history.status === "real"): lists the user's actual saved viva
 * rounds, each linking to /viva. Anonymous (Demo Mode): placeholder data from
 * src/data/samples/demo-dashboard.ts, each linking to the feature page with
 * the demo sample pre-filled via ?sample=. Signed-in with no saved rounds
 * shows an honest empty note.
 */
export function RecentWorkList({ history }: { history?: VivaHistoryState } = {}) {
  const status = history?.status ?? "demo";

  const works: RecentWork[] =
    status === "real"
      ? (history?.rounds ?? []).map((r) => ({
          title: r.round,
          detail: `Viva round · Score: ${r.score} / 10`,
          feature: "viva" as const,
          href: "/viva",
        }))
      : RECENT_ITEMS.map((item) => ({
          title: item.title,
          detail: item.detail,
          feature: item.feature,
          href: `${getFeature(item.feature).href}?sample=${item.sampleId}`,
        }));

  return (
    <section aria-labelledby="recent-heading" className="flex flex-col gap-4">
      <h2 id="recent-heading" className="text-h2 text-ink">
        Recent
      </h2>
      {status === "real" && works.length === 0 && (
        <p className="text-small text-ink-2 italic">
          No saved viva rounds yet — complete a round and it will appear here.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {works.map((work) => {
          const feature = getFeature(work.feature);
          return (
            <li key={work.title + work.detail}>
              <Link
                href={work.href}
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
                    {work.title}
                  </span>
                  <span className="text-label text-ink-2 mt-1 block">{work.detail}</span>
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
