"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/layout/app-shell";
import { VivaSetupForm, type VivaSetup } from "@/components/features/viva/viva-setup-form";
import { VivaChat } from "@/components/features/viva/viva-chat";
import { useVivaTurn } from "@/components/features/viva/use-viva-turn";
import { useVivaScore } from "@/components/features/viva/use-viva-score";
import { VivaAccountPanel } from "@/components/features/viva/viva-account-panel";

/**
 * Viva Simulator page (US-5/US-5b): setup form → 3-question streamed chat →
 * scorecard (step 1.6, auto-scored when the round completes).
 */
export default function VivaPage() {
  const [setup, setSetup] = useState<VivaSetup | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const { state, ask, answer, stop, reset } = useVivaTurn();
  const lastRequestRef = useRef<VivaSetup | null>(null);

  const busy = state.status === "asking";
  const roundOver = state.status === "done";

  // Auto-scores when roundOver; retry re-scores with the same transcript.
  const vivaScore = useVivaScore(roundOver, state.transcript, setup);

  function start(s: VivaSetup) {
    setSetup(s);
    setShowSetup(false);
    lastRequestRef.current = s;
    void ask(s);
  }

  /** Try again: same persona, language and material, restart at question 1. */
  function tryAgain() {
    if (!setup) return;
    reset();
    vivaScore.reset();
    setShowSetup(false);
    lastRequestRef.current = setup;
    void ask(setup);
  }

  /** Switch persona: back to the setup form with the material kept. */
  function switchPersona() {
    reset();
    vivaScore.reset();
    setShowSetup(true);
  }

  function restart() {
    reset();
    vivaScore.reset();
    setSetup(null);
    setShowSetup(false);
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-8">
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Viva Simulator</h1>
            <p className="text-sm text-muted-foreground">
              Practice your viva with a Friendly Tutor or a Strict FYP Panel — 3 questions on your
              abstract or slides, then get a scorecard with tips.
            </p>
          </div>
          {setup && (
            <Button variant="outline" size="sm" onClick={restart}>
              Start over
            </Button>
          )}
        </header>

        {showSetup && setup ? (
          <VivaSetupForm
            started={false}
            initialContext={setup.context}
            onStart={start}
          />
        ) : (
          <VivaSetupForm started={setup !== null} onStart={start} />
        )}

        {setup && !showSetup && (
          <VivaChat
            persona={setup.persona}
            state={state}
            busy={busy}
            onAnswer={(text) => void answer(text, setup)}
            onStop={stop}
            onRetry={retry}
            materialTitle={materialTitle(setup.context)}
            score={{
              status: vivaScore.status,
              score: vivaScore.score,
              error: vivaScore.error,
              onRetryScore: vivaScore.retry,
              onTryAgain: tryAgain,
              onSwitchPersona: switchPersona,
            }}
          />
        )}
      </div>
    </AppShell>

      <VivaAccountPanel />

      {showSetup && setup ? (
        <VivaSetupForm
          started={false}
          initialContext={setup.context}
          onStart={start}
        />
      ) : (
        <VivaSetupForm started={setup !== null} onStart={start} />
      )}

      {setup && !showSetup && (
        <VivaChat
          persona={setup.persona}
          state={state}
          busy={busy}
          onAnswer={(text) => void answer(text, setup)}
          onStop={stop}
          onRetry={retry}
          materialTitle={materialTitle(setup.context)}
          score={{
            status: vivaScore.status,
            score: vivaScore.score,
            error: vivaScore.error,
            onRetryScore: vivaScore.retry,
            saveStatus: vivaScore.saveStatus,
            onRetrySave: vivaScore.retrySave,
            onTryAgain: tryAgain,
            onSwitchPersona: switchPersona,
          }}
        />
      )}
    </div>

  );

  function retry() {
    if (lastRequestRef.current) void ask(lastRequestRef.current);
  }
}

/** First line of the material, used as the export title. */
function materialTitle(context: string): string {
  const firstLine = context.trim().split("\n")[0] ?? "";
  return firstLine.length > 60 ? `${firstLine.slice(0, 57)}…` : firstLine || "Pasted material";
}
