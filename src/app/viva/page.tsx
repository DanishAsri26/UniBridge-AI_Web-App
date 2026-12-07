"use client";

import { Suspense, useRef, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/layout/app-shell";
import { Mascot } from "@/components/layout/mascot";
import { MessageCircle } from "lucide-react";
import { VivaSetupForm, type VivaSetup } from "@/components/features/viva/viva-setup-form";
import { VivaChat } from "@/components/features/viva/viva-chat";
import { useVivaTurn } from "@/components/features/viva/use-viva-turn";
import { useVivaScore } from "@/components/features/viva/use-viva-score";
import { VivaAccountPanel } from "@/components/features/viva/viva-account-panel";
import { getSample } from "@/data/samples";
import type { VivaPersona } from "@/lib/prompts/viva";

/**
 * Viva Simulator page (US-5/US-5b): setup form → 3-question streamed chat →
 * scorecard (step 1.6, auto-scored when the round completes).
 */
function VivaPageInner() {
  const searchParams = useSearchParams();
  const [setup, setSetup] = useState<VivaSetup | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const { state, ask, answer, stop, reset } = useVivaTurn();
  const lastRequestRef = useRef<VivaSetup | null>(null);

  // Dashboard card link: /viva?sample=<id> pre-fills the material and persona
  // from that sample's defaults. Read once on mount; later param changes are ignored.
  const [sampleContext, setSampleContext] = useState<string | null>(null);
  const [samplePersona, setSamplePersona] = useState<VivaPersona | undefined>(undefined);
  useEffect(() => {
    const sampleId = searchParams.get("sample");
    const sample = sampleId ? getSample(sampleId) : undefined;
    if (sample?.feature === "viva") {
      setSampleContext(sample.text);
      // Sample persona ids ("friendly-tutor"/"strict-fyp-panel") map to the
      // API enum ("friendly"/"strict") by prefix.
      const p = sample.defaults?.vivaPersona;
      setSamplePersona(p ? (p.startsWith("friendly") ? "friendly" : "strict") : undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    // ask() closes over the pre-reset transcript (still 3 turns), so pass an
    // explicit empty transcript — otherwise the server treats this as the
    // final turn and replies with a closing line instead of Question 1.
    void ask(setup, []);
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
        <header className="flex flex-wrap items-center gap-4">
          <span className="bg-viva rounded-full flex h-12 w-12 items-center justify-center">
            <MessageCircle aria-hidden size={20} strokeWidth={1.75} className="text-viva-strong" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-h1 text-ink">Viva Simulator</h1>
            <p className="text-small text-ink-2">
              Practise your viva with a Friendly Tutor or a Strict FYP Panel — 3 questions on your
              abstract or slides, then get a scorecard with tips.
            </p>
          </div>
          <Mascot name="thinking" size="lg" speech="Ready for your viva?" />
          {setup && (
            <Button variant="outline" size="sm" onClick={restart}>
              Start over
            </Button>
          )}
        </header>

        {showSetup && setup ? (
          <VivaSetupForm started={false} initialContext={setup.context} onStart={start} />
        ) : (
          <VivaSetupForm
            started={setup !== null}
            initialContext={sampleContext ?? undefined}
            initialPersona={samplePersona}
            onStart={start}
          />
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

      <VivaAccountPanel />
    </AppShell>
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

export default function VivaPage() {
  return (
    <Suspense fallback={null}>
      <VivaPageInner />
    </Suspense>
  );
}
