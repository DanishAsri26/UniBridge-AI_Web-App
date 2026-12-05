# UniBridge AI — Progress Log

Add a row at the top after every coding session.

## Current status
- Current step: **0.3 — ILMU client, contract and latency test** (not started)
- What works: project scaffold (0.1 ✅), repo docs (0.2 ✅)
- What's broken: nothing yet
- Next up: 0.3 → 0.4

## Session log

| Date | Step(s) | What got done | Problems / bugs | Next |
|------|---------|---------------|-----------------|------|
| 2026-12-05 | Den – 0.2 | AGENTS.md, .env.example, docs/ written from the planning PDFs (replaced generic auto-generated versions) | First scaffold attempt authored generic placeholder docs; replaced | 0.3 |
| 2026-12-05 | Den – 0.1 | Next.js 15.5 + React 19 + TypeScript + Tailwind v4 + shadcn/ui scaffolded, dev server verified | pnpm needs `corepack pnpm` or `~/.corepack-shim` PATH shim (no admin rights); scaffold via scaffold-tmp dir due to uppercase folder name | 0.2 |
| 2026-12-05 | Planning | All 9 planning PDFs written and read; plan finalised | – | 0.1 |

## ILMU latency test (fill in at step 0.3)

| Model | Settings | Time to first token (s) | Full response (s) | Notes |
|-------|----------|------------------------|-------------------|-------|
| ilmu-mini-v3.3 | default | – | – | |
| ilmu-v3.1 | reasoning_effort: low | – | – | |

## Decisions log (newest first)

| Date | Decision | Reason |
|------|----------|--------|
| 2026-12-05 | ILMUcode is the only AI coding tool; team rules in AGENTS.md | Hackathon rule |
| 2026-12-05 | GitHub flow: feature branches, 1-approval PRs, squash merge, protected main | 3 people in parallel; main always deployable |
| 2026-12-05 | ilmu-v3.1 (low effort) for decoder/polisher/scorecard; ilmu-mini-v3.3 for viva turns | ILMU recommends v3.1 for BM; mini is fast/cheap |
| 2026-12-05 | Extract PDF text with unpdf, never send raw PDFs | ILMU merges PDF pages into one blurry image |
| 2026-12-05 | ILMU called only through lib/ilmu.ts, server side only | Key stays secret; one place to change models |
| 2026-12-05 | Demo Mode without login/database, cached fallback answers | Judges test instantly even if ILMU is slow |
| 2026-12-05 | PDF cap: 10 pages / ~12,000 chars | Keeps decoding under 15 s |

## Known bugs

| Bug | Where | Owner | Status |
|-----|-------|-------|--------|
| – | – | – | – |
