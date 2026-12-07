"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

type ProfileState = {
  status: "loading" | "anonymous" | "ready";
  user: User | null;
};

type SaveState = "idle" | "saving" | "saved" | "error";

/**
 * User profile (step 1.7 follow-up): view and EDIT the signed-in user's full
 * name and university, plus sign out. Reads/writes via the user's own
 * Supabase session — RLS protects everything.
 */
export function ProfileView() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileState>({ status: "loading", user: null });
  const [fullName, setFullName] = useState("");
  const [university, setUniversity] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }: { data: { user: import("@supabase/supabase-js").User | null } }) => {
      const user = data.user ?? null;
      if (!user) {
        setProfile({ status: "anonymous", user: null });
        return;
      }
      const meta = (user.user_metadata ?? {}) as { full_name?: string; university?: string };
      setFullName(typeof meta.full_name === "string" ? meta.full_name : "");
      setUniversity(typeof meta.university === "string" ? meta.university : "");
      setProfile({ status: "ready", user });
    });
  }, []);

  const save = useCallback(async () => {
    setSaveState("saving");
    setSaveError("");
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, university }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error ?? `Update failed (${res.status})`);
      setSaveState("saved");
      router.refresh(); // refreshes server components (e.g. greeting) with the new name
    } catch (e) {
      setSaveState("error");
      setSaveError(e instanceof Error ? e.message : "Something went wrong");
    }
  }, [fullName, university, router]);

  async function signOut() {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (profile.status === "loading") {
    return <p className="text-body text-ink-2 p-8">Loading profile…</p>;
  }

  if (profile.status === "anonymous" || !profile.user) {
    return (
      <main className="p-8 text-center space-y-4">
        <h1 className="text-h1 text-ink">You are not signed in</h1>
        <p className="text-body text-ink-2">
          Sign in with your university email to view and edit your profile.
        </p>
        <Link
          href="/login"
          className="bg-ink text-canvas rounded-field inline-block px-6 py-3 font-semibold"
        >
          Go to sign in
        </Link>
      </main>
    );
  }

  const user = profile.user;
  const email = user.email ?? "unknown";
  const dirty =
    fullName !== ((user.user_metadata?.full_name as string) ?? "") ||
    university !== ((user.user_metadata?.university as string) ?? "");

  return (
    <main className="mx-auto max-w-xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-h1 text-ink">Profile</h1>
        <p className="text-body text-ink-2">Your UniBridge AI account.</p>
      </header>

      <dl className="rounded-card border-line bg-panel space-y-3 rounded-card border p-6 text-body">
        <div>
          <dt className="text-small text-ink-2 uppercase">Email</dt>
          <dd className="text-ink font-semibold break-all">{email}</dd>
        </div>
        <div>
          <dt className="text-small text-ink-2 uppercase">Sign-in method</dt>
          <dd className="text-ink">
            {user.app_metadata?.provider === "password" ? "Email & password" : "Magic link"}
          </dd>
        </div>
      </dl>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="space-y-4"
      >
        <div className="space-y-1">
          <label htmlFor="profile-name" className="text-small text-ink-2 font-medium">
            Full name
          </label>
          <input
            id="profile-name"
            type="text"
            maxLength={100}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              setSaveState("idle");
            }}
            className="bg-canvas rounded-field border-line focus-visible:ring-ink text-body text-ink w-full border px-3 py-2 focus-visible:ring-2 focus-visible:ring-offset-2 outline-none"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="profile-university" className="text-small text-ink-2 font-medium">
            University
          </label>
          <input
            id="profile-university"
            type="text"
            maxLength={100}
            value={university}
            onChange={(e) => {
              setUniversity(e.target.value);
              setSaveState("idle");
            }}
            className="bg-canvas rounded-field border-line focus-visible:ring-ink text-body text-ink w-full border px-3 py-2 focus-visible:ring-2 focus-visible:ring-offset-2 outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saveState === "saving" || !dirty}
            className="bg-ink text-canvas rounded-field px-5 py-2 text-body font-semibold disabled:opacity-50"
          >
            {saveState === "saving" ? "Saving…" : "Save changes"}
          </button>
          {saveState === "saved" && <span className="text-small text-ink-2">Saved ✓</span>}
          {saveState === "error" && (
            <span className="text-small text-red-700">{saveError}</span>
          )}
        </div>
      </form>

      <button
        onClick={signOut}
        className="rounded-field border-line text-ink hover:bg-panel border px-4 py-2 text-body"
      >
        Sign out
      </button>
    </main>
  );
}
