"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Personalized greeting for the dashboard: shows the signed-in user's name
 * ("Hi {name}!") with a Demo Mode note when anonymous. Reads the session on
 * mount — never blocks the hero from rendering (falls back to the generic
 * line while loading / signed out).
 */
export function DashboardGreeting() {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    try {
      const supabase = getSupabaseBrowserClient();
      supabase.auth.getUser().then(({ data }) => {
        const meta = (data.user?.user_metadata ?? {}) as { full_name?: string };
        const fullName = typeof meta.full_name === "string" ? meta.full_name.trim() : "";
        if (fullName) setName(fullName);
      });
    } catch {
      // Supabase env vars missing (Demo Mode without config): stay generic.
    }
  }, []);

  if (!name) {
    return <p className="text-small text-ink-2">Sign in to save your work and get a personal greeting.</p>;
  }
  return <p className="text-small font-semibold text-ink">Hi {name}! 👋</p>;
}
