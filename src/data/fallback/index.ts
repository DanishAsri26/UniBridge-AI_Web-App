/**
 * Demo fallback registry (step 2.2).
 *
 * Each feature gets a folder under data/fallback/<feature>/ with cached ILMU
 * answers keyed by sample id. The route checks `isFallbackEnabled()` only when
 * the live ILMU call errors or exceeds FALLBACK_AFTER_MS, so normal requests
 * never pay the lookup cost and answers stay "real" during the demo.
 *
 * Adding a new feature fallback later (polisher, viva):
 *   1. data/fallback/polisher/mpu-sample.ts  → export a FallbackEntry
 *   2. add it to FEATURE_FALLBACKS below
 *   3. in the feature's route, call getFallback(feature, sampleId) on
 *      error/timeout, same pattern as app/api/decode.
 */

export const FALLBACK_AFTER_MS = 20_000;

export type FallbackEntry = {
  /** Sample id this cached answer belongs to (matches data/samples index). */
  sampleId: string;
  /** Human label, used for logging which fallback fired. */
  label: string;
  /** The raw cached text, in the feature's full output format. */
  content: string;
};

import { csLectureGraphsFallback } from "./decoder";
import { mpuEssayPerpaduanFallback } from "./polisher";
import { fypSmartParkingScoreFallback } from "./viva";

const decoderFallbacks: Record<string, FallbackEntry> = {
  [csLectureGraphsFallback.sampleId]: csLectureGraphsFallback,
};

const polisherFallbacks: Record<string, FallbackEntry> = {
  [mpuEssayPerpaduanFallback.sampleId]: mpuEssayPerpaduanFallback,
};

const vivaFallbacks: Record<string, FallbackEntry> = {
  [fypSmartParkingScoreFallback.sampleId]: fypSmartParkingScoreFallback,
};

/** feature → (sampleId → entry). */
const FEATURE_FALLBACKS: Record<string, Record<string, FallbackEntry>> = {
  decoder: decoderFallbacks,
  polisher: polisherFallbacks,
  viva: vivaFallbacks,
};

export function getFallback(feature: string, sampleId: string): FallbackEntry | undefined {
  return FEATURE_FALLBACKS[feature]?.[sampleId];
}

/**
 * Fallback is opt-in for demo runs: set DEMO_FALLBACK=1 (or any truthy value).
 * Off by default so real users never silently get cached answers.
 */
export function isFallbackEnabled(): boolean {
  const v = process.env.DEMO_FALLBACK;
  return v !== undefined && v !== "" && v !== "0";
}
