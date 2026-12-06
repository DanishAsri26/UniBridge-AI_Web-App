import { FlaskConical } from "lucide-react";

/**
 * Demo Mode pill (design guide section 4): always visible on the dashboard so
 * judges know the 3 samples are pre-loaded, no login or database needed.
 */
export function DemoModePill() {
  return (
    <span className="bg-panel text-ink-2 rounded-full inline-flex items-center gap-2 px-3 py-1.5">
      <FlaskConical aria-hidden size={14} strokeWidth={1.75} />
      <span className="text-label">Demo Mode · 3 sample materials loaded</span>
    </span>
  );
}
