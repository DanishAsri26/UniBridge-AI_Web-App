"use client";

import { useState } from "react";
import { FeatureCard } from "@/components/layout/feature-card";
import { FilterChips, type Filter } from "@/components/layout/filter-chips";
import { getFeature } from "@/components/layout/features";
import { StateBlock } from "@/components/layout/state-block";
import { SAMPLES } from "@/data/samples";

/**
 * Filter chips + the 2×2 sample grid (1 column under 768px). The three sample
 * cards come from SAMPLES (Flow A order); the 4th slot is the Revision sheet
 * (Coming soon, not a link). When a filter hides every card, an empty
 * StateBlock points back to the sample.
 */
export function SampleGrid() {
  const [filter, setFilter] = useState<Filter>("all");

  const samples = SAMPLES.map((sample) => ({
    sample,
    feature: getFeature(sample.feature),
    href: `${getFeature(sample.feature).href}?sample=${sample.id}`,
  })).filter(({ sample }) => filter === "all" || sample.feature === filter);

  const showRevision = filter === "all";
  const isEmpty = samples.length === 0 && !showRevision;

  return (
    <div className="flex flex-col gap-8">
      <FilterChips onFilterChange={setFilter} />
      <section aria-labelledby="start-with-sample" className="flex flex-col gap-6">
        <h2 id="start-with-sample" className="text-h2 text-ink">
          Start with a sample
        </h2>
        {isEmpty ? (
          <StateBlock
            variant="empty"
            message="Nothing here for this filter yet."
            sampleHref="/decoder?sample=cs-lecture-graphs"
            sampleLabel="Try the sample lecture"
            mascotHint="Paste a lecture to start!"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {samples.map(({ sample, feature, href }) => (
              <FeatureCard
                key={sample.id}
                feature={feature}
                title={sample.title}
                subtitle={sample.subtitle}
                href={href}
              />
            ))}
            {showRevision ? (
              <FeatureCard
                feature={getFeature("revision")}
                title="Revision sheet"
                subtitle="Your study guide · save results from any feature"
                href="/revision"
              />
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
