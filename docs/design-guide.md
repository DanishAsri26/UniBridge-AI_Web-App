# UniBridge AI — UI & Design Guidelines

How UniBridge AI looks, reads and behaves: colours, type, layout, components and
screen layouts for the Lecture Decoder, Register Polisher and Viva Simulator.

Version 1.0 · 5 December 2026 · Team: Den (lead), Abel, Emy · ILMU Hackathon (48-hour build)
Stack: Next.js 15 · Tailwind CSS v4 · shadcn/ui · Lucide icons
Source: `UniBridge_AI_UI_Design_Guidelines.pdf` (planning pack). This file is the version to follow in code.

**Rule for everyone:** use token names (`bg-decoder`, `text-ink-2`, `rounded-card`), never raw hex codes or custom font sizes in components.

---

## 1. Reference analysis

The reference concept is a soft, pastel learning dashboard. Its calm layout and colour-coded cards suit a study tool. Its tiny grey labels, colour-only categories and social features don't fit UniBridge AI.

**What works**
- Three-zone layout: slim icon rail, wide main area, profile/activity panel. Everything is one click away.
- One pastel per category (pink, peach, lavender, mint) makes categories easy to tell apart.
- Big, light headline gives a friendly, confident first impression.
- Pill-shaped filter chips with an icon in a white circle; the active chip turns solid black.
- Warm off-white canvas and beige panels feel calmer than pure white for long study sessions.
- Flat design: almost no shadows; depth comes from colour blocks and rounded corners.

**What doesn't work**
- Labels are too small (about 11 px on pastel cards), hard to read on a projector.
- Category relies on colour alone; colour-blind users and greyscale prints lose the meaning.
- Chart has no numbers and stacks five pastel shades that look alike.
- Copy errors ("Most mopular", two "Jan" labels). Judges notice these.
- Social features (friends, star ratings, student counts) are out of scope in our PRD.
- The chip row is cut off with no hint that it scrolls.

### Decisions

| Concept element | Decision | How we use it |
|---|---|---|
| Rail + main + right panel | Keep | Rail = Home, Decoder, Polisher, Viva, Revision. Right panel = greeting, viva progress, recent work. |
| Pastel card per category | Adapt | One pastel per feature, always paired with its icon and name (section 2). |
| Big light headline | Keep | Bilingual hero line on the dashboard: "Faham rojak, hantar formal." |
| Pill filter chips | Keep | Filter samples and recent work by feature. Wrap to a second line instead of cutting off. |
| Activity stacked bar chart | Adapt | Simple bar chart of viva clarity scores (1–10), with the value printed on each bar. |
| Ratings, friends, student counts | Drop | Replace with useful study info: page count, target register, viva persona. |
| 11 px grey labels | Fix | Minimum 12 px; text on pastel is always Ink or Ink 2. |
| Browser-window framing | Drop | Presentation styling only; the real app fills the viewport. |

---

## 2. Principles and colour

### Principles: calm to study in, quick to demo
1. **One feature, one colour.** Each feature has its own pastel. Students always know where they are, and judges remember three clear features.
2. **Malaysian, not Western-generic.** Mix BM and English naturally in the UI. Use Malaysian examples (mamak, LRT, PTPTN) in sample content.
3. **Show progress, never freeze.** ILMU responses stream in. Every wait shows something moving, and every error has a Retry button.

### Base colours

| Name | Token | Hex | Use |
|---|---|---|---|
| Canvas | `canvas` | `#FBF7F4` | Page background |
| Panel | `panel` | `#F3EBE6` | Rail, right panel, inactive chips |
| Surface | white | `#FFFFFF` | Inputs, widgets, icon circles |
| Ink | `ink` | `#141414` | Text, primary buttons, active state |
| Ink 2 | `ink-2` | `#5E5650` | Secondary text (6.1:1 on Panel) |
| Line | `line` | `#E6DCD5` | Borders, dividers |

### Feature colours

Use the pastel for card and panel backgrounds. Use the strong shade only for icons, progress bars and large text on white. **Small text on a pastel is always Ink.**

| Feature | Pastel token | Pastel | Strong token | Strong | Lucide icon |
|---|---|---|---|---|---|
| Lecture Decoder | `decoder` | `#DCD8FB` (lavender) | `decoder-strong` | `#5B4FC4` | `book-open` |
| Register Polisher | `polisher` | `#C9EEDC` (mint) | `polisher-strong` | `#1D7A52` | `pen-line` |
| Viva Simulator | `viva` | `#FADFC2` (peach) | `viva-strong` | `#A35314` | `message-circle` |
| Revision sheet | `revision` | `#F5CACA` (rose) | `revision-strong` | `#B0303F` | `clipboard-list` |

Strong rose (`revision-strong`) is also the error colour.

### Contrast check (WCAG 2.1)

| Pair | Ratio | Use for |
|---|---|---|
| Ink on any pastel | 12.4–14.7 : 1 | Pass AAA. All text on cards. |
| Ink 2 on Canvas / Panel / White | 6.1–7.2 : 1 | Pass AA. Secondary text, captions. |
| Ink 2 on pastels | 4.9–5.7 : 1 | Pass AA. Card metadata (12 px minimum). |
| Strong shades on White | 5.3–6.3 : 1 | Pass AA. Icons, scores, links on white. |
| Strong shade on its own pastel | 4.2–4.5 : 1 | Icons and large text only. Not for small text. |

---

## 3. Typography, spacing and shape

One typeface, **DM Sans** (Google Fonts, free), loaded with `next/font/google`. Big headings are light and tight; labels are medium weight, never smaller than 12 px.

| Token | Size / line height · weight · tracking | Sample | Used for |
|---|---|---|---|
| display | 56 / 60 px · 400 · −2% | Faham rojak. | Dashboard hero only |
| h1 | 32 / 40 px · 400 · −1% | Lecture Decoder | Page titles |
| h2 | 22 / 30 px · 500 | Exam Summary | Panel and section titles |
| h3 | 18 / 26 px · 500 | Hash tables, explained | Card titles |
| body | 16 / 26 px · 400 | Bayangkan hash table macam rak kasut kat surau… | AI output, long text |
| small | 14 / 20 px · 400 | 18 pages · first 10 decoded | Metadata, helper text |
| label | 12 / 16 px · 600 | LECTURE DECODER | Chips, badges, tags (minimum size) |

AI output uses body 16 px with 26 px line height and a maximum width of about 70 characters (`max-w-[70ch]`), because students read a lot of it. Code and formulas use the system monospace font.

### Spacing (4 px grid)

| Tailwind step | px | Typical use |
|---|---|---|
| 1 / 2 | 4 / 8 | Icon to label, chip padding |
| 3 / 4 | 12 / 16 | Inside cards, between chips |
| 6 | 24 | Card padding, gap between cards |
| 8 / 12 | 32 / 48 | Between sections, page padding |

### Corner radius

| Element | Radius | Token |
|---|---|---|
| Rail, right panel | 28 px | `rounded-panel` |
| Feature cards, output panels | 24 px | `rounded-card` |
| Inputs, widgets, chat bubbles | 16 px | `rounded-field` |
| Buttons, chips, badges, avatars | full (999 px) | `rounded-full` |

### Depth
Flat, like the concept. Show depth with Panel vs Surface colours, not shadows. One exception: dialogs and menus use `box-shadow: 0 8px 24px rgba(20,20,20,.08)`.

### Icons
Lucide (shadcn/ui's default set): 20 px, 1.75 stroke, Ink. In the rail and on cards, put the icon inside a white circle (44 px in the rail, 32 px on cards).

---

## 4. Layout

### Dashboard
Same three zones as the concept, filled with UniBridge content. This is the first screen judges see after **Try Demo Mode**.

| Zone | Contents (top to bottom) |
|---|---|
| **Rail** (left) | Logo "U"; icons for Home, Decoder, Polisher, Viva, Revision (each with tooltip); avatar at the bottom. |
| **Main** | Demo Mode pill ("Demo Mode · 3 sample materials loaded"); hero "Faham rojak, hantar formal." (display); subline "Understand lectures in Manglish. Submit in Formal Malay or Academic English."; filter chips All · Decoder · Polisher · Viva; "Start with a sample" with a 2 × 2 grid of cards: Lecture Decoder sample (CS lecture slides), Register Polisher sample (MPU essay draft: Perpaduan dalam Masyarakat Majmuk · Manglish → Formal Malay), Viva Simulator sample (FYP abstract: IoT Smart Parking for Campus · Strict FYP Panel · 3 questions), Revision sheet (Your study guide · save results from any feature). |
| **Right panel** | Avatar + "Hi, Den"; "Viva clarity, last 5 rounds" with "8.5 / 10 latest" and a bar chart R1–R5 (5.5, 6.5, 7, 7.5, 8.5, value printed on each bar); "Recent": Hash Tables (Decoded · 10 min ago), Essay intro (Formal Malay · 1 h ago), Viva round 5 (8.5 / 10 · 2 h ago). |

> Note: the PDF mock shows a "CS2023 Week 5: Hash Tables" sample card. The shipped sample in
> `src/data/samples/` is **CS2040 Week 8: Graph Traversal**, because Den's cached decoder
> fallback is keyed to it. Use the sample's own `title` and `subtitle` on the card.

**Grid**
- Rail: 88 px wide, fixed, Panel colour, radius 28 px.
- Main: fluid, max 880 px content width, 48 px padding.
- Right panel: 320 px, Panel colour; collapses below 1280 px (section 7).
- Outer gap: 16 px between the three zones and the window edge.

**Content rules**
- The Demo Mode pill is always visible in Demo Mode, so judges know samples are pre-loaded.
- Sample cards come first. The whole card is clickable and opens the feature with the sample filled in.
- The right panel shows only useful study data: viva scores and recent work. No social data.
- Rail icons always have a tooltip with the feature name.

---

## 5. Core components

Build these on top of the matching shadcn/ui component, restyled with our tokens. Don't create one-off variants.

| Component | shadcn/ui base | Spec |
|---|---|---|
| Buttons | `Button` | Height 44 px, pill shape, 600 weight. **Primary** (Ink fill) = one main action per screen. **Secondary** = outline. **Ghost** = Panel fill, for tools. Examples: Decode, Retry, Upload PDF, Disabled. |
| Filter chips | `ToggleGroup` | Icon in a 32 px white circle. Active = Ink fill, white text. Chips wrap to a new line; never cut off. |
| Inputs | `Textarea`, `Input` | White, 1 px Line border, radius 16 px. Focus = 1.5 px Ink border plus a soft ring. Show a character count near the 12,000-character limit. |
| Segmented control | `Tabs` | For choices of two or three: target register (Formal Malay / Academic English), viva persona (Friendly Tutor / Strict FYP Panel), BM / English output. |
| Badges | `Badge` | 12 px, 600 weight, pill. Examples: Sample, Decoder, Saved, 10 / 18 pages, Text cut. A feature badge always shows icon + name, never colour alone. |
| Vocabulary change | custom | Old word: rose fill with strike-through. New word: mint fill, 600 weight. Hover or tap shows the reason ("DBP formal term"). Examples: pasal → mengenai, kena → perlu, banyak gila → amat ketara, so → oleh itu. |
| Chat bubbles | custom | AI = Peach (the Viva colour), square top-left corner. Student = white with Line border, right-aligned. |
| Score bar | `Progress` | Always print the number next to the bar (e.g. "Q1 · Methodology 8 / 10"). Strong Peach fill on a Panel track. |

---

## 6. Feature screens

Each feature page uses its own colour for the page header circle and its main output panel. The input always sits at the top; results appear below it.

### Lecture Decoder
Header: "Lecture Decoder" + Sample badge. Input row: file name and page count (e.g. `Hash_Tables_Week5.pdf · 18 pages`) + **Decode**. Output: **Penjelasan Rojak** and **Exam Summary** panels.
1. Two panels side by side; they stack with tabs on mobile.
2. A blinking cursor shows text still streaming in.
3. Under each panel: Copy · Add to revision sheet.

### Register Polisher
Header: "Register Polisher" + Formal Malay / Academic English segmented control. Output: **Original** and **Polished** side by side, then **Vocabulary changes (n)**.
1. Target register is chosen before polishing; the choice stays visible.
2. Changed words are underlined in the polished text.
3. The vocabulary list is the "wow" moment for judges; keep it on screen.

### Viva Simulator
Header: "Viva Simulator" + "Question 2 of 3" progress. Persona name on each AI bubble ("Strict FYP Panel"). Answer box "Type your answer…" with Send.
1. Progress bar and "Question X of 3" are always visible.
2. Persona name sits on every AI bubble.
3. Mic button (voice input, nice-to-have) sits next to Send.

### Viva scorecard
Large overall score ("7.3 / 10 · Overall clarity") with a one-line verdict ("Good. Strengthen your evidence."), a score bar per question (Q1 · Problem statement 8, Q2 · Validation 6, Q3 · Contribution 8), then 3 tips.
1. Overall score first, in large type, with a one-line verdict.
2. Buttons: Try again · Switch persona · Export.

---

## 7. States, accessibility and responsive

### States (`StateBlock`)

| State | Example | Rule |
|---|---|---|
| Loading / streaming | "Decoding page 3 of 10…" | Skeleton lines until the first words arrive (target under 3 s), then the streaming text replaces them. |
| Error | "ILMU took too long to reply. Your text is safe. Try again." + **Retry** | Say what happened in plain words, keep the user's input, and always offer Retry. |
| Empty / demo fallback | "Nothing decoded yet. Try the sample lecture →" | Empty screens point to a sample. If the demo uses a cached answer, show a small "Saved example" badge. |

### Accessibility checklist
- [ ] Text at least 12 px; AI output 16 px.
- [ ] Only use the colour pairs that pass in section 2.
- [ ] Every feature colour comes with an icon and a name.
- [ ] Visible focus ring on everything clickable; full keyboard use (Tab, Enter, Esc).
- [ ] Streaming output uses `aria-live="polite"` so screen readers announce it.
- [ ] Set `lang="ms"` on BM text blocks so screen readers pronounce them correctly.
- [ ] Respect `prefers-reduced-motion`: no blinking cursor or skeleton shimmer.
- [ ] Icon-only buttons have an `aria-label` and a tooltip.

### Responsive

| Width | Layout |
|---|---|
| ≥ 1280 px | Rail + main + right panel (judge laptop and projector). |
| 768–1279 px | Rail + main. Right panel moves below the sample cards. |
| < 768 px | Bottom tab bar replaces the rail. Cards in one column. Decoder and Polisher panels stack, with tabs to switch between them. |

Test at 375 px and 1920 px before every merge checkpoint (plan step 2.4).

### Voice and wording

| Where | Do | Don't |
|---|---|---|
| Buttons | A verb: "Decode", "Polish", "Start viva" | "Submit", "OK", "Process" |
| Feature names | Same name everywhere: Lecture Decoder, Register Polisher, Viva Simulator | Switching between "Translator" and "Decoder" |
| Rojak output | Friendly senior-student tone, natural code-switching | Slang that would embarrass you in front of a lecturer |
| Errors | "ILMU took too long to reply. Try again." | "Error 503: request_timeout" |
| UI language | English interface; BM in hero, sample content and output | Mixing languages inside a single button label |

---

## 8. Implementation

Emy adds these tokens in step 1.1. Everyone else uses the token names and never types raw hex codes in components.

```css
/* src/app/globals.css (Tailwind CSS v4 + shadcn/ui) */
@import "tailwindcss";

@theme {
  --font-sans: var(--font-dm-sans), ui-sans-serif, system-ui;

  --color-canvas: #FBF7F4;  --color-panel: #F3EBE6;
  --color-ink: #141414;     --color-ink-2: #5E5650;
  --color-line: #E6DCD5;

  --color-decoder: #DCD8FB;  --color-decoder-strong: #5B4FC4;
  --color-polisher: #C9EEDC; --color-polisher-strong: #1D7A52;
  --color-viva: #FADFC2;     --color-viva-strong: #A35314;
  --color-revision: #F5CACA; --color-revision-strong: #B0303F;

  --radius-panel: 28px; --radius-card: 24px; --radius-field: 16px;
}

/* shadcn/ui variables mapped to our tokens */
:root {
  --background: #FBF7F4; --foreground: #141414;
  --card: #FFFFFF;        --card-foreground: #141414;
  --primary: #141414;     --primary-foreground: #FFFFFF;
  --secondary: #F3EBE6;   --secondary-foreground: #141414;
  --muted: #F3EBE6;       --muted-foreground: #5E5650;
  --destructive: #B0303F; --border: #E6DCD5;
  --input: #E6DCD5;       --ring: #141414;
  --radius: 16px;
}
```

These give utilities such as `bg-canvas`, `bg-panel`, `text-ink`, `text-ink-2`, `border-line`, `bg-decoder`, `text-decoder-strong`, `rounded-panel`, `rounded-card`, `rounded-field`.

The font is loaded in `src/app/layout.tsx` (shared file, ask the team first):

```tsx
import { DM_Sans } from "next/font/google";
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
// <html lang="en" className={dmSans.variable}> … <body className="bg-canvas text-ink font-sans">
```

> Merging into the current `src/app/globals.css` (step 1.1): keep its three imports
> (`tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`) and the `@theme inline` block that maps
> shadcn variables, add the `@theme` block above, and replace the colour values in `:root` with the
> ones above. The existing `@theme inline` sets `--font-sans: var(--font-sans)`; point it at
> `var(--font-dm-sans)` instead so only one font definition wins. Light mode only for v1.

### Shared layout components (Emy)

| Component | Used by |
|---|---|
| `AppShell` (rail + main + right panel) | All pages |
| `FeatureHeader` (colour circle, title, badges) | Decoder, Polisher, Viva |
| `FeatureCard` (pastel card on dashboard) | Dashboard, Recent list |
| `OutputPanel` (streaming text, Copy, Add to sheet) | Decoder, Polisher |
| `StateBlock` (loading, error, empty) | All features |

### Feature components (owners)

| Component | Owner |
|---|---|
| `DecoderView`: two output panels | Den |
| `PolishDiff`, `VocabList` | Emy |
| `VivaChat`, `PersonaPicker` | Abel |
| `Scorecard`, `ScoreBar` | Abel |
| `MicButton` (nice-to-have) | Abel |

### Design review before each merge
- [ ] Only token colours, the type scale and the radius scale are used; no raw hex codes or custom font sizes.
- [ ] The feature colour, icon and name match the table in section 2.
- [ ] Loading, error and empty states exist and match section 7.
- [ ] The screen works at 375 px and 1920 px.
- [ ] All visible text is proofread: no typos, consistent feature names.
