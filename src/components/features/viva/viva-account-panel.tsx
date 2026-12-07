"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { VIVA_PERSONA_LABELS, type VivaPersona } from "@/lib/prompts/viva";

type SavedSession = {
  id: string;
  persona: VivaPersona;
  language: string;
  overall_score: number | null;
  created_at: string;
};

type AuthState =
  | { kind: "loading" }
  | { kind: "anonymous" }
  | { kind: "signed-in"; email: string; sessions: SavedSession[] };

/**
 * Signed-in status + "My saved rounds" for /viva (step 1.7). Reads go through
 * the user's own cookie session (browser client) so RLS keeps each user to
 * their own rows. Anonymous users see only the sign-in prompt — Demo Mode
 * never touches the database.
 */
export function VivaAccountPanel() {
  const [auth, setAuth] = useState<AuthState>({ kind: "loading" });
  const router = useRouter();

  const load = useCallback(async () => {
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user?.email) {
        setAuth({ kind: "anonymous" });
        return;
      }
      const { data: sessions, error } = await supabase
        .from("viva_sessions")
        .select("id, persona, language, overall_score, created_at")
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      setAuth({ kind: "signed-in", email: user.email, sessions: sessions ?? [] });
    } catch {
      // Supabase env vars missing or unreachable: behave like Demo Mode.
      setAuth({ kind: "anonymous" });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function signOut() {
    await fetch("/api/auth/sign-out", { method: "POST" }).catch(() => null);
    router.refresh();
    setAuth({ kind: "anonymous" });
  }

  if (auth.kind === "loading") return null;

  if (auth.kind === "anonymous") {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/login" className="underline">
          Sign in to save your rounds
        </Link>{" "}
        — Demo Mode works without an account.
      </p>
    );
  }

  return (
    <div className="space-y-2 rounded-2xl border p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Signed in as <strong>{auth.email}</strong>
        </p>
        <Button variant="ghost" size="sm" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>

      {auth.sessions.length > 0 && (
        <div className="space-y-1">
          <p className="text-sm font-medium">My saved rounds</p>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {auth.sessions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2">
                <span>
                  {new Date(s.created_at).toLocaleString()} — {VIVA_PERSONA_LABELS[s.persona]}
                </span>
                <span>{s.overall_score !== null ? `${s.overall_score}/10` : "—"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
