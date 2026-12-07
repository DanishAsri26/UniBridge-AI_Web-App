# UniBridge AI — Implementation Plan

Bilingual academic co-pilot for Malaysian university students, built on the ILMU API.
48-hour ILMU hackathon (Build Week 1–8 Dec 2026). **Submission deadline: 8 Dec, 12:00pm.**
The judge demo path (Flow A: Demo Mode → Decoder → Polisher → Viva) is the top priority.

- Stack: Next.js 15 (App Router) + TypeScript + Tailwind v4 + shadcn/ui + Supabase + ILMU API. See `AGENTS.md`.
- Work ONE step at a time, on a feature branch (`feat/<name>-<step>-<desc>`), never on main.
- **Cut line:** if Phase 1 isn't done by H24, drop step 1.7 (sign-in), ship Demo Mode + paste-text only.

## Phase 0 — Setup (H0–H4)

### Step 0.1: Scaffold project — Den
- Next.js 15 + TypeScript + Tailwind v4 + shadcn/ui with pnpm.
- Done when: `pnpm dev` shows the default page.
- Status: ✅ Complete (Next.js 15.5 + React 19 + Tailwind v4, shadcn/ui radix base, verified locally).

### Step 0.2: Add AGENTS.md, .env.example and docs/ — Den
- Done when: repo root has AGENTS.md, .env.example, docs/ with the planning docs.
- Status: ✅ Complete (docs authored from the planning PDFs).

### Step 0.3: ILMU client, contract and latency test — Den
- Build `lib/ilmu.ts` with the `openai` SDK (base URL https://api.ilmu.ai/v1, streaming),
  publish the contract (`streamChat`, `chatJSON`), and time `ilmu-mini-v3.3` against
  `ilmu-v3.1` at reasoning_effort: low on 3 prompts.
- Done when: a streamed reply shows in the browser and latencies are in the progress log.

### Step 0.4: Deploy skeleton — Den
- Connect the repo to Vercel, add env variables.
- Done when: the live URL streams an ILMU reply.

### Step 0.5: Prepare demo samples — Emy
- CS lecture slides PDF, MPU essay draft and FYP abstract in `data/samples/`.
- Done when: all 3 load from a JSON index.

### Step 0.6: Supabase setup — Abel
- Create project and tables (profiles, documents, outputs, viva_sessions, viva_turns), RLS on.
- Done when: tables exist and the anon key works locally.

### Step 0.7: Own ILMU key — Team
- Everyone creates their own API key and tests their feature's prompts in the ILMU Console.
- Done when: each person has a working key in `.env.local`.

## Phase 1 — Core MVP (H4–H28)

### Step 1.1: Landing, Demo Mode and dashboard (US-1) — Emy
- Landing page with Try Demo Mode, dashboard with 3 sample cards, shared navigation.
- Done when: one click goes from landing to dashboard with no login.

### Step 1.2: PDF upload and extraction — Den
- `/api/extract` with unpdf, 10 MB limit, first 10 pages only, warning when text is cut.
- Done when: the sample PDF returns clean text in under 3 s.

### Step 1.3: Rojak Lecture Decoder (US-3) — Den
- Decoder prompt, streaming `/api/decode`, two-panel UI (Penjelasan Rojak + Exam Summary).
- Done when: the CS sample fully decodes in under 15 s.

### Step 1.4: Academic Register Polisher (US-4) — Emy
- Polisher prompt (Formal Malay / Academic English), `/api/polish`, side-by-side view + vocabulary panel.
- Done when: the MPU sample polishes into natural Formal Malay with ≥5 vocabulary changes.

### Step 1.5: Viva Simulator chat (US-5) — Abel
- Persona and language picker, 3-turn loop with streaming `/api/viva/turn`.
- Done when: both personas complete 3 questions on the FYP sample.

### Step 1.6: Viva scorecard — Abel
- `/api/viva/score` returns JSON (score per answer, overall, 3 tips) validated with Zod; scorecard UI.
- Done when: a full round incl. scorecard takes under 2 min of AI time.

### Step 1.7: University sign-in (US-2) — Abel
- Supabase magic link, any valid email address (optional ALLOWED_EMAIL_DOMAINS allowlist), save documents and results.
- Done when: a user signs in with any valid email and sees saved results after refresh.

### Step 1.8: Integration — Den
- Merge all three features, connect dashboard cards, fix conflicts.
- Done when: Flow A works end to end on the live URL by H28.

## Phase 2 — Polish and safety nets (H28–H38)

- 2.1 Loading/error/empty states (each owner, own feature).
- 2.2 Demo fallback: cached answers in `data/fallback/` (Den). Done when: demo works with the ILMU key removed.
- 2.3 Prompt quality pass: 5 real Manglish inputs each; DBP glossary in polisher prompt.
- 2.4 Responsive UI pass (Emy): works at 375 px and 1920 px.
- 2.5 Revision sheet export (US-6, nice-to-have) — Emy.
- 2.6 Voice input (US-7, nice-to-have) — Abel: MediaRecorder → `/api/transcribe` → ilmu-asr-v4.2.

## Phase 3 — Demo ready (H38–H48)

- 3.1 Full rehearsal: Flow A on the live URL 3 times, each under 5 min, no errors.
- 3.2 Bug fixing (each owner).
- 3.3 Pitch materials: slides (Emy), README + architecture (Den).
- 3.4 Feature freeze at H44 + final deploy + backup screen video (Den).
