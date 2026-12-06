"use client";

import { useState } from "react";
import { getFeature } from "./features";

/**
 * Feature filter chips (design guide section 4): All · Decoder · Polisher ·
 * Viva. The active chip is an Ink fill with white text; chips wrap to a new
 * line instead of being cut off.
 */
export type Filter = "all" | "decoder" | "polisher" | "viva";

const FILTERS: readonly Filter[] = ["all", "decoder", "polisher", "viva"];

const FILTER_LABELS: Record<Filter, string> = {
  all: "All",
  decoder: "Decoder",
  polisher: "Polisher",
  viva: "Viva",
};

export function FilterChips({ onFilterChange }: { onFilterChange: (filter: Filter) => void }) {
  const [active, setActive] = useState<Filter>("all");

  const select = (filter: Filter) => {
    setActive(filter);
    onFilterChange(filter);
  };

  return (
    <div
      role="group"
      aria-label="Filter samples by feature"
      className="flex flex-wrap gap-4"
    >
      {FILTERS.map((filter) => {
        const isActive = active === filter;
        const feature = filter === "all" ? null : getFeature(filter);
        return (
          <button
            key={filter}
            type="button"
            aria-pressed={isActive}
            onClick={() => select(filter)}
            className={`focus-visible:ring-ink rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas inline-flex h-11 items-center gap-2 px-4 text-body transition-colors ${
              isActive ? "bg-ink text-canvas" : "bg-panel text-ink-2 hover:bg-white"
            }`}
          >
            {feature ? (
              <span
                className={`bg-canvas rounded-full flex h-6 w-6 items-center justify-center ${
                  isActive ? "text-ink" : feature.strongClass
                }`}
                aria-hidden
              >
                <feature.icon size={12} strokeWidth={1.75} />
              </span>
            ) : null}
            <span className="font-semibold">{FILTER_LABELS[filter]}</span>
          </button>
        );
      })}
    </div>
  );
}
