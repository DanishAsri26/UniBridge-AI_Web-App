"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { RecentWorkList } from "@/components/layout/recent-work-list";
import { useVivaHistory } from "@/components/features/viva/use-viva-history";
import { VivaClarityChart } from "@/components/layout/viva-clarity-chart";

type ProfileState = {
  status: "loading" | "anonymous" | "ready";
  user: User | null;
};

type SaveState = "idle" | "saving" | "saved" | "error";

/** The 9 team mascots, offered as avatar choices. */
const AVATAR_CHOICES = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(
  (n) => `/assets/avatars/maskot-${n}.png`,
);

/**
 * User profile (step 1.7 follow-up): profile card (avatar, name, university),
 * edit form, sign out — and the history section (viva clarity chart + recent
 * work) combined under the profile info. Reads/writes via the user's own
 * Supabase session — RLS protects everything.
 */
export function ProfileView() {
  const router = useRouter();
  const vivaHistory = useVivaHistory();
  const [profile, setProfile] = useState<ProfileState>({ status: "loading", user: null });
  const [fullName, setFullName] = useState("");
  const [university, setUniversity] = useState("");
  const [avatar, setAvatar] = useState<string>(AVATAR_CHOICES[5]);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }: { data: { user: User | null } }) => {
      const user = data.user ?? null;
      if (!user) {
        setProfile({ status: "anonymous", user: null });
        return;
      }
      const meta = (user.user_metadata ?? {}) as {
        full_name?: string;
        university?: string;
        avatar?: string;
      };
      setFullName(typeof meta.full_name === "string" ? meta.full_name : "");
      setUniversity(typeof meta.university === "string" ? meta.university : "");
      if (
        typeof meta.avatar === "string" &&
        AVATAR_CHOICES.includes(meta.avatar)
      ) {
        setAvatar(meta.avatar);
      }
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
        body: JSON.stringify({ fullName, university, avatar }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error ?? `Update failed (${res.status})`);
      setSaveState("saved");
      router.refresh(); // refreshes server components (e.g. greeting) with the new name
    } catch (e) {
      setSaveState("error");
      setSaveError(e instanceof Error ? e.message : "Something went wrong");
    }
  }, [fullName, university, avatar, router]);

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
  const savedName = (user.user_metadata?.full_name as string) ?? "";
  const savedUniversity = (user.user_metadata?.university as string) ?? "";
  const dirty =
    fullName !== savedName ||
    university !== savedUniversity ||
    avatar !== ((user.user_metadata?.avatar as string) ?? AVATAR_CHOICES[5]);

  return (
    <main className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-1">
        <h1 className="text-h1 text-ink">Profile</h1>
        <p className="text-body text-ink-2">Your UniBridge AI account.</p>
      </header>

      {/* Profile card — hero style (avatar over pastel band, name + university,
          then the info/edit area) */}
      <section className="overflow-hidden rounded-card border border-line bg-panel">
        <div className="bg-viva relative px-6 pb-14 pt-10">
          <div className="absolute -bottom-12 left-6 h-24 w-24 overflow-hidden rounded-full border-4 border-panel bg-canvas">
            <Image
              src={avatar}
              alt="Your avatar"
              width={96}
              height={96}
              className="object-cover"
            />
          </div>
        </div>
        <div className="px-6 pb-6 pt-14">
          <h2 className="text-h2 text-ink">{fullName || email}</h2>
          <p className="text-small text-ink-2">
            {university || "University not set"}
          </p>
          <p className="text-small text-ink-2 mt-1 break-all">{email}</p>
        </div>
      </section>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="space-y-5"
      >
        <div className="space-y-2">
          <p className="text-small text-ink-2 font-medium">Choose your avatar</p>
          <div className="flex flex-wrap gap-3">
            {AVATAR_CHOICES.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  setAvatar(src);
                  window.dispatchEvent(new CustomEvent("unibridge-avatar-change", { detail: src }));
                }}
                aria-pressed={avatar === src}
                aria-label={`Choose mascot avatar ${src.match(/maskot-(\d)/)?.[1]}`}
                className={`h-16 w-16 overflow-hidden rounded-full transition-all ${
                  avatar === src
                    ? "ring-ink ring-offset-panel ring-2 ring-offset-2"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" width={64} height={64} className="object-cover" />
              </button>
            ))}
          </div>
        </div>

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

      {/* History combined under the profile info (user request 2026-12-07). */}
      <section className="space-y-6">
        <div className="bg-viva rounded-card p-6">
          <VivaClarityChart rounds={vivaHistory.rounds} latestScore={vivaHistory.latestScore} />
        </div>
        <div className="bg-viva rounded-card p-6">
          <RecentWorkList history={vivaHistory} />
        </div>
      </section>

      <button
        onClick={signOut}
        className="rounded-field border-line text-ink hover:bg-panel border px-4 py-2 text-body"
      >
        Sign out
      </button>
    </main>
  );
}
