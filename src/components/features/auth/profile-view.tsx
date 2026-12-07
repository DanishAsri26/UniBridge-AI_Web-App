"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import type { User } from "@supabase/supabase-js";

/**
 * User profile (part of step 1.7): shows the signed-in user, lets them sign
 * out. The rail's avatar links here once a session exists.
 */
export function ProfileView() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setLoading(false);
    });
  }, []);

  async function signOut() {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return <p className="text-body text-ink-2 p-8">Loading profile…</p>;
  }

  if (!user) {
    return (
      <main className="p-8 text-center space-y-4">
        <h1 className="text-h1">You are not signed in</h1>
        <p className="text-body text-ink-2">Sign in with your university email to see your profile.</p>
        <Link href="/login" className="bg-ink text-canvas rounded-field inline-block px-6 py-3 font-semibold">
          Go to sign in
        </Link>
      </main>
    );
  }

  const email = user.email ?? "unknown";
  const university = email.split("@")[1]?.replace(/\.edu\.my$/i, "") ?? "unknown university";

  return (
    <main className="p-8 space-y-6 max-w-xl mx-auto">
      <header className="space-y-1">
        <h1 className="text-h1">Profile</h1>
        <p className="text-body text-ink-2">Your UniBridge AI account.</p>
      </header>

      <dl className="rounded-card border border-line bg-panel p-6 space-y-3 text-body">
        <div>
          <dt className="text-small text-ink-2 uppercase">Email</dt>
          <dd className="font-semibold break-all">{email}</dd>
        </div>
        <div>
          <dt className="text-small text-ink-2 uppercase">University</dt>
          <dd className="font-semibold">{university}</dd>
        </div>
        <div>
          <dt className="text-small text-ink-2 uppercase">Sign-in method</dt>
          <dd>Magic link (passwordless)</dd>
        </div>
      </dl>

      <button
        onClick={signOut}
        className="rounded-field border border-line px-4 py-2 text-body hover:bg-panel"
      >
        Sign out
      </button>
    </main>
  );
}
