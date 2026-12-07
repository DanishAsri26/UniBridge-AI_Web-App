# UniBridge AI — User Flows

Six flows. **Flow A (judge demo) is top priority:** one click, no sign-in, under 5 min.

## Flow A: Judge demo path (3–5 min)
1. Judge clicks **Try Demo Mode** on the landing page.
2. Dashboard shows 3 sample cards: CS lecture slides, MPU essay draft, FYP abstract.
3. CS slides → Lecture Decoder pre-filled → Decode → Manglish breakdown + English summary stream side by side.
4. MPU draft → Register Polisher → Formal Malay → side-by-side result with vocabulary highlights.
5. FYP abstract → Viva Simulator → Strict FYP Panel → 3 questions → scorecard.
End state: all three MVP features tried in under 5 minutes.

## Flow B: Sign in with university email
Email checked against the optional ALLOWED_EMAIL_DOMAINS allowlist: any valid email; optional ALLOWED_EMAIL_DOMAINS allowlist. Magic link → dashboard. Non-allowed domain (only when configured) → error + Demo Mode link.

## Flow C: Rojak Lecture Decoder
Upload PDF / paste text / pick sample → validate (PDF or ≤10 MB; >10 pages warns) → server extracts text → two streaming panels: **Penjelasan Rojak** (Manglish/casual BM with Malaysian analogies) and **Exam Summary** (clean English). ILMU fails → Retry button, input kept.

## Flow D: Academic Register Polisher
Paste rough notes → pick target (Formal Malay / Academic English) + text type → Polish → side-by-side original/polished + vocabulary panel (casual → formal, with reason).

## Flow E: Viva Simulator
Upload abstract/slides / paste / sample → pick persona (Friendly Tutor / Strict FYP Panel) + language → 3 streamed Q&A turns → scorecard: clarity score per answer (1–10), overall score, 3 tips.

## Flow F: Revision sheet export (nice-to-have)
Add results to revision sheet → reorder/remove → download Markdown or print to PDF.

## Pages
| Route | Purpose |
|---|---|
| `/` | Landing: pitch, Try Demo, Sign in |
| `/login` | Magic-link sign-in — any valid email; optional ALLOWED_EMAIL_DOMAINS allowlist |
| `/dashboard` | Sample cards, recent items |
| `/decoder` | Lecture Decoder |
| `/polisher` | Register Polisher |
| `/viva` | Viva Simulator |
| `/revision` | Revision sheet (nice-to-have) |
