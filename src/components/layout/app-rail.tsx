"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { History, Home } from "lucide-react";
import { FEATURES } from "./features";

/**
 * Left icon rail (≥ 768px) and bottom tab bar (< 768px), per
 * docs/design-guide.md section 4. Every icon-only button carries its name in
 * aria-label and title (tooltip) — section 7 accessibility. History is a page
 * rather than a feature (no colour token of its own), so it joins the list
 * here after the features instead of in features.ts.
 */
export function AppRail() {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState("/assets/avatars/maskot-6.png");

  useEffect(() => {
    try {
      const supabase = getSupabaseBrowserClient();
      supabase.auth.getUser().then(({ data }) => {
        setSignedIn(!!data.user);
        const meta = (data.user?.user_metadata ?? {}) as { avatar?: string };
        if (typeof meta.avatar === "string" && meta.avatar) setAvatarSrc(meta.avatar);
      });
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        setSignedIn(!!session);
        const meta = (session?.user?.user_metadata ?? {}) as { avatar?: string };
        if (typeof meta.avatar === "string" && meta.avatar) setAvatarSrc(meta.avatar);
      });
      // Profile page dispatches this when the user picks a new avatar, so the
      // rail updates instantly without waiting for an auth event.
      const onAvatarChange = (e: Event) => {
        const src = (e as CustomEvent<string>).detail;
        if (typeof src === "string") setAvatarSrc(src);
      };
      window.addEventListener("unibridge-avatar-change", onAvatarChange);
      return () => {
        sub.subscription.unsubscribe();
        window.removeEventListener("unibridge-avatar-change", onAvatarChange);
      };
    } catch {
      // Supabase env vars missing (Demo Mode): stay signed-out UI.
    }
  }, []);

  const items = [
    { name: "Home", href: "/dashboard", icon: Home },
    ...FEATURES.map((f) => ({ name: f.name, href: f.href, icon: f.icon })),
    { name: "History", href: "/history", icon: History },
  ];

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <>
      {/* Left rail (≥ 768px) */}
      <nav
        aria-label="Main navigation"
        className="bg-panel rounded-panel fixed left-4 top-4 hidden h-[calc(100vh-2rem)] w-[88px] shrink-0 flex-col items-center justify-between py-4 md:flex"
      >
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/"
            aria-label="UniBridge AI home"
            title="UniBridge AI home"
            className="focus-visible:ring-ink flex h-11 w-11 items-center justify-center rounded-field focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-panel"
          >
            <Image
              src="/assets/logo/unibridge-logo.png"
              alt=""
              width={44}
              height={44}
              className="rounded-field object-contain"
              priority
            />
          </Link>
          {/* Profile button: directly below the logo when signed in. */}
          {signedIn && (
            <Link
              href="/profile"
              aria-label="Your profile"
              title="Your profile"
              className="bg-canvas focus-visible:ring-ink focus-visible:ring-offset-panel focus-visible:ring-2 focus-visible:ring-offset-2 rounded-full flex h-11 w-11 items-center justify-center overflow-hidden"
            >
              <Image
                src={avatarSrc}
                alt=""
                width={44}
                height={44}
                className="object-cover"
              />
            </Link>
          )}
          <ul className="flex flex-col items-center gap-4">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-label={item.name}
                  title={item.name}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`focus-visible:ring-ink focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-panel rounded-full flex h-11 w-11 items-center justify-center transition-colors ${
                    isActive(item.href)
                      ? "bg-ink text-canvas"
                      : "bg-canvas text-ink hover:bg-white"
                  }`}
                >
                  <item.icon aria-hidden size={20} strokeWidth={1.75} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {!signedIn && (
          <Link
            href="/login"
            aria-label="Sign in"
            title="Sign in"
            className="bg-canvas focus-visible:ring-ink focus-visible:ring-offset-panel focus-visible:ring-2 focus-visible:ring-offset-2 rounded-full flex h-11 w-11 items-center justify-center overflow-hidden"
          >
            <Image
              src={avatarSrc}
              alt=""
              width={44}
              height={44}
              className="object-cover"
            />
          </Link>
        )}
      </nav>

      {/* Bottom tab bar (< 768px) */}
      <nav
        aria-label="Main navigation"
        className="bg-panel rounded-field fixed inset-x-4 bottom-4 z-50 flex items-center justify-between px-2 py-2 md:hidden"
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-label={item.name}
            title={item.name}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={`focus-visible:ring-ink focus-visible:ring-2 rounded-full flex h-11 w-11 items-center justify-center transition-colors ${
              isActive(item.href) ? "bg-ink text-canvas" : "bg-canvas text-ink"
            }`}
          >
            <item.icon aria-hidden size={20} strokeWidth={1.75} />
          </Link>
        ))}
      </nav>
    </>
  );
}
