"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Step 0.3 smoke test: proves streamed ILMU replies reach the browser.
 * Temporary page; replaced by the real feature pages in later steps.
 */
export default function IlmuTestPage() {
  const [prompt, setPrompt] = useState("Explain recursion to a first-year student in 3 sentences.");
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [abortRef, setAbortRef] = useState<AbortController | null>(null);

  async function run() {
    setStatus("loading");
    setReply("");
    setError("");
    setElapsed(null);
    const controller = new AbortController();
    setAbortRef(controller);
    const started = performance.now();
    try {
      const res = await fetch("/api/ilmu-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        throw new Error(`API returned ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setReply(acc);
      }
      if (acc.includes("[ILMU_ERROR]")) {
        throw new Error(acc.split("[ILMU_ERROR]")[1]?.trim() ?? "ILMU error");
      }
      setElapsed(Math.round(performance.now() - started));
      setStatus("done");
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        setStatus("idle");
        return;
      }
      setError(e instanceof Error ? e.message : "Something went wrong");
      setStatus("error");
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-8 space-y-4">
      <h1 className="text-2xl font-semibold">ILMU streaming test (step 0.3)</h1>
      <textarea
        className="w-full rounded-md border p-2 text-sm"
        rows={3}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <div className="flex gap-2">
        <Button onClick={run} disabled={status === "loading"}>
          {status === "loading" ? "Streaming…" : "Send"}
        </Button>
        {status === "loading" && (
          <Button variant="outline" onClick={() => abortRef?.abort()}>
            Stop
          </Button>
        )}
      </div>
      {status === "error" && (
        <p className="text-sm text-red-600">
          {error} <button className="underline" onClick={run}>Retry</button>
        </p>
      )}
      {elapsed !== null && (
        <p className="text-sm text-muted-foreground">Full response in {elapsed} ms</p>
      )}
      <pre className="min-h-24 whitespace-pre-wrap rounded-md border bg-muted p-4 text-sm">
        {reply || "Reply will stream here…"}
      </pre>
    </main>
  );
}
