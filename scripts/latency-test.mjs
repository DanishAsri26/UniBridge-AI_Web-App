/**
 * Step 0.3 latency test: times ilmu-mini-v3.3 vs ilmu-v3.1 (reasoning_effort low)
 * on 3 prompts. Run: node scripts/latency-test.mjs (requires .env.local).
 */
import { readFileSync } from "node:fs";

// Minimal .env.local loader (no dotenv dependency needed for this one-off test)
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  // .env.local wins over the shell: this machine exports an unrelated
  // ILMU_BASE_URL (ILMUcode desktop app) that points to a non-resolvable host.
  if (m) process.env[m[1]] = m[2].trim();
}

const { default: OpenAI } = await import("openai");

const client = new OpenAI({
  apiKey: process.env.ILMU_API_KEY,
  baseURL: process.env.ILMU_BASE_URL || "https://api.ilmu.ai/v1",
});

const PROMPTS = [
  "Explain recursion to a first-year student in 3 sentences.",
  "Summarise the difference between HTTP and HTTPS in a short paragraph.",
  "Give 3 exam-style bullet points about Big-O notation.",
];

const MODELS = [
  { name: "ilmu-mini-v3.3", model: process.env.ILMU_MODEL_FAST, opts: {} },
  { name: "ilmu-v3.1 (reasoning_effort: low)", model: process.env.ILMU_MODEL_MAIN, opts: { reasoning_effort: "low" } },
];

const results = [];
for (const { name, model, opts } of MODELS) {
  for (let i = 0; i < PROMPTS.length; i++) {
    const started = Date.now();
    let firstTokenMs = null;
    let chars = 0;
    const stream = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: "You are a helpful assistant. Answer concisely." },
        { role: "user", content: PROMPTS[i] },
      ],
      stream: true,
      ...opts,
    });
    for await (const chunk of stream) {
      const d = chunk.choices[0]?.delta?.content;
      if (d) {
        if (firstTokenMs === null) firstTokenMs = Date.now() - started;
        chars += d.length;
      }
    }
    const totalMs = Date.now() - started;
    results.push({ model: name, prompt: i + 1, ttft: firstTokenMs, total: totalMs, chars });
    console.log(`${name} | prompt ${i + 1} | TTFT ${firstTokenMs} ms | total ${totalMs} ms | ${chars} chars`);
  }
}
console.log("\nJSON:", JSON.stringify(results));
