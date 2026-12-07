import Link from "next/link";
import Image from "next/image";
import { getFeature } from "@/components/layout/features";
import { Mascot } from "@/components/layout/mascot";

/**
 * Landing page (user-flows.md: Flow A step 1). Server component, no AppShell:
 * one pitch, Try Demo Mode goes straight to the dashboard — no login, no
 * database.
 */
const TILE_LINES: Record<string, string> = {
  decoder: "English lectures in, Manglish explanations and exam summaries out.",
  polisher: "Rough Manglish notes into Formal Malay or Academic English.",
  viva: "Practise your FYP viva with a Friendly Tutor or a Strict FYP Panel.",
};

export default function Home() {
  const tiles = (["decoder", "polisher", "viva"] as const).map((id) => getFeature(id));

  return (
    <main className="bg-canvas text-ink flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-[880px] flex-col items-center gap-12 text-center">
        <header className="flex flex-col items-center gap-8">
          <div className="flex flex-col items-center gap-4 md:flex-row md:items-end md:gap-6">
            <Image
              src="/assets/logo/unibridge-logo.png"
              alt="UniBridge AI logo"
              width={440}
              height={220}
              className="object-contain"
              priority
            />
            <Mascot
              name="waving"
              size="hero"
              speech="Hai! Jom try."
              bubbleSide="top"
              mobile="show"
              priority
            />
          </div>
          <h1 className="text-display">
            Faham rojak, <span lang="ms">hantar formal.</span>
          </h1>
          <p className="text-body text-ink-2 max-w-[70ch]">
            Understand lectures in Manglish. Submit in Formal Malay or Academic English.
          </p>
        </header>

          <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
          {tiles.map((feature) => (
            <div
              key={feature.id}
              className={`${feature.pastelClass} rounded-card flex flex-col items-start gap-2 p-6 text-left`}
            >
              <span
                className="bg-canvas rounded-full flex h-8 w-8 items-center justify-center"
                aria-hidden
              >
                <feature.icon size={16} strokeWidth={1.75} className={feature.strongClass} />
              </span>
              <h2 className="text-h3 text-ink">{feature.name}</h2>
              <p className="text-small text-ink-2">{TILE_LINES[feature.id]}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/dashboard"
            className="bg-ink text-canvas focus-visible:ring-ink rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas inline-flex h-11 items-center px-6 font-semibold text-body"
          >
            Try Demo Mode
          </Link>
          <Link
            href="/signup"
            className="border-line text-ink border bg-transparent focus-visible:ring-ink rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas inline-flex h-11 items-center px-6 font-semibold text-body"
          >
            Sign up
          </Link>
          <Link
            href="/login"
            className="border-line text-ink border bg-transparent focus-visible:ring-ink rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas inline-flex h-11 items-center px-6 font-semibold text-body"
          >
            Sign in
          </Link>
        </div>

        <p className="text-small text-ink-2">
          Demo Mode needs no login and no account — 3 samples are pre-loaded.
        </p>
      </div>
    </main>
  );
}
