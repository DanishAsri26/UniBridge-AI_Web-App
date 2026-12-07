# UniBridge AI — Progress Log

Add a row at the top after every coding session.

## Current status
- Current step: **Phase 1 core features** (in progress)
- What works: 0.1–0.5 ✅ (scaffold, docs, ILMU client, deploy, samples), 0.6 Supabase ✅ (verified 2026-12-06: connection, 5 tables, RLS, magic link), 1.1 landing/Demo Mode/dashboard ✅, 1.2 extract ✅, 1.3 decoder ✅, 2.2 decoder fallback ✅, design guide ✅ (`docs/design-guide.md`), 1.4 polisher ✅
- What's broken: nothing in the app; ILMU 403s were Emy's key (per-key billing — Den's key probes OK, console quota fine, see 2026-12-06 key-check row)
- Next up: 1.5 viva chat (Abel — Supabase ready); team decision: one demo key for rehearsal (3.1)

## Session log

| Date | Step(s) | What got done | Problems / bugs | Next |
|------|---------|---------------|-----------------|------|
| 2026-12-06 | Den – 2.2 (polisher) | `data/fallback/polisher.ts`: cached polish of the MPU sample captured live (ilmu-v3.1, formal-malay (bm-tinggi at capture time), essay — 6.8 s, 15 vocab changes with reasons), registered as feature `polisher` / sampleId `mpu-essay-perpaduan`; Emy's `/api/polish` fallback hook now actually serves. Verified: key removed + `DEMO_FALLBACK=1` → cached answer streams in 1.5 s with `x-demo-fallback: 1`, all 15 vocab lines intact; `DEMO_FALLBACK` restored to 0; build passes. `scripts/capture-polisher-fallback.mjs` kept for re-capture. | Port-3000 squatting again during the no-key test (curl hit the wrong port and hung 60 s) — always read the port from the dev log first | 1.5 / 3.1 |
| 2026-12-06 | Emy – 1.4 | Register Polisher (US-4, Flow D): `lib/prompts/polisher.ts` (fixed system prompt with DBP glossary pinned, Formal Malay + Academic English + 4 text types, plain-text output with `=====VOCABULARY=====` separator and `casual \|\|\| formal \|\|\| reason` lines, Zod input schema, target/textType travel in the user message so the system prompt stays cacheable); streaming `/api/polish` (ilmu-v3.1, reasoning low, MPU-sample fallback lookup via `getFallback("polisher", "mpu-essay-perpaduan")`, 400 on bad input, 502 plain message, `x-demo-fallback: 1`); `components/features/polisher/`: `use-polisher-stream` (Stop/Retry keeps input, ignores half-finished vocab lines, reads `x-demo-fallback`), `RegisterToggle` (radio group, keyboard works), `VocabList` (old word rose + strike-through, new word mint + 600, reason visible), `PolishDiff` (side-by-side panels, Polished on mint, formal words underlined, `aria-live` polite, `lang="ms"`, stack + tabs under 768px), `polisher-workbench` (PenLine header + Sample badge, text type select, textarea with 12,000-char count, Polish/Use MPU sample/Stop, StateBlock empty/loading-skeleton/error-with-Retry, "Saved example" badge on fallback); `/polisher` page in AppShell, `?sample=mpu-essay-perpaduan` pre-fills text + Formal Malay from sample defaults. Verified: lint + build pass, no raw hex, 375px and 1920px layouts OK, empty textarea disables Polish, all 400 paths return plain messages, dashboard card → pre-filled page → Polish → natural Formal Malay with **12 vocab changes** (all with reasons). Timings were measured with a temporary stand-in cached entry (see problems): first words **~0.5 s**, full result **~0.4–0.7 s** — expect live ILMU timings like the decoder (~8–9 s). | ILMU key is out of credit: every model (ilmu-v3.1 and ilmu-mini-v3.3) returns 403 "billed from your credit balance" — live polish could not be tested, so verification used a temporary local fallback copy (removed after testing; route now returns the plain 502 until Den's entry exists). **Den:** add the cached polisher fallback at `data/fallback/` (key `mpu-essay-perpaduan`) using the captured output — the route already calls `getFallback("polisher", "mpu-essay-perpaduan")` on ILMU error/timeout, and a good Formal Malay output with 12 changes is in this session's log; once the key is topped up, re-run the live polish and capture the real output. | 2.4 / 2.5 |
| 2026-12-06 | Den – key check | Clarification on the "credit exhausted" note from Emy's 1.4 session: Den's key probes **both models OK** on a live call (`ilmu-v3.1` and `ilmu-mini-v3.3` both replied), and console.ilmu.ai shows plenty of remaining quota — so the account/project is NOT out of credit. The 403s Emy saw are specific to **her own key**: ILMU credit is per-key, and keys don't share one pool. Action for Emy: check her key's balance at console.ilmu.ai or use the team key (the one configured on Vercel). No code changes needed. Team decision needed: which single key the demo/rehearsal runs on, so a key can't die mid-flow-A (step 3.1). | – | 1.4 merge / 1.5 |
| 2026-12-06 | Emy – 1.1 | Landing + Demo Mode + dashboard (US-1): `globals.css` design tokens (`@theme` colour/radius/type-scale, shadcn `:root` remapped, circular `--font-sans` fixed to `--font-dm-sans`) + DM Sans in `layout.tsx`; `components/layout/`: `features.ts` single config (names/icons/colours), `AppShell` (rail/main/right panel, right panel stacks below main under 1280px, bottom tab bar under 768px), `AppRail`, `DemoModePill`, `FeatureCard` (icon+name badge, Coming soon variant), `StateBlock` (loading/error/empty, reduced-motion safe); landing `/` (hero + 3 tiles + Try Demo Mode → /dashboard, server component); `/dashboard` (pill, hero, filter chips All/Decoder/Polisher/Viva, 2×2 sample cards from SAMPLES with `?sample=` links, Revision sheet Coming soon, right panel viva chart + recent from `data/samples/demo-dashboard.ts`, `loading.tsx`). Verified: lint + build pass, no raw hex in pages/components, dashboard opens in ~1 s no login (ILMU_BASE_URL unset), chips filter correctly, 375/1024/1920px layouts checked, decoder card → /decoder with CS sample pre-filled. | `pnpm dev` prints stale-port warnings occasionally — use the port in the log (port 3000 was fine this time); browser screenshot at 1024px initially showed right panel beside main (first used `lg:` = 1024px) — fixed to `xl:` so it stacks at 768–1279px per design guide | 1.4 |
| 2026-12-06 | Verify 0.6 (Supabase) | Verified with the anon key only, no service key: (1) REST connection works — `GET /rest/v1/profiles` returns 200 `[]`; (2) all 5 tables exist — `profiles`, `documents`, `outputs`, `viva_sessions`, `viva_turns` each return 200 to anon queries; (3) RLS is ON — anon `INSERT` into `profiles` rejected with Postgres `42501 "violates row-level security policy"`; (4) magic link (OTP) is ON — `POST /auth/v1/otp` returns 200 for a real-format email (with `create_user:false` it correctly 422s `otp_disabled` since that email isn't signed up yet). Safe to build 1.5 viva on this. | Test emails at `.invalid` domains get 400 `email_address_invalid` from Supabase's email validator — use a plausible domain (e.g. gmail.com) when probing auth; `@.edu.my` restriction is an app-level check (step 1.7), not Supabase config | 1.5 |
| 2026-12-06 | Emy – design guide | `docs/design-guide.md` converted from the UI & Design Guidelines PDF: decisions, colour and contrast tables, type/spacing/radius scales, dashboard layout, components, feature screens, states, accessibility, responsive rules, wording, and the `@theme` + shadcn `:root` tokens for `globals.css`, plus the DM Sans setup for `layout.tsx`. | PDF mock uses a Hash Tables sample; shipped CS sample is CS2040 graphs (noted in the guide). Current `globals.css` has a circular `--font-sans` in `@theme inline`; guide says to point it at `--font-dm-sans` in step 1.1 | 1.1 |
| 2026-12-06 | Emy – 0.5 | `src/data/samples/`: 3 team-written demo samples + typed index (`SAMPLES`, `getSample`, `getSampleForFeature`). CS2040 Week 8 graph traversal slides (decoder, id `cs-lecture-graphs`, same id and topics as Den's cached fallback; also a 7-page PDF at `public/samples/cs2040-week8-graph-traversal.pdf` for the upload path), MPU essay draft *Perpaduan dalam Masyarakat Majmuk* in casual BM/Manglish (polisher, default Formal Malay, 10+ words to fix), FYP abstract *IoT Smart Parking for Campus* (viva, default Strict FYP Panel, with deliberate gaps for the panel to probe). Type-checked; all 3 load from the index; CS text still matches the `/api/decode` fallback regex. | Design guide mock shows a Hash Tables lecture, but the decoder fallback is keyed to CS2040 graphs, so the sample follows the code. Den: `DecoderWorkbench` can swap its inline `SAMPLE_LECTURE` for `getSample("cs-lecture-graphs")` | 1.1 |
| 2026-12-05 | Den – 2.2 | `data/fallback/` structure: `index.ts` registry (feature → sampleId → FallbackEntry, `FALLBACK_AFTER_MS=20s`, `DEMO_FALLBACK` env gate) + `decoder.ts` with a real captured CS2040 answer; `/api/decode` now races the live call against 20 s and serves the cached stream (with `x-demo-fallback: 1` header + server log line) on error or timeout. Verified: ILMU key blank + `DEMO_FALLBACK=1` → CS sample decodes fully in browser in ~1.5 s from cache; non-sample text with dead key → clean 502 (no silent caching). Structure ready for polisher/viva entries. | Stale dev servers keep squatting port 3000 (had to kill PIDs twice) — check the "Port in use" warning and use the port Next.js actually prints | 2.3 / demo polish |
| 2026-12-05 | Den – 1.3 | Decoder prompt `lib/prompts/decoder.ts` (one call → both parts, `=====EXAM_SUMMARY=====` separator); streaming `/api/decode` (ilmu-v3.1, reasoning low, [ILMU_ERROR] sentinel); `use-decoder-stream` hook + `DecoderPanel` + `DecoderWorkbench` at `/decoder` with PDF upload, CS sample button, Stop/Retry, elapsed timer. Browser-verified: both panels fill progressively (LRT analogy visible at t+4s), done at **8.6 s**; Exam Summary has proper exam-style bullets. Build passes. | Stale dev server (PID 4392) was squatting on port 3000 → curl hung 5 min against a dead server; killed it, retested on 3001. Reminder: always `env -u ILMU_BASE_URL pnpm dev` and check the port in the log | 1.4 / 1.5 |
| 2026-12-05 | Den – 1.2 | unpdf + zod installed; `src/lib/pdf.ts` (`extractPdfText`: 10 pages cap, truncation warning, text cleanup, scan-PDF detection) + `POST /api/extract` (multipart, 413/415/400/422 error paths); tested with generated 13-page PDF: clean text, `truncated:true` + warning, warm requests 40–74 ms (well under 3 s); build passes | First cold dev request was ~4.9 s (Next.js on-demand compile) — warm latency is what counts; oversized/non-PDF/corrupt files all rejected with clear messages | 1.3 |
| 2026-12-05 | Den – 0.4 | Deployment verified: homepage 200 with content, /ilmu-test 200, /api/ilmu-test streams a live ILMU reply from production ("OK" response) — confirms ILMU_API_KEY + ILMU_BASE_URL + ILMU_MODEL_FAST are set on Vercel. PR #1 (step 0.3) merged to main. | curl-grep matched "404" text in the homepage — it's the built-in not-found component inside the RSC payload, present in every Next.js app; not an actual error | 0.5 |
| 2026-12-05 | Den – 0.3 | openai SDK added; `src/lib/ilmu.ts` with `streamChat` + `chatJSON` (fence-strip, retry once); `/api/ilmu-test` route + `/ilmu-test` page; streaming verified in browser (reply rendered, ~3.2 s); latency script `scripts/latency-test.mjs` run on 3 prompts | `ILMU_BASE_URL` shell env (`https://ilmu.invalid` from ILMUcode desktop) overrides .env.local in Next dev — run dev with `env -u ILMU_BASE_URL`; `ilmu-v3.1` 403 model_not_allowed (credit billing) | 0.4 |
| 2026-12-05 | Den – 0.2 | AGENTS.md, .env.example, docs/ written from the planning PDFs (replaced generic auto-generated versions) | First scaffold attempt authored generic placeholder docs; replaced | 0.3 |
| 2026-12-05 | Den – 0.1 | Next.js 15.5 + React 19 + TypeScript + Tailwind v4 + shadcn/ui scaffolded, dev server verified | pnpm needs `corepack pnpm` or `~/.corepack-shim` PATH shim (no admin rights); scaffold via scaffold-tmp dir due to uppercase folder name | 0.2 |
| 2026-12-05 | Planning | All 9 planning PDFs written and read; plan finalised | – | 0.1 |
| 2026-12-06 | Abel – 0.6 | Supabase schema migration `supabase/migrations/20261206000000_step0_6_initial_schema.sql`: tables profiles, documents, outputs, viva_sessions, viva_turns, all with RLS on; magic link enabled. URL and publishable key sent to Den privately. | (none, or note anything that went wrong) | 1.5 Viva Simulator chat |
| 2026-12-06 | Abel – 1.5 | Viva Simulator chat: `src/lib/prompts/viva.ts` (Friendly Tutor / Strict FYP Panel, English / BM), streaming `POST /api/viva/turn` (ilmu-mini-v3.3), `/viva` with setup form, FYP sample, 3-turn chat, progress bar and "Question X of 3". Build and lint pass. | Not yet tested live because I have no ILMU key yet (credit is per key; using the Vercel team key per Den's how-to). Bubbles use temporary classes until the token swap. Used npm because pnpm is not on PATH. | 1.5 live test, then 1.6 scorecard |
| 2026-12-07 | Abel – 1.6 | Viva scorecard: `POST /api/viva/score` (ilmu-v3.1, low reasoning, chatJSON + Zod, labels cleaned and lengths capped so a slightly off reply never fails), `use-viva-score` hook, Scorecard and ScoreBar (overall score, verdict, 3 bars with numbers, 3 tips), Try again, Switch persona and Export (Markdown). Overall is computed in code as the mean of the 3 scores. Tested live in English and BM: strong, medium and vague answers step down as expected. | First version failed intermittently because the model's labels exceeded the 40-char schema limit (fixed by cleaning labels). Small turn model sometimes mixed languages or echoed on junk input, so added a language lock and temperature 0.4; junk-answer special handling was removed because it broke the loop. | 1.7 sign-in; discuss ilmu-v3.1 for viva turns with Den |

## ILMU latency test (fill in at step 0.3)

| Model | Settings | Time to first token (s) | Full response (s) | Notes |
|-------|----------|------------------------|-------------------|-------|
| ilmu-mini-v3.3 | default | 0.22–0.62 | 0.87 / 1.06 / 1.80 | Prompts: recursion explainer, HTTP vs HTTPS, Big-O bullets ✅ |
| ilmu-v3.1 | reasoning_effort: low | 0.16–0.27 | 0.66 / 0.60 / 1.65 | ✅ after credit top-up (2026-12-05); fastest TTFT of the two |
| ilmu-glm-5.3-flash | default (stand-in while v3.1 was blocked) | 1.13–1.34 | 2.97 / 3.48 / 4.52 | ✅ works; close to mini |

**Viva model decision (0.3):** both models are well under 2 s end-to-end, so latency is a wash;
quality is close for short viva turns but ilmu-v3.1 costs more per token. Keeping
**ilmu-mini-v3.3 for viva turns** (`ILMU_MODEL_FAST`) per plan — revisit only if viva answer
quality disappoints in testing.

## Decisions log (newest first)

| Date | Decision | Reason |
|------|----------|--------|
| 2026-12-07 | Sign-in has no email domain restriction: any valid email can use a magic link (ALLOWED_EMAIL_DOMAINS is optional, empty means allow all). Decided by Den. Our campus has no .edu.my domain | Campus has no .edu.my domain |
| 2026-12-05 | ILMUcode is the only AI coding tool; team rules in AGENTS.md | Hackathon rule |
| 2026-12-05 | GitHub flow: feature branches, 1-approval PRs, squash merge, protected main | 3 people in parallel; main always deployable |
| 2026-12-05 | ilmu-v3.1 (low effort) for decoder/polisher/scorecard; ilmu-mini-v3.3 for viva turns | ILMU recommends v3.1 for BM; mini is fast/cheap |
| 2026-12-05 | Extract PDF text with unpdf, never send raw PDFs | ILMU merges PDF pages into one blurry image |
| 2026-12-05 | ILMU called only through lib/ilmu.ts, server side only | Key stays secret; one place to change models |
| 2026-12-05 | Demo Mode without login/database, cached fallback answers | Judges test instantly even if ILMU is slow |
| 2026-12-05 | PDF cap: 10 pages / ~12,000 chars | Keeps decoding under 15 s |

## Team ILMU key (for local testing)

The demo/rehearsal key is the one configured on Vercel (Deployment → Settings →
Environment Variables → `ILMU_API_KEY`). It has credit; personal keys may not.

**How the key is shared (decided 2026-12-07, Option B — no Vercel access needed):**
Den copies the `ILMU_API_KEY` value from the Vercel dashboard (Project → Settings →
Environment Variables) and shares it in the team's private chat. Each teammate pastes
it into their own `.env.local`. Do not ask Vercel for access just to test.

**To test locally with the team key:**

1. Get the key from the team chat (see above). If you can't find it, ask Den.
2. Use it in `.env.local` — replace your personal `ILMU_API_KEY=` line with the team
   key value. Never put it in any tracked/committed file.
3. Run the dev server the usual way: `env -u ILMU_BASE_URL pnpm dev`
   (the `ILMU_BASE_URL` shell override breaks dev otherwise — see Known bugs).
4. Quick check that it works: open any feature page or
   `curl -s https://uni-bridge-ai-web-app.vercel.app/api/ilmu-test` —
   if replies stream, the key is good.

**Rules:** never commit the key, share it only in the private team chat, and don't
paste it into screenshots or issues. If it leaks publicly, rotate it in
console.ilmu.ai immediately and update the Vercel env var. Auth and database parts
don't depend on the ILMU key, only the AI features do.

## Known bugs

| Bug | Where | Owner | Status |
|-----|-------|-------|--------|
| ilmu-v3.1 403 model_not_allowed | console.ilmu.ai billing | Den | Fixed 2026-12-05 — credit topped up, latency test rerun, ILMU_MODEL_FAST restored to ilmu-mini-v3.3. 2026-12-06: Emy saw 403s again — per-key billing, HER key ran out; Den's key and the console quota are fine (probed both models OK). Not a project bug. |
| ILMU credit is per API key — one teammate's key can be empty while others work | console.ilmu.ai | Team | Open decision: pick ONE demo key (the Vercel one) for rehearsal/Flow A so no key dies mid-demo |
| ILMU_BASE_URL shell var (ILMUcode desktop, https://ilmu.invalid) overrides .env.local in Next dev → "Connection error" | local dev | Den | Workaround: `env -u ILMU_BASE_URL pnpm dev` |
| AppRail missing on some pages — it should act as the control panel to move users between pages, but `/decoder` renders without AppShell, so the rail (and all navigation) disappears there | `src/app/decoder/page.tsx` (predates Emy's 1.1 AppShell; was never wrapped) | **Emy** (layout owner) — Den can fix the decoder wrap if she prefers | Open — found by Den 2026-12-07. Wrap `/decoder` in `<AppShell>` like `/polisher` does. Pages to check as they're built: `/viva`, `/login`, `/revision` must also use AppShell. Landing `/` intentionally has no shell (marketing entry). |