# UniBridge AI: rules for ILMUcode

## What this app is
An AI-powered bilingual academic co-pilot for Malaysian university students,
built on the ILMU API (YTL AI Labs). Three MVP features:
1. Rojak Lecture Decoder: English lecture PDF/text -> Manglish/casual BM
   explanation with Malaysian analogies + clean English exam summary.
2. Academic Register Polisher: rough Manglish/English notes -> formal
   Bahasa Melayu Tinggi or Academic English, side by side, vocabulary changes listed.
3. Malaysian Lecturer Viva Simulator: 3-question Q&A as Friendly Tutor or
   Strict FYP Panel, with clarity scores and tips.

Built for a 48-hour ILMU hackathon. The judge demo path (Demo Mode, Flow A in
docs/user-flows.md) is the top priority.

## Tech stack
- Next.js 15 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, Lucide icons
- Next.js Route Handlers for all API logic
- ILMU API via the `openai` npm SDK (OpenAI-compatible), base URL https://api.ilmu.ai/v1
- Supabase Auth (magic link, any valid email address (optional ALLOWED_EMAIL_DOMAINS allowlist)) + Supabase Postgres
- unpdf for PDF text extraction, Zod for validation, react-markdown for rendering
- Deployed on Vercel; package manager pnpm
- All app code lives under `src/` (`src/app`, `src/components`, `src/lib`)
- On machines where `pnpm` is not on PATH, use `corepack pnpm ...`

## ILMU models (from env variables, never hard-code)
- ILMU_MODEL_MAIN = ilmu-v3.1      -> decoder, polisher, scorecard (reasoning_effort "low")
- ILMU_MODEL_FAST = ilmu-mini-v3.3 -> viva turns (no thinking mode)
- ILMU_MODEL_ASR  = ilmu-asr-v4.2  -> voice input via /v1/audio/transcriptions
- Pin exact model IDs; there is no "latest" alias

## Folder ownership (only edit the folders of the person you are working for)
- Den : lib/ilmu.ts, lib/pdf.ts, lib/prompts/decoder.ts, app/api/extract,
        app/api/decode, app/decoder, components/features/decoder, data/fallback
- Abel: lib/prompts/viva.ts, lib/supabase, app/api/viva, app/api/transcribe,
        app/viva, app/login, components/features/viva, supabase/migrations
- Emy : lib/prompts/polisher.ts, app/api/polish, app/page.tsx, app/dashboard,
        app/polisher, app/revision, app/globals.css, components/features/polisher,
        components/layout, data/samples
- Shared (ask the team first): types/, app/layout.tsx, AGENTS.md, .env.example,
  package.json, pnpm-lock.yaml, .github/

## Coding rules
- TypeScript everywhere; no `any`
- Functional components and hooks only; components under ~200 lines
- Tailwind with design tokens only (bg-decoder, text-ink-2, rounded-card...); no raw hex
- Every data fetch has a loading state, an error state and a Retry button
- Never call ILMU from client components; the API key is server-only
- Never hard-code secrets; read them from environment variables

## ILMU API rules
- stream: true wherever the user waits for text (decode, polish, viva turns);
  non-streaming calls time out at ~110 s
- Always set reasoning_effort explicitly on ilmu-v3.1 (default "low")
- JSON: response_format { type: "json_schema" }, ask for JSON in the system
  prompt too, strip any ```json fence, validate with Zod; retry once, then error
- Fixed system prompt first, user content last (automatic prompt caching)
- On 429, wait for the Retry-After header and retry once
- Send extracted PDF text, never raw PDFs

## Prompt and language rules
- All prompts live in lib/prompts/, never inline in routes or components
- State the register explicitly ("Bahasa Melayu Tinggi / formal" vs "bahasa santai / Manglish")
- Formal Malay follows Dewan Bahasa dan Pustaka (DBP) terminology; pin key terms with a
  glossary in the system prompt; no word-for-word translation from English
- Manglish explanations sound like a friendly senior student: natural code-switching,
  Malaysian analogies (mamak, LRT, pasar malam, PTPTN...), no vulgar slang
- English exam summaries: concise bullets answering "what will be asked in the exam"
- Viva personas: Friendly Tutor = encouraging, hints allowed;
  Strict FYP Panel = probing, asks for evidence and methodology, no hints
- Analogies stay broadly Malaysian (no state-specific toggle in v1)

## Demo Mode rules (do not break)
- Demo Mode works without login and without the database
- The 3 samples in data/samples/ must always load
- If ILMU errors or takes over 20 s on a sample, return its cached answer from data/fallback/
- Re-test Flow A after any change to decoder, polisher or viva

## Working rules
- Work on ONE step of docs/implementation-plan.md at a time, on a feature branch, never main
- Ask before installing any new package
- Don't change files unrelated to the current step
- Don't delete or rewrite working code without explaining why
- Never add: payments, social feed or student chat, full-thesis generation, native apps
- Commit format: type(scope): message. Never commit .env files, keys or student data
- After each step, explain what changed and how to test it
- Remind me to update docs/progress-log.md at the end of each session

## Commands
- Install: pnpm install (or corepack pnpm install)
- Dev server: pnpm dev
- Build: pnpm build
- Lint: pnpm lint
- shadcn/ui: pnpm dlx shadcn@latest add <component>
