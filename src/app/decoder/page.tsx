import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { DecoderWorkbench } from "@/components/features/decoder/decoder-workbench";

export const metadata: Metadata = { title: "Lecture Decoder — UniBridge AI" };

/**
 * Rojak Lecture Decoder page. The demo PDF is provided outside the app
 * (shared folder for judges) — no in-app sample pre-fill.
 */
export default function DecoderPage() {
  return (
    <AppShell>
      <DecoderWorkbench />
    </AppShell>
  );
}
