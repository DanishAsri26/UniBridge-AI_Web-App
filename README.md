# UniBridge AI 🇲🇾

**A bilingual academic co-pilot for Malaysian university students, built on the ILMU API (YTL AI Labs).**

Malaysian students study in two languages at once — lectures and slides in English,
but the way they actually understand and talk about the material is Manglish / Bahasa
Melayu. UniBridge AI bridges that gap with three focused tools:

1. **Rojak Lecture Decoder** — upload an English lecture PDF (up to 100 pages) and get
   a *Penjelasan Rojak*: a casual Manglish/casual-BM per-page breakdown with Malaysian analogies
   (LRT, mamak, hostel, group assignment), plus an **Exam Prediction** table showing what is
   *likely* to be asked and what to prepare — with optional lecturer tips woven in. Both
   outputs export to PDF and save to your revision sheet.
2. **Academic Register Polisher** — turn rough Manglish notes into formal **Bahasa Melayu
   Tinggi** (DBP terminology) or **Academic English**, with the vocabulary changes explained.
3. **Malaysian Lecturer Viva Simulator** — choose **3, 5 or 10 questions** from a **Friendly Tutor** or a
   **Strict FYP Panel**, then get a clarity score, a **weakness analysis** with concrete advice, and a
   scorecard you can export as PDF or save to your revision sheet — just like the real thing.
4. **Revision Sheet** — save any result (decoder, polisher, viva scorecard) to a personal
   study guide, reorder items, and export everything as Markdown or PDF.

## 🌐 Live demo

**https://uni-bridge-ai-web-app.vercel.app**

Demo Mode needs no login and no database — every feature has team-written samples and
cached fallback answers, so the demo always runs even if the AI API is slow.

## ⚡ Quick start

```bash
git clone https://github.com/DanishAsri26/UniBridge-AI_Web-App.git
cd UniBridge-AI_Web-App
corepack pnpm install
cp .env.example .env.local   # then fill in your keys
pnpm dev                     # http://localhost:3000
```

> On machines without `pnpm` on PATH, `corepack pnpm …` works for every command.

## 🔑 Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
|---|---|
| `ILMU_API_KEY` | ILMU API key (server-only; get one at console.ilmu.ai) |
| `ILMU_BASE_URL` | ILMU OpenAI-compatible base URL |
| `ILMU_MODEL_MAIN` | Reasoning model (decoder / polisher / scorecard) |
| `ILMU_MODEL_FAST` | Fast model (viva turns) |
| `ILMU_MODEL_ASR` | Speech-to-text model (voice input, nice-to-have) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (RLS-protected) |
| `NEXT_PUBLIC_APP_URL` | Public app URL — base for auth email redirects (set to the Vercel URL in production) |
| `ALLOWED_EMAIL_DOMAINS` | Optional sign-in domain allowlist; empty allows all emails |
| `DEMO_FALLBACK` | Set `1` during demo runs to serve cached answers when ILMU is slow/down; leave `0` otherwise |

Never commit `.env.local` or any real key.

## 🤖 ILMU models used

| Model | Used for |
|---|---|
| `ilmu-v3.1` (`reasoning_effort: low`) | Rojak decoder, register polisher, viva scorecard |
| `ilmu-mini-v3.3` | Viva conversation turns (fast + cheap) |
| `ilmu-asr-v4.2` | Voice input (nice-to-have) |

**Why ILMU?** ILMU is built by YTL AI Labs with **Malaysian data residency** — student
uploads and conversations stay in Malaysia, processed by models tuned for Malaysian
language use. For a tool whose whole job is understanding how Malaysians actually
study, that's not a nice-to-have; it's the point.

## 📁 Project structure & ownership

Built by a 3-person team during the 48-hour ILMU hackathon. Each feature owner's folders:

| Owner | Folders |
|---|---|
| **Den** | `src/lib/ilmu.ts`, `src/lib/pdf.ts`, `src/lib/prompts/decoder.ts`, `src/app/api/extract`, `src/app/api/decode`, `src/app/decoder`, `src/components/features/decoder`, `src/data/fallback` |
| **Abel** | `src/lib/prompts/viva.ts`, `src/lib/supabase`, `src/app/api/viva`, `src/app/api/transcribe`, `src/app/viva`, `src/app/login`, `src/components/features/viva`, `supabase/migrations` |
| **Emy** | `src/lib/prompts/polisher.ts`, `src/app/api/polish`, `src/app/page.tsx`, `src/app/dashboard`, `src/app/polisher`, `src/app/revision`, `src/app/globals.css`, `src/components/features/polisher`, `src/components/layout`, `src/data/samples` |
| Shared (ask first) | `src/types/`, `src/app/layout.tsx`, `AGENTS.md`, `.env.example`, `package.json`, `pnpm-lock.yaml`, `.github/` |

Full working rules live in [AGENTS.md](AGENTS.md).

## 🛠 Tech stack

- **Next.js 15** (App Router) + React 19 + TypeScript — no `any`, functional components
- **Tailwind CSS v4** + shadcn/ui (radix) + Lucide icons, design tokens only
- **ILMU API** via the `openai` SDK (OpenAI-compatible), streaming everywhere the user waits
- **Supabase** — auth (magic link + email/password sign-up, editable profiles with mascot avatars, per-user data via RLS) + Postgres with RLS on every table
- **unpdf** for PDF text extraction (first 10 pages, never raw PDFs to the model)
- **Zod** for validation, **react-markdown** for rendering, **pnpm** as package manager
- Deployed on **Vercel**

## 📚 Docs

| Doc | What's in it |
|---|---|
| [`docs/implementation-plan.md`](docs/implementation-plan.md) | The full step-by-step build plan and status |
| [`docs/user-flows.md`](docs/user-flows.md) | Every user flow (A–F) and page map |
| [`docs/design-guide.md`](docs/design-guide.md) | Design tokens, layout and component rules |
| [`docs/progress-log.md`](docs/progress-log.md) | Session-by-session build log with latency data and decisions |

## Built with ILMUcode 🛠️

This project was built with **ILMUcode**, the AI coding agent by ILMU — hackathon rule
honoured: AI-assisted, ILMU-powered, Malaysian-made.
