// One-off: capture a real /api/viva/score scorecard for the FYP smart-parking
// sample into src/data/fallback/viva.ts (step 2.2, viva entry).
import { readFileSync, writeFileSync, statSync } from "node:fs";

const port = process.argv[2] ?? "3000";
const url = `http://localhost:${port}/api/viva/score`;

// The demo transcript (must match the sample the dashboard drives the user through).
const envText = readFileSync("src/data/samples/fyp-abstract-smart-parking.ts", "utf8");
const context = envText.match(/text: `([\s\S]*?)`,/)?.[1];
if (!context) throw new Error("could not extract FYP sample text");

const body = {
  persona: "strict",
  language: "en",
  context,
  transcript: [
    {
      question: "What real problem does your system solve, and for whom?",
      answer:
        "Students at our campus waste up to 15 minutes per visit finding a free parking spot, especially during peak hours. The system gives them real-time occupancy so they drive straight to an open lot instead of circling.",
    },
    {
      question: "How does your system detect that a parking lot is occupied?",
      answer:
        "Each lot has a magnetic sensor paired with an ultrasonic sensor read by an ESP32. The ESP32 compares both readings to reject false positives, then publishes the occupancy state over MQTT to the backend.",
    },
    {
      question: "What happens when the network connection goes down?",
      answer:
        "The ESP32 buffers readings in local flash and keeps serving the last known state. When the network returns, it flushes the buffer, so the dashboard reconciles without losing data.",
    },
  ],
};

const res = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
if (!res.ok) {
  console.error("score failed:", res.status, await res.text());
  process.exit(1);
}
const score = await res.json();

const out = `import type { FallbackEntry } from "./index";

/**
 * Cached ILMU scorecard for the FYP smart-parking sample (captured live
 * ${new Date().toISOString().slice(0, 10)}, model ilmu-v3.1 reasoning_effort low,
 * strict persona, English, demo transcript). Raw JSON as returned by
 * /api/viva/score. Served when the live call errors or exceeds 20 s with
 * DEMO_FALLBACK=1 set.
 */
export const fypSmartParkingScoreFallback: FallbackEntry = {
  sampleId: "fyp-abstract-smart-parking",
  label: "FYP viva scorecard — IoT Smart Parking",
  content: ${JSON.stringify(JSON.stringify(score))},
};
`;

writeFileSync("src/data/fallback/viva.ts", out);
console.log("wrote src/data/fallback/viva.ts bytes:", statSync("src/data/fallback/viva.ts").size);
console.log("scores:", score.answers.map((a) => a.score).join("/"), "verdict:", score.verdict.slice(0, 60));
