"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { VIVA_CLARITY_SCORES, VIVA_LATEST_SCORE } from "@/data/samples/demo-dashboard";

export type VivaHistoryState = {
  status: "loading" | "demo" | "real";
  /** Scores oldest-first for the chart. */
  rounds: { round: string; score: number }[];
  latestScore: string;
};

/**
 * Viva history for /profile and /history: real data when signed in, Demo Mode
 * placeholder when anonymous. Tries the session first, then falls back.
 */
export function useVivaHistory(): VivaHistoryState {
  const [state, setState] = useState<VivaHistoryState>({
    status: "loading",
    rounds: VIVA_CLARITY_SCORES.map((r) => ({ round: r.round, score: r.score })),
    latestScore: VIVA_LATEST_SCORE,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.user) {
          if (!cancelled) setState((s) => ({ ...s, status: "demo" }));
          return;
        }
        const res = await fetch("/api/viva/history", { cache: "no-store" });
        if (!res.ok) {
          if (!cancelled) setState((s) => ({ ...s, status: "demo" }));
          return;
        }
        const data = (await res.json()) as {
          rounds: { round: string; score: number }[];
        };
        if (!cancelled) {
          if (data.rounds.length === 0) {
            setState((s) => ({ ...s, status: "real", rounds: [], latestScore: "—" }));
          } else {
            const latest = data.rounds[data.rounds.length - 1];
            setState({
              status: "real",
              rounds: data.rounds,
              latestScore: `${latest.score} / 10`,
            });
          }
        }
      } catch {
        if (!cancelled) setState((s) => ({ ...s, status: "demo" }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
