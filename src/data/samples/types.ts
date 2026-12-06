/**
 * Demo sample materials (plan step 0.5).
 *
 * Every sample is plain, JSON-serialisable data so it can be imported by
 * server routes and client components alike, and later stored in Supabase
 * unchanged. Text is written by the team (no copyrighted lecture material).
 */

export type SampleFeature = "decoder" | "polisher" | "viva";

export type PolisherTarget = "formal-malay" | "academic-english";

export type VivaPersona = "friendly-tutor" | "strict-fyp-panel";

export type Sample = {
  /** Stable id. Also the key used by data/fallback (keep in sync). */
  id: string;
  /** Which feature this sample opens in Demo Mode. */
  feature: SampleFeature;
  /** Card title on the dashboard (design guide, page 5). */
  title: string;
  /** One-line card subtitle, e.g. "Lecture slides · 7 pages". */
  subtitle: string;
  /** Language of the source text: "ms" for BM/Manglish, "en" for English. */
  lang: "ms" | "en";
  /** Pre-selected options when the feature opens with this sample. */
  defaults?: {
    polisherTarget?: PolisherTarget;
    vivaPersona?: VivaPersona;
  };
  /**
   * Optional PDF version served from public/, for demoing the upload path
   * (/api/extract). Its text matches `text`.
   */
  pdfUrl?: string;
  /** The full sample text, sent to the feature's API as-is. */
  text: string;
};
