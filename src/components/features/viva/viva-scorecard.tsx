"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VIVA_PERSONA_LABELS, VIVA_SCORE_SCALE, type VivaPersona, type VivaScore, type VivaTurn } from "@/lib/prompts/viva";
import { addRevisionItem, listRevisionItems } from "@/lib/revision";
import { overallScore } from "./use-viva-score";

type VivaScorecardProps = {
  persona: VivaPersona;
  language: "en" | "ms";
  score: VivaScore;
  /** Needed for the Markdown export (persona name + material title line). */
  transcript: VivaTurn[];
  materialTitle: string;
  saveStatus: "idle" | "saving" | "saved" | "error";
  onRetrySave: () => void;
  onTryAgain: () => void;
  onSwitchPersona: () => void;
};

function ScoreBar({ label, score, comment, ms }: { label: string; score: number; comment: string; ms: boolean }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm font-medium text-ink">
        <span>{label}</span>
        <span>
          {score}/{VIVA_SCORE_SCALE}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-field bg-panel">
        <div
          className="h-full rounded-field bg-viva"
          style={{ width: `${(score / VIVA_SCORE_SCALE) * 100}%` }}
        />
      </div>
      <p className="text-sm text-ink/80" lang={ms ? "ms" : undefined}>
        {comment}
      </p>
    </div>
  );
}

function buildMarkdown(input: Omit<VivaScorecardProps, "onTryAgain" | "onSwitchPersona">, overall: number): string {
  const lines: string[] = [
    `# UniBridge Viva Simulator — Scorecard`,
    ``,
    `- Examiner: ${VIVA_PERSONA_LABELS[input.persona]}`,
    `- Material: ${input.materialTitle}`,
    `- Overall: ${overall}/${VIVA_SCORE_SCALE}`,
    ``,
    `## Transcript`,
    ``,
    ...input.transcript.flatMap((t, i) => [`### Question ${i + 1}`, ``, t.question, ``, `**Answer ${i + 1}:** ${t.answer}`, ``]),
    `## Scores`,
    ``,
    ...input.score.answers.map((a) => `- **${a.label}: ${a.score}/${VIVA_SCORE_SCALE}** — ${a.comment}`),
    ``,
    `## Verdict`,
    ``,
    input.score.verdict,
    ``,
    `## Tips`,
    ``,
    ...input.score.tips.map((t) => `- ${t}`),
    ``,
  ];
  return lines.join("\n");
}

/**
 * Scorecard shown after the 3rd answer: overall score on top, verdict, one
 * ScoreBar per answer, then 3 tips, plus Try again / Switch persona / Export.
 */
export function VivaScorecard(props: VivaScorecardProps) {
  const { score } = props;
  const overall = overallScore(score);
  const ms = props.language === "ms";
  const [addedToRevision, setAddedToRevision] = useState(false);

  function exportMarkdown() {
    const md = buildMarkdown(props, overall);
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "viva-scorecard.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  /** Add the scorecard to the revision sheet (localStorage, no login needed).
   * Same title = same round: a second click updates the existing item instead
   * of stacking a duplicate. */
  function addToRevisionSheet() {
    const title = `Viva scorecard, ${VIVA_PERSONA_LABELS[props.persona]}`;
    const body = [
      `Overall: ${overall}/${VIVA_SCORE_SCALE}`,
      ``,
      `Verdict: ${score.verdict}`,
      ``,
      ...score.answers.map(
        (a, i) => `- Q${i + 1} ${a.label}: ${a.score}/${VIVA_SCORE_SCALE} — ${a.comment}`,
      ),
      ``,
      `Tips:`,
      ...score.tips.map((t) => `- ${t}`),
    ].join("\n");
    const existing = listRevisionItems().find((item) => item.title === title && item.body === body);
    if (!existing) {
      addRevisionItem({ source: "viva", title, body });
    }
    setAddedToRevision(true);
  }

  return (
    <div className="space-y-4 rounded-field border border-line bg-panel p-5" aria-live="polite">
      <div className="text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-ink/70">Overall</p>
        <p className="text-5xl font-semibold text-viva-strong">
          {overall}
          <span className="text-xl text-ink/60">/{VIVA_SCORE_SCALE}</span>
        </p>
        <p className="mt-1 text-[16px] text-ink" lang={ms ? "ms" : undefined}>
          {score.verdict}
        </p>
      </div>

      <div className="space-y-4">
        {score.answers.map((a, i) => (
          <ScoreBar key={i} label={a.label} score={a.score} comment={a.comment} ms={ms} />
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink" lang={ms ? "ms" : undefined}>
          {ms ? "Tips untuk penambahbaikan" : "Tips to improve"}
        </p>
        <ul className="list-disc space-y-1 pl-5 text-[16px] text-ink" lang={ms ? "ms" : undefined}>
          {score.tips.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button size="sm" onClick={props.onTryAgain}>
          Try again
        </Button>
        <Button variant="outline" size="sm" onClick={props.onSwitchPersona}>
          Switch persona
        </Button>
        <Button variant="outline" size="sm" onClick={addToRevisionSheet}>
          Add to revision sheet
        </Button>
        <Button variant="ghost" size="sm" onClick={exportMarkdown}>
          Export
        </Button>
      </div>

      {addedToRevision && (
        <p className="text-sm text-muted-foreground">
          Added to revision sheet —{" "}
          <Link href="/revision" className="underline">
            open it
          </Link>
        </p>
      )}

      {/* Step 1.7: persist state for signed-in users; anonymous stays silent. */}
      {props.saveStatus === "saving" && (
        <p className="text-sm text-muted-foreground">Saving to your account…</p>
      )}
      {props.saveStatus === "saved" && (
        <p className="text-sm text-muted-foreground">Saved to your account ✓</p>
      )}
      {props.saveStatus === "error" && (
        <p className="text-sm text-muted-foreground">
          Could not save this round.{" "}
          <button className="underline" onClick={props.onRetrySave}>
            Retry
          </button>
        </p>
      )}
    </div>
  );
}

/** Skeleton shown while scoring runs. */
export function VivaScorecardSkeleton() {
  return (
    <div className="space-y-4 rounded-field border border-line bg-panel p-5" aria-live="polite" aria-busy="true">
      <div className="space-y-2 text-center">
        <div className="mx-auto h-4 w-20 animate-pulse rounded-field bg-panel motion-reduce:animate-none" />
        <div className="mx-auto h-10 w-32 animate-pulse rounded-field bg-panel motion-reduce:animate-none" />
        <div className="mx-auto h-4 w-64 animate-pulse rounded-field bg-panel motion-reduce:animate-none" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 w-40 animate-pulse rounded-field bg-panel motion-reduce:animate-none" />
          <div className="h-2.5 w-full animate-pulse rounded-field bg-panel motion-reduce:animate-none" />
          <div className="h-4 w-72 animate-pulse rounded-field bg-panel motion-reduce:animate-none" />
        </div>
      ))}
      <p className="text-center text-sm text-ink/70">Scoring your answers…</p>
    </div>
  );
}
