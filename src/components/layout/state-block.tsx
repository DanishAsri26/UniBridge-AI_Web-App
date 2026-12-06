import Link from "next/link";
import { RotateCcw } from "lucide-react";

/**
 * Loading / error / empty states (design guide section 7). One component,
 * three variants. The skeleton shimmer is disabled when the user prefers
 * reduced motion.
 */
export type StateBlockProps =
  | { variant: "loading"; label?: string }
  | {
      variant: "error";
      message: string;
      onRetry: () => void;
    }
  | { variant: "empty"; message: string; sampleHref: string; sampleLabel: string };

export function StateBlock(props: StateBlockProps) {
  if (props.variant === "loading") {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label={props.label ?? "Loading"}>
        {[100, 92, 96, 70].map((width, i) => (
          <div
            key={i}
            className="bg-panel rounded-field state-block-shimmer h-5"
            style={{ width: `${width}%` }}
          />
        ))}
      </div>
    );
  }

  if (props.variant === "error") {
    return (
      <div className="bg-panel rounded-card flex flex-col items-start gap-4 p-6" role="alert">
        <p className="text-body text-ink">{props.message}</p>
        <button
          type="button"
          onClick={props.onRetry}
          className="bg-ink text-canvas focus-visible:ring-ink rounded-full font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 inline-flex h-11 items-center gap-2 px-5 text-body"
        >
          <RotateCcw aria-hidden size={16} strokeWidth={1.75} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-panel rounded-card p-6">
      <p className="text-body text-ink">{props.message}</p>
      <Link
        href={props.sampleHref}
        className="text-ink focus-visible:ring-ink rounded-card focus-visible:ring-2 focus-visible:ring-offset-2 mt-4 inline-flex h-11 items-center px-5 font-semibold underline underline-offset-4"
      >
        {props.sampleLabel}
      </Link>
    </div>
  );
}
