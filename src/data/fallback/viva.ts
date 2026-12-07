import type { FallbackEntry } from "./index";

/**
 * Cached ILMU scorecard for the FYP smart-parking sample (captured live
 * 2026-12-07, model ilmu-v3.1 reasoning_effort low,
 * strict persona, English, demo transcript). Raw JSON as returned by
 * /api/viva/score. Served when the live call errors or exceeds 20 s with
 * DEMO_FALLBACK=1 set.
 */
export const fypSmartParkingScoreFallback: FallbackEntry = {
  sampleId: "fyp-abstract-smart-parking",
  label: "FYP viva scorecard — IoT Smart Parking",
  content: "{\"answers\":[{\"label\":\"Real problem for students\",\"score\":8,\"comment\":\"Answer identifies the problem and target users, but contradicts the abstract's 12-minute average with a 15-minute figure.\"},{\"label\":\"System occupancy detection\",\"score\":2,\"comment\":\"The answer is factually incorrect as it describes magnetic sensors, contradicting the project material which uses only ultrasonic sensors.\"},{\"label\":\"Network failure handling\",\"score\":3,\"comment\":\"The student invented a detailed behaviour that was not described or tested in their project material.\"}],\"verdict\":\"The student is not ready for the viva as their answers contain major factual inaccuracies concerning their own project design and testing.\",\"tips\":[\"You must stick exactly to the methodology described in your abstract; do not invent extra components like magnetic sensors.\",\"If you mention specific data metrics, ensure they are consistent with the figures presented in your abstract.\",\"You must not describe unimplemented features; stating that data is buffered contradicts your own material, which does not mention this.\"]}",
};
