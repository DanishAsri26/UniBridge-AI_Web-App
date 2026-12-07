import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * PATCH /api/auth/profile — edit the signed-in user's full name and
 * university. Requires a valid session (401 otherwise). Updates both
 * auth.user_metadata (source of the greeting) and the public.profiles row
 * via RLS (user's own session).
 */
const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  university: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  /** Mascot avatar path; validated against the known list. */
  avatar: z
    .string()
    .regex(/^\/assets\/avatars\/maskot-[1-9]\.png$/)
    .optional(),
});

export async function PATCH(req: Request) {
  let fullName: string | undefined;
  let university: string | undefined;
  let avatar: string | undefined;
  try {
    const body: unknown = await req.json().catch(() => null);
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Name and university must be 100 characters or fewer." }, { status: 400 });
    }
    if (!parsed.data.fullName && !parsed.data.university && !parsed.data.avatar) {
      return Response.json({ error: "Nothing to update." }, { status: 400 });
    }
    fullName = parsed.data.fullName;
    university = parsed.data.university;
    avatar = parsed.data.avatar;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: "You must be signed in to edit your profile." }, { status: 401 });
  }

  // 1) auth.user_metadata — the greeting reads from here.
  const metadata: { full_name?: string; university?: string; avatar?: string } = {};
  if (fullName) metadata.full_name = fullName;
  if (university) metadata.university = university;
  if (avatar) metadata.avatar = avatar;
  const { error: updateError } = await supabase.auth.updateUser({ data: metadata });
  if (updateError) {
    console.error("[api/auth/profile] updateUser failed:", updateError.message);
    return Response.json({ error: "Could not update your profile. Please try again." }, { status: 502 });
  }

  // 2) public.profiles row — keep university in sync (RLS: own rows only).
  if (university) {
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ university })
      .eq("id", user.id);
    if (profileError) {
      console.error("[api/auth/profile] profiles update failed:", profileError.message);
      // metadata already saved; non-fatal for the user experience
    }
  }

  const { data: userData } = await supabase.auth.getUser();
  return Response.json(
    {
      fullName: userData.user?.user_metadata?.full_name ?? fullName ?? null,
      university: userData.user?.user_metadata?.university ?? university ?? null,
      avatar: userData.user?.user_metadata?.avatar ?? avatar ?? null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
