// One-off: convert cs-decode-capture.txt into src/data/fallback/decoder.ts
import { readFileSync, writeFileSync, statSync } from "node:fs";

const cap = readFileSync("cs-decode-capture.txt", "utf8").trimStart();
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
const body = cap.split("\n").map(esc).join("\n");

const out = `import type { FallbackEntry } from "../index";

/**
 * Cached ILMU answer for the CS2040 graph-traversal sample (captured live
 * 2026-12-05, model ilmu-v3.1 reasoning_effort low).
 * Served by /api/decode when the live call errors or exceeds 20 s with
 * DEMO_FALLBACK=1 set.
 */
export const csLectureGraphsFallback: FallbackEntry = {
  sampleId: "cs-lecture-graphs",
  label: "CS2040 Week 8 graph traversal",
  content: \`${body}\`,
};
`;

writeFileSync("src/data/fallback/decoder.ts", out);
console.log("wrote src/data/fallback/decoder.ts bytes:", statSync("src/data/fallback/decoder.ts").size);
