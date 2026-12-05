import type { Metadata } from "next";
import { DecoderWorkbench } from "@/components/features/decoder/decoder-workbench";

export const metadata: Metadata = { title: "Lecture Decoder — UniBridge AI" };

export default function DecoderPage() {
  return <DecoderWorkbench />;
}
