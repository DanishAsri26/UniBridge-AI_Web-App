"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User } from "lucide-react";
import { FEATURES } from "./features";

/**
 * Left icon rail (≥ 768px) and bottom tab bar (< 768px), per
 * docs/design-guide.md section 4. Every icon-only button carries its name in
 * aria-label and title (tooltip) — section 7 accessibility.
 */
export function AppRail() {
  const pathname = usePathname();

  const items = [
    { name: "Home", href: "/dashboard", icon: Home },
    ...FEATURES.map((f) => ({ name: f.name, href: f.href, icon: f.icon })),
  ];

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <>
      {/* Left rail (≥ 768px) */}
      <nav
        aria-label="Main navigation"
        className="bg-panel rounded-panel hidden w-[88px] shrink-0 flex-col items-center justify-between py-4 md:flex"
      >
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/"
            aria-label="UniBridge AI home"
            title="UniBridge AI home"
            className="bg-ink text-canvas rounded-field font-heading flex h-11 w-11 items-center justify-center text-h3"
          >
            U
          </Link>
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
        <Link
          href="/login"
          aria-label="Sign in"
          title="Sign in"
          className="bg-canvas text-ink focus-visible:ring-ink focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-panel rounded-full flex h-11 w-11 items-center justify-center"
        >
          <User aria-hidden size={20} strokeWidth={1.75} />
        </Link>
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
