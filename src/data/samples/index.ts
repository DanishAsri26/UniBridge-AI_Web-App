/**
 * Demo sample index (plan step 0.5). Demo Mode rule in AGENTS.md: these 3
 * samples must always load, with no login and no database.
 *
 * Usage:
 *   import { SAMPLES, getSample } from "@/data/samples";
 *   SAMPLES                          // dashboard cards, in Flow A order
 *   getSample("mpu-essay-perpaduan") // pre-fill a feature page
 *
 * Sample ids match the keys in data/fallback (cached ILMU answers).
 */
import { csLectureGraphs } from "./cs-lecture-graphs";
import { fypAbstractSmartParking } from "./fyp-abstract-smart-parking";
import { mpuEssayPerpaduan } from "./mpu-essay-perpaduan";
import type { Sample, SampleFeature } from "./types";

export type { PolisherTarget, Sample, SampleFeature, VivaPersona } from "./types";

/** All demo samples, in judge demo order (Flow A: decoder → polisher → viva). */
export const SAMPLES: readonly Sample[] = [csLectureGraphs, mpuEssayPerpaduan, fypAbstractSmartParking];

export function getSample(id: string): Sample | undefined {
  return SAMPLES.find((s) => s.id === id);
}

/** The demo sample for a feature (one per feature in v1). */
export function getSampleForFeature(feature: SampleFeature): Sample | undefined {
  return SAMPLES.find((s) => s.feature === feature);
}
