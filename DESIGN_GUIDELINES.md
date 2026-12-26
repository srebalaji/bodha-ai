# BodhaAI — Design Guidelines (Option D: Sage & Ink Editorial + Scrimba Studio)

This document defines the finalized visual system, component specifications, typography, and interaction guidelines for building every page of **BodhaAI**.

---

## 1. Design Philosophy & Inspirations

BodhaAI blends **editorial reading clarity** for Indian mother tongues with a **Scrimba-style interactive learning studio**:

- **Perplexity & Claude (Composer Simplicity):** A single, distraction-free Home composer card with drag-and-drop and a `+` popover for attaching PDFs or YouTube links.
- **Craft.do & Anthropic (Warm Editorial Palette):** Soft sage-paper canvas (`#F5F6F2`), crisp white cards (`#FFFFFF`), `1px` hairline borders (`#DFE3DC`), serif display headlines, and forest-teal (`#0F766E`) accents—warm, calm, and distinct from generic purple/blue SaaS apps.
- **Scrimba (Interactive Video Lesson Studio):** 3-pane lesson workspace (Playlist + Interactive Visual Stage + Synced Native Transcript) anchored by a full-width segmented timeline bar where learners can pause and click diagram blocks to inspect concepts.
- **NotebookLM (Source-Grounded Split View):** Synchronized timestamped native-language transcript beside the visual stage with click-to-seek navigation.
- **Vercel & Linear (Hairline Precision):** Clean `1px` borders instead of heavy drop shadows, generous whitespace, and clear visual hierarchy.

---

## 2. Color System & CSS Tokens

Define these tokens in `src/app/globals.css` under `:root` and map them in Tailwind CSS:

| Token | Hex Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F5F6F2` | Global warm sage-paper background |
| `--bg-surface` | `#FFFFFF` | Cards, composer box, studio panes, dropdowns |
| `--bg-subtle` | `#EEF1EB` | Hover states, inactive pills, secondary tags |
| `--border-hairline` | `#DFE3DC` | `1px` borders across cards, inputs, and dividers |
| `--border-strong` | `#C4CCC0` | Hover border emphasis and dashed dropzone rest state |
| `--text-primary` | `#141E1B` | Deep forest-charcoal headings and primary body copy |
| `--text-secondary` | `#5C6B63` | Subtitles, metadata, timestamps, helper text |
| `--accent-primary` | `#0F766E` | Primary CTAs, active nav underline, progress bars, selected toggles |
| `--accent-primary-hover` | `#115E59` | Hover state for primary buttons |
| `--accent-soft` | `#E6F4F1` | Active playlist lesson, highlighted transcript block, selected diagram node |
| `--accent-amber` | `#D97706` | Quiz checkpoint markers, improvement tips, active warnings |
| `--accent-amber-soft` | `#FEF3C7` | Background tint for `"One thing to sharpen"` callouts & checkpoint badges |
| `--status-pass` | `#15803D` | Passed chapter badges, checkmarks, `"Chapter Unlocked"` text |
| `--status-pass-soft` | `#DCFCE7` | Background tint for pass banners and completed badges |
| `--status-error` | `#B91C1C` | Validation errors, failed quiz states |
| `--status-error-soft` | `#FEE2E2` | Background tint for error alerts |

---

## 3. Typography & Indian Script Support

### 3.1 Font Pairing
- **Display / Editorial Headings:** `Newsreader` or `Lora` (serif, `font-weight: 500–600`, `letter-spacing: -0.02em`) — used for hero headlines, `"Your Courses"`, course titles, and `"LLM Judgement"`.
- **UI & English Body:** `Inter` or `Figtree` (`14px–16px`, clean humanist sans-serif).
- **Timestamps, Timers & Counters:** `JetBrains Mono` or `ui-monospace` (`tabular-nums`) for `01:12 / 02:30`, `00:18 / 00:30`, and transcript timestamps (`00:00`, `00:35`, `01:10`).

### 3.2 Regional Indian Script Rules
Load Google Fonts `Noto Sans` subsets dynamically or via Next.js font loader for all **10 Indian languages**:
- `Noto Sans Devanagari` (Hindi `hi-IN`, Marathi `mr-IN`)
- `Noto Sans Bengali` (`bn-IN`)
- `Noto Sans Tamil` (`ta-IN`)
- `Noto Sans Telugu` (`te-IN`)
- `Noto Sans Gujarati` (`gu-IN`)
- `Noto Sans Kannada` (`kn-IN`)
- `Noto Sans Malayalam` (`ml-IN`)
- `Noto Sans Gurmukhi` (Punjabi `pa-IN`)
- `Noto Sans Oriya` (Odia `od-IN`)

**Readability Guardrails:**
- Set `line-height: 1.7` and generous padding on Indic transcript paragraphs and diagram node labels so matras/vowel signs above and below characters never clip.
- Keep SVG/diagram labels inside responsive HTML/SVG flex containers rather than fixed-pixel `<text>` coordinates.

---

## 4. Layout, Spacing & Surface Rules

- **Top Navigation Bar (Global Shell):**
  - Height: `64px`, background `#F5F6F2` or `#FFFFFF` with `1px solid #DFE3DC` bottom border.
  - **Strict Minimalism:** Contains **ONLY**:
    - Left: **BodhaAI** logo mark (open book/leaf emblem in `#0F766E`) + serif wordmark (`BodhaAI`).
    - Right: **`Home`** and **`Courses`** links. Active tab gets `#141E1B` medium weight and a `2px` bottom indicator in `#0F766E`.
  - No avatars, bells, search bars, or extra clutter in the top bar.
- **Containers:**
  - Standard pages (`Home`, `Courses`, `Roadmap`, `Quiz`): `max-w-6xl mx-auto px-6`.
  - Lesson Studio (`Scrimba` workspace): `max-w-[1440px] mx-auto px-4 lg:px-6` with full-height viewport fit on desktop (`min-h-[calc(100vh-64px)]`).
- **Elevation & Radius:**
  - Outer cards & composer: `rounded-2xl` (`16px`), `1px solid #DFE3DC`, subtle shadow `0 4px 20px -4px rgba(20, 30, 27, 0.05)`.
  - Inner panels / dropzones / transcript items: `rounded-xl` (`12px`).
  - Language pills & status badges: `rounded-full`.

---

## 5. Screen-by-Screen Specifications

### Screen 1: Home (`/` — Source Composer)
- **Purpose:** Frictionless course creation from PDFs and YouTube transcripts in the user's chosen Indian language.
- **Layout:** Vertically centered hero (`max-w-2xl mx-auto`):
  - Serif Display Headline: *"Build a personalized video course in minutes"* (`text-4xl md:text-5xl text-center`).
  - Subtle Subtitle: *"Drop PDFs or add a YouTube link with transcript to learn in your mother tongue."*
  - **Single Composer Card (`#FFFFFF`, `rounded-2xl`, `border-[#DFE3DC]`):**
    1. **Drag-and-Drop Zone:** Dashed inner box (`border-dashed border-[#C4CCC0] rounded-xl min-h-[140px]`). Highlights with `#0F766E` border + `#E6F4F1/40` tint on drag-over.
    2. **`+` Attachment Trigger & Floating Popover:** Circular `+` button (`36px`, `#E6F4F1` bg, `#0F766E` icon). Clicking toggles a clean floating menu (`shadow-lg border-[#DFE3DC] rounded-xl`) with:
       - **`Upload Files`** — Opens OS file explorer (`accept=".pdf"`).
       - **`YouTube Link`** — Expands an inline URL input right inside the popover/composer (`https://youtube.com/watch?v=...` + `Add` button, plus optional *"Paste transcript manually"* fallback toggle).
    3. **Attached Source Chips:** Each uploaded PDF or added YouTube link renders as a removable pill (`bg-[#F5F6F2] border-[#DFE3DC] rounded-lg px-3 py-1.5 text-sm`).
    4. **Bottom Control Bar (`border-t border-[#DFE3DC] pt-3`):**
       - Left: **Searchable Language Dropdown** — Combobox button showing selected language (e.g., `தமிழ் Tamil ▾`). Clicking opens a clean dropdown with a top search input (`Search language...`) filtering all 10 Indian languages + English + Hinglish.
       - Right: Primary CTA **`Create Course`** (`bg-[#0F766E] hover:bg-[#115E59] text-white rounded-xl px-5 py-2.5 font-medium`).
  - **Generation Progress State:** Replaces/overlays the composer smoothly with step indicators (*Parsing PDF with Document AI → Fetching YouTube Transcript → Structuring Chapters & Visuals with Sarvam 105B → Generating Mother-Tongue Audio with Bulbul*).

---

### Screen 2: Courses Tab (`/courses`)
- **Purpose:** Clean, scannable library of created and pre-seeded courses.
- **Header Row:** Left: Serif `"Your Courses"` (`text-3xl`). Right: Search input (`"Search courses..."`, `w-64`, `rounded-xl`, `border-[#DFE3DC]`).
- **Grid:** `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`.
- **Course Card (`#FFFFFF`, `rounded-2xl`, `border-[#DFE3DC]`, `p-6`):**
  - Top row: Language pill (`bg-[#EEF1EB] text-[#141E1B] text-xs px-3 py-1 rounded-full`, e.g., `हिन्दी Hindi`).
  - Middle: Serif Course Title (`text-xl font-medium`), metadata line (`"4 Chapters • 12 Video Lessons"` in `#5C6B63`).
  - Progress Row: Thin `6px` rounded track (`bg-[#EEF1EB]`) with `#0F766E` fill (or `#15803D` at 100%) + right-aligned label (`75%`, `Completed 100%`, or amber `Not Started`).
  - Footer CTA: Text link (`text-[#0F766E] font-medium`, e.g., `"Open Studio →"`, `"Continue Ch. 2 →"`, `"Review →"`). Hover shifts card border to `#0F766E/50`.

---

### Screen 3: Course Roadmap (`/courses/[id]`)
- **Purpose:** Clear chapter-gated progression path before jumping into the studio or quiz.
- **Header:** `"← Back to Courses"` + Language Pill + Serif Course Title + Overall Progress Bar (`"1 of 4 Chapters Passed • 33%"`) + Source Pills.
- **Chapter Timeline:** Vertical stack connected by a `2px` `#DFE3DC` vertical rail on the left:
  - **Passed Chapter:** Green circle check (`#15803D`), `"Passed • 90%"` pill (`#DCFCE7`), `"Review Chapter →"` link.
  - **Active Unlocked Chapter:** Highlighted `border-[#0F766E]` card, `"Active"` pill, lesson count & current position, primary `#0F766E` `"Continue Lesson →"` button + secondary outline `"Take English Quiz"` button.
  - **Locked Chapter:** Subtle muted opacity (`opacity-75`), lock icon, `"Pass Chapter N Quiz (≥ 70%) to unlock"`.

---

### Screen 4: Video Lesson Studio (`/courses/[id]/lessons/[lessonId]`)
- **Purpose:** Core learning workspace modeled on **Scrimba** + **NotebookLM**, styled in **Option D**.
- **Studio Sub-Header:** Compact bar above the panes (`← Back to Roadmap | Course Title • Language | Chapter Title` on left; primary `#0F766E` `"Take English Quiz →"` on right).
- **3-Pane Workspace (Desktop `lg:grid-cols-[240px_1fr_320px] gap-4`):**
  1. **Left Pane — `Course Playlist`:** Collapsible chapter accordion showing lessons (`✓` completed, soft `#E6F4F1` highlight with speaker icon on active playing lesson, amber diamond `Quiz Checkpoint`, lock icons on locked chapters).
  2. **Center Pane — `Interactive Canvas` (Visual Stage):**
     - Crisp white stage (`#FFFFFF`, `border-[#DFE3DC]`, `rounded-2xl`) displaying the current scene's **Mother-Tongue Visual Template** (`flow_steps`, `timeline`, `hierarchy_tree`, `comparison_cards`, or `annotated_scene_card`).
     - **Scrimba Interaction:** Clicking any diagram block/node pauses playback (or inspects live) and displays a clean floating **Interactive Mode Inspector Popover** (`border-[#0F766E]/40 shadow-lg rounded-xl`) explaining that block in the learner's mother tongue + English technical term.
  3. **Right Pane — `Native Transcript (<Language>)`:**
     - Scrollable list of timestamped transcript segments (`00:00`, `00:35`, `01:10`, `01:50` in monospace `#5C6B63`).
     - Active segment gets `bg-[#E6F4F1]` + `3px` left border `#0F766E`. Clicking any segment seeks the video/audio directly to that scene.
- **Full-Width Bottom Timeline Scrubber (`#FFFFFF`, `border-[#DFE3DC]`, `rounded-2xl`, `px-4 py-3`):**
  - Left: Circular `#0F766E` Play/Pause button + monospace time (`01:12 / 02:30`).
  - Center: **Segmented Scrubber Track** showing scene blocks divided by clickable diamond checkpoints, ending with an amber **`◆ Quiz`** checkpoint pill (`bg-[#FEF3C7] text-[#D97706]`).
  - Right: Playback speed pill (`1x` / `1.25x` / `1.5x`) + `Bulbul Voice • <Language>` badge.

---

### Screen 5: English Chapter Gate Quiz & LLM Judgement (`/courses/[id]/chapters/[chapterId]/quiz`)
- **Purpose:** Verify comprehension in **English only** with multiple questions (MCQs + voice/text open-ended) and transparent LLM judgement.
- **Quiz Sub-Header:** `"← Back to Lesson | Chapter N Quiz (English Only) • Pass ≥ 70% to unlock Chapter N+1"` + right-aligned progress bar (`Question 4 of 4`).
- **2-Column Split (`grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6`):**
  - **Left Card — Active Question Workspace:**
    - Question stepper pills at top (`Q1 ✓`, `Q2 ✓`, `Q3 ✓`, `Q4 Active` in `#0F766E`).
    - Question type tag (`MULTIPLE CHOICE • ENGLISH` or `OPEN-ENDED CONCEPT CHECK • ENGLISH`).
    - For MCQs: Clean selectable option cards (`border-[#DFE3DC]`, active `border-[#0F766E] bg-[#E6F4F1]`).
    - For Open-Ended Questions:
      - Mode toggle (`Type Answer` | `Record Voice`).
      - Voice mode panel: `#0F766E` circular microphone button with subtle pulse ring when recording, live animated audio waveform bars, `00:18 / 00:30` monospace timer (30s REST STT cap), and editable **`Transcribed via Saaras:`** preview box below.
      - Submit Quiz button (`bg-[#0F766E]`).
  - **Right Card — `LLM Judgement` Panel:**
    - Serif heading `"LLM Judgement"`.
    - Result banner:
      - **Passed (`>= 70%`):** Soft green `#DCFCE7` card with `#15803D` `"85% • Passed!"` + `"Chapter N+1 Unlocked"` pill.
      - **Needs Review (`< 70%`):** Soft amber `#FEF3C7` card with `"58% • Needs Review"` + retry prompt.
    - **`WHAT YOU NAILED`:** Clean bullet list with `#15803D` check icons.
    - **`ONE THING TO SHARPEN`:** Warm amber callout (`bg-[#FEF3C7]/60 border-l-4 border-[#D97706]`).
    - Bottom CTA: **`Continue to Chapter N+1 →`** (`#0F766E`) or **`Review Lesson & Retry`**.

---

## 6. Responsive & Accessibility Checklist

- **Mobile / Tablet (`< 1024px`):**
  - Screen 4 (Lesson Studio) stacks vertically: `Interactive Canvas` -> `Bottom Timeline Bar` -> Tab switcher (`Native Transcript` | `Course Playlist`).
  - Screen 5 (Quiz) stacks `Quiz Card` above `LLM Judgement`.
- **Keyboard Shortcuts:**
  - `Esc` closes the `+` attachment popover and Language dropdown.
  - `Space` toggles Play/Pause in the Lesson Studio (when not typing in an input).
- **Motion:** Respect `@media (prefers-reduced-motion: reduce)` for waveform pulses and card transitions.
