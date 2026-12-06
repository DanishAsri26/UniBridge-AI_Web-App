import { BookOpen, ClipboardList, MessageCircle, PenLine } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * The one source of truth for feature names, links, icons and colour tokens
 * (docs/design-guide.md section 2). Import this everywhere so a feature's
 * name never differs between the rail, the cards and the chips.
 */
export type FeatureConfig = {
  /** Feature id, matches SampleFeature in data/samples. */
  id: "decoder" | "polisher" | "viva" | "revision";
  /** Same name everywhere (design guide section 7: wording). */
  name: string;
  href: string;
  icon: LucideIcon;
  /** Pastel background token class, e.g. "bg-decoder". */
  pastelClass: string;
  /** Strong shade token class, e.g. "text-decoder-strong". */
  strongClass: string;
};

export const FEATURES: readonly FeatureConfig[] = [
  {
    id: "decoder",
    name: "Lecture Decoder",
    href: "/decoder",
    icon: BookOpen,
    pastelClass: "bg-decoder",
    strongClass: "text-decoder-strong",
  },
  {
    id: "polisher",
    name: "Register Polisher",
    href: "/polisher",
    icon: PenLine,
    pastelClass: "bg-polisher",
    strongClass: "text-polisher-strong",
  },
  {
    id: "viva",
    name: "Viva Simulator",
    href: "/viva",
    icon: MessageCircle,
    pastelClass: "bg-viva",
    strongClass: "text-viva-strong",
  },
  {
    id: "revision",
    name: "Revision sheet",
    href: "/revision",
    icon: ClipboardList,
    pastelClass: "bg-revision",
    strongClass: "text-revision-strong",
  },
];

export function getFeature(id: FeatureConfig["id"]): FeatureConfig {
  const feature = FEATURES.find((f) => f.id === id);
  if (!feature) {
    throw new Error(`Unknown feature: ${id}`);
  }
  return feature;
}
