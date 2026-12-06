"use client";

import type { PolisherTarget } from "@/data/samples";

/**
 * Segmented control for the target register (design guide section 5: Tabs
 * base, used for choices of two). Radio group semantics: keyboard arrows
 * move between the two options, the choice stays visible after polishing.
 */
const OPTIONS: { value: PolisherTarget; label: string }[] = [
  { value: "formal-malay", label: "Formal Malay" },
  { value: "academic-english", label: "Academic English" },
];

export function RegisterToggle({
  value,
  onChange,
  disabled = false,
}: {
  value: PolisherTarget;
  onChange: (target: PolisherTarget) => void;
  disabled?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Target register"
      className="bg-panel rounded-full inline-flex p-1"
    >
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`focus-visible:ring-ink rounded-full text-label px-4 py-2 focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 ${
              active ? "bg-ink text-canvas" : "text-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
