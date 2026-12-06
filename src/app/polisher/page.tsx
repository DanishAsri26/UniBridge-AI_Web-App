import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { PolisherWorkbench } from "@/components/features/polisher/polisher-workbench";
import { getSample } from "@/data/samples";

export const metadata: Metadata = { title: "Register Polisher — UniBridge AI" };

/**
 * Register Polisher page (Flow D). `?sample=mpu-essay-perpaduan` pre-fills
 * the textarea and the target register from the sample defaults.
 */
export default async function PolisherPage({
  searchParams,
}: {
  searchParams: Promise<{ sample?: string }>;
}) {
  const { sample: sampleId } = await searchParams;
  const sample = sampleId ? getSample(sampleId) : undefined;
  const isPolisherSample = sample?.feature === "polisher";

  return (
    <AppShell>
      <PolisherWorkbench
        initialText={isPolisherSample ? sample.text : ""}
        initialTarget={isPolisherSample ? (sample.defaults?.polisherTarget ?? "formal-malay") : "formal-malay"}
      />
    </AppShell>
  );
}
