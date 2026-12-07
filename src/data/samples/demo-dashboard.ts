/**
 * Demo Mode placeholder data for the dashboard right panel.
 * Not real user data — it exists so the panel shows something meaningful in
 * Demo Mode (no login, no database). Replace with Supabase queries in step 1.7.
 */

export type VivaScore = {
  /** Round label, "R1"–"R10". */
  round: string;
  /** Clarity score, 0–10. */
  score: number;
};

export type RecentItem = {
  /** Short title of the recent piece of work. */
  title: string;
  /** One-line status, e.g. "Decoded · 10 min ago". */
  detail: string;
  /** Which feature produced it — picks the badge colour and icon. */
  feature: "decoder" | "polisher" | "viva";
  /** Sample id pre-filled on the feature page via ?sample=. */
  sampleId: string;
};

export const VIVA_CLARITY_SCORES: readonly VivaScore[] = [
  { round: "R1", score: 5 },
  { round: "R2", score: 5.5 },
  { round: "R3", score: 6 },
  { round: "R4", score: 5.5 },
  { round: "R5", score: 6.5 },
  { round: "R6", score: 7 },
  { round: "R7", score: 7 },
  { round: "R8", score: 7.5 },
  { round: "R9", score: 8 },
  { round: "R10", score: 8.5 },
];

export const VIVA_LATEST_SCORE = "8.5 / 10";

export const RECENT_ITEMS: readonly RecentItem[] = [
  {
    title: "Graph Traversal",
    detail: "Decoded · 10 min ago",
    feature: "decoder",
    sampleId: "cs-lecture-graphs",
  },
  {
    title: "Essay intro",
    detail: "Formal Malay · 1 h ago",
    feature: "polisher",
    sampleId: "mpu-essay-perpaduan",
  },
  {
    title: "Viva round 5",
    detail: "8.5 / 10 · 2 h ago",
    feature: "viva",
    sampleId: "fyp-abstract-smart-parking",
  },
];
