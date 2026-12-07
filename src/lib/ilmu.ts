import OpenAI from "openai";

/**
 * Server-only ILMU API client.
 *
 * The API key is read from the environment at call time (not module load) so a
 * missing key fails loudly per request instead of crashing the build.
 */

let _client: OpenAI | null = null;

export function getIlmuClient(): OpenAI {
  if (_client) return _client;
  const apiKey = process.env.ILMU_API_KEY;
  if (!apiKey) throw new Error("ILMU_API_KEY is not set in the environment");
  _client = new OpenAI({
    apiKey,
    baseURL: process.env.ILMU_BASE_URL ?? "https://api.ilmu.ai/v1",
  });
  return _client;
}

export function modelMain(): string {
  const m = process.env.ILMU_MODEL_MAIN;
  if (!m) throw new Error("ILMU_MODEL_MAIN is not set in the environment");
  return m;
}

export function modelFast(): string {
  const m = process.env.ILMU_MODEL_FAST;
  if (!m) throw new Error("ILMU_MODEL_FAST is not set in the environment");
  return m;
}

export type ChatMessage = OpenAI.ChatCompletionMessageParam;

/**
 * Stream a chat completion. Yields text deltas as they arrive.
 * Use for anything the user waits on (decode, polish, viva turns).
 */
export async function* streamChat(opts: {
  model: string;
  messages: ChatMessage[];
  /** Only used with ilmu-v3.1; ignored by fast models. */
  reasoningEffort?: "low" | "medium" | "high";
  temperature?: number;
  signal?: AbortSignal;
}): AsyncGenerator<string> {
  const client = getIlmuClient();
  const body: OpenAI.ChatCompletionCreateParamsStreaming = {
    model: opts.model,
    messages: opts.messages,
    stream: true,
    ...(opts.temperature !== undefined ? { temperature: opts.temperature } : {}),
  };
  if (opts.reasoningEffort) {
    body.reasoning_effort = opts.reasoningEffort;
  }
  const stream = await client.chat.completions.create(body, {
    signal: opts.signal,
  });
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}

/**
 * Non-streaming chat completion that must return JSON.
 * Strips ```json fences, retries once on invalid JSON.
 */
export async function chatJSON<T>(opts: {
  model: string;
  messages: ChatMessage[];
  parse: (raw: string) => T;
  reasoningEffort?: "low" | "medium" | "high";
  signal?: AbortSignal;
}): Promise<T> {
  const client = getIlmuClient();
  const body: OpenAI.ChatCompletionCreateParamsNonStreaming = {
    model: opts.model,
    messages: opts.messages,
    ...(opts.reasoningEffort
      ? { reasoning_effort: opts.reasoningEffort }
      : {}),
  };

  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await client.chat.completions.create(body, {
      signal: opts.signal,
    });
    const raw = res.choices[0]?.message?.content ?? "";
    try {
      return opts.parse(extractFirstJson(raw));
    } catch {
      if (attempt === 1) throw new Error("ILMU returned invalid JSON twice");
    }
  }
  throw new Error("unreachable");
}

export function stripJsonFence(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return fenced ? fenced[1] : trimmed;
}

/**
 * Extract the first complete JSON object/array from model text.
 * The model sometimes appends prose or echoes the transcript AFTER the JSON
 * (seen live on /api/viva/score), which breaks plain JSON.parse; scanning for
 * the balanced closing bracket recovers the object in that case.
 */
export function extractFirstJson(text: string): string {
  const stripped = stripJsonFence(text);
  const start = stripped.search(/[{[]/);
  if (start === -1) return stripped;
  const open = stripped[start];
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < stripped.length; i++) {
    const ch = stripped[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return stripped.slice(start, i + 1);
    }
  }
  // No balanced close: the model likely TRUNCATED mid-JSON (max_tokens hit or
  // stream cut). Recover by closing whatever is still open — strings, arrays,
  // objects — so partial-but-valid data survives instead of a hard failure.
  let cleaned = stripped;
  if (inString) cleaned += '"';
  cleaned = cleaned.replace(/[,:\s]+$/, "");
  const opens: string[] = [];
  inString = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '"' && cleaned[i - 1] !== "\\") inString = !inString;
    if (!inString) {
      if (ch === "{" || ch === "[") opens.push(ch);
      else if (ch === "}" && opens.at(-1) === "{") opens.pop();
      else if (ch === "]" && opens.at(-1) === "[") opens.pop();
    }
  }
  if (inString) cleaned += '"';
  while (opens.length > 0) cleaned += opens.pop() === "{" ? "}" : "]";
  return cleaned;
}
