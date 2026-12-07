import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Mascot } from "./mascot";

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
  | {
      variant: "empty";
      message: string;
      sampleHref: string;
      sampleLabel: string;
      /** Mascot speech-bubble text; each feature passes its own. */
      mascotHint?: string;
    };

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
        <div className="flex items-center gap-4">
          <Mascot name="crying" size="md" alt="" />
          <p className="text-body text-ink">{props.message}</p>
        </div>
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
    <div className="bg-panel rounded-card flex flex-col gap-4 p-6">
      <div className="flex items-center gap-4">
        <Mascot name="quiet" size="md" speech={props.mascotHint ?? "Paste something to start!"} />
        <p className="text-body text-ink">{props.message}</p>
      </div>
      <Link
        href={props.sampleHref}
        className="text-ink focus-visible:ring-ink rounded-card focus-visible:ring-2 focus-visible:ring-offset-2 inline-flex h-11 items-center px-5 font-semibold underline underline-offset-4 self-start"
      >
        {props.sampleLabel}
      </Link>
    </div>
  );
}
