// One-off: capture a real /api/polish output for the MPU sample into
// src/data/fallback/polisher.ts (step 2.2, polisher entry).
import { readFileSync, writeFileSync, statSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:3000/api/polish";
const envText = readFileSync("src/data/samples/mpu-essay-perpaduan.ts", "utf8");
const text = envText.match(/text: `([\s\S]*?)`,/)?.[1];
if (!text) throw new Error("could not extract sample text");

const res = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ text, target: "formal-malay", textType: "essay" }),
});
if (!res.ok) {
  console.error("polish failed:", res.status, await res.text());
  process.exit(1);
}
const content = (await res.text()).trim();
if (!content.includes("=====VOCABULARY=====")) {
  console.error("capture missing VOCABULARY separator — not saving");
  process.exit(1);
}

const esc = (s) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
const body = content.split("\n").map(esc).join("\n");

const out = `import type { FallbackEntry } from "./index";

/**
 * Cached ILMU answer for the MPU perpaduan essay sample (captured live
 * ${new Date().toISOString().slice(0, 10)}, model ilmu-v3.1 reasoning_effort low,
 * target bm-tinggi, textType essay).
 * Served by /api/polish when the live call errors or exceeds 20 s with
 * DEMO_FALLBACK=1 set.
 */
export const mpuEssayPerpaduanFallback: FallbackEntry = {
  sampleId: "mpu-essay-perpaduan",
  label: "MPU essay — Perpaduan dalam Masyarakat Majmuk",
  content: \`${body}\`,
};
`;

writeFileSync("src/data/fallback/polisher.ts", out);
console.log("wrote src/data/fallback/polisher.ts bytes:", statSync("src/data/fallback/polisher.ts").size);
