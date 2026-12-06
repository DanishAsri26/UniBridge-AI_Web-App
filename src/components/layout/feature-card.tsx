import Link from "next/link";
import type { FeatureConfig } from "./features";

/**
 * Pastel feature card for the dashboard and recent lists (design guide
 * sections 4 and 5): the feature badge always shows icon + name, never colour
 * alone. The whole card is one link with a visible focus ring; cards without
 * a href render as a static card with a "Coming soon" badge.
 */
export function FeatureCard({
  feature,
  title,
  subtitle,
  href,
}: {
  feature: FeatureConfig;
  title: string;
  subtitle: string;
  /** Destination with the sample pre-filled; omit for "Coming soon". */
  href?: string;
}) {
  const badge = (
    <span
      className={`${feature.pastelClass} text-ink rounded-full inline-flex items-center gap-1.5 px-2.5 py-1`}
    >
      <feature.icon aria-hidden size={12} strokeWidth={1.75} className={feature.strongClass} />
      <span className="text-label uppercase">{feature.name}</span>
    </span>
  );

  const body = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="bg-canvas text-ink rounded-full flex h-8 w-8 items-center justify-center">
          <feature.icon
            aria-hidden
            size={16}
            strokeWidth={1.75}
            className={feature.strongClass}
          />
        </span>
        {href ? null : (
          <span className="bg-panel text-ink-2 rounded-full px-2.5 py-1">
            <span className="text-label uppercase">Coming soon</span>
          </span>
        )}
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <h3 className="text-h3 text-ink">{title}</h3>
        <p className="text-small text-ink-2">{subtitle}</p>
      </div>
    </>
  );

  if (!href) {
    return (
      <div className={`${feature.pastelClass} rounded-card p-6`}>
        <div className="flex flex-wrap items-center gap-2">{badge}</div>
        {body}
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={`${feature.pastelClass} focus-visible:ring-ink rounded-card focus-visible:ring-2 focus-visible:ring-offset-2 p-6 transition-colors hover:brightness-[1.02]`}
    >
      <div className="flex flex-wrap items-center gap-2">{badge}</div>
      {body}
    </Link>
  );
}
