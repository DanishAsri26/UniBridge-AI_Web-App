import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";

/**
 * Server-side Supabase helpers. The anon key only — the service role key is
 * never used here so RLS always applies to every query.
 */

export function getSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Supabase env variables are not set");
  return createServerClient(url, anonKey, {
    cookies: {
      async getAll() {
        return (await cookies()).getAll();
      },
      async setAll(cookiesToSet) {
        try {
          const store = await cookies();
          for (const { name, value, options } of cookiesToSet) {
            store.set(name, value, options);
          }
        } catch {
          // Called from a Server Component: middleware refreshes sessions instead.
        }
      },
    },
  });
}

/**
 * Optional email-domain allowlist. Unset, empty or "*" means any valid email
 * may sign in; only real domains in the variable enable the check.
 */
export function allowedEmailDomains(): string[] | null {
  const raw = process.env.ALLOWED_EMAIL_DOMAINS?.trim();
  if (!raw || raw === "*") return null;
  const domains = raw
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
  return domains.length > 0 ? domains : null;
}

export function isEmailAllowed(email: string): boolean {
  const domains = allowedEmailDomains();
  if (!domains) return true;
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return domains.includes(domain);
}

/** The signed-in user from the cookie session, or null for anonymous users. */
export async function getServerUser(): Promise<User | null> {
  const supabase = getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
