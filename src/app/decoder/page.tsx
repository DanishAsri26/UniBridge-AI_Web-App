import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { DecoderWorkbench } from "@/components/features/decoder/decoder-workbench";
import { getSample } from "@/data/samples";

export const metadata: Metadata = { title: "Lecture Decoder — UniBridge AI" };

/**
 * Rojak Lecture Decoder page (Flow B). `?sample=cs-lecture-graphs` pre-fills
 * the textarea from the sample.
 */
export default async function DecoderPage({
  searchParams,
}: {
  searchParams: Promise<{ sample?: string }>;
}) {
  const { sample: sampleId } = await searchParams;
  const sample = sampleId ? getSample(sampleId) : undefined;
  const isDecoderSample = sample?.feature === "decoder";

  return (
    <AppShell>
      <DecoderWorkbench initialText={isDecoderSample ? sample.text : ""} />
    </AppShell>
  );
}
