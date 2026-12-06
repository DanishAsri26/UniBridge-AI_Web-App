"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { VivaPersona } from "@/lib/prompts/viva";
import { VivaSetupForm, type VivaSetup } from "@/components/features/viva/viva-setup-form";
import { VivaChat } from "@/components/features/viva/viva-chat";
import { useVivaTurn } from "@/components/features/viva/use-viva-turn";

/**
 * Viva Simulator page (US-5): setup form → 3-question streamed chat loop.
 * Scorecard arrives in step 1.6 and will read the hook's transcript.
 */
export default function VivaPage() {
  const [setup, setSetup] = useState<VivaSetup | null>(null);
  const { state, ask, answer, stop, reset } = useVivaTurn();
  const lastRequestRef = useRef<{ persona: VivaPersona; language: "en" | "ms"; context: string } | null>(null);

  const busy = state.status === "asking";

  function start(s: VivaSetup) {
    setSetup(s);
    lastRequestRef.current = s;
    void ask(s);
  }

  function retry() {
    if (lastRequestRef.current) void ask(lastRequestRef.current);
  }

  function restart() {
    reset();
    setSetup(null);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Viva Simulator</h1>
          <p className="text-sm text-muted-foreground">
            Practice your viva with a Friendly Tutor or a Strict FYP Panel — 3 questions on your
            abstract or slides.
          </p>
        </div>
        {setup && (
          <Button variant="outline" size="sm" onClick={restart}>
            Start over
          </Button>
        )}
      </header>

      <VivaSetupForm started={setup !== null} onStart={start} />

      {setup && (
        <VivaChat
          persona={setup.persona}
          state={state}
          busy={busy}
          onAnswer={(text) => void answer(text, setup)}
          onStop={stop}
          onRetry={retry}
        />
      )}
    </div>
  );
}
