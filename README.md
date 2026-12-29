# BodhaAI

> Turn any PDF or YouTube video into bite-sized, chapter-gated video courses with interactive mother-tongue visuals, synced native transcripts, and voice-graded quizzes.

Built for the **Sarvam Year-End Hackathon** (Dec 25–30, 2026) — **Resolution 04 · Learn a New Skill**.

---

## Demo Video

https://github.com/user-attachments/assets/ca986c19-2b53-4e88-9aba-188c2ce12f1e

- **Watch on Google Drive:** [bodha-ai-demo.mp4](https://drive.google.com/file/d/1QIuauEzVT1dg6b31snefDcuUZXlIh2Bd/view?usp=sharing)
- **Repository Copy:** [demo/bodha-ai-demo.mp4](./demo/bodha-ai-demo.mp4) *(voiceover powered by **Sarvam Bulbul v4 Flash**)*

---

## Overview

Learning complex topics like software engineering, finance, or school history from dense English PDFs and long YouTube lectures is often passive and overwhelming. **BodhaAI** ingests your study materials and generates structured, chapter-gated video courses in your chosen **Indian mother tongue**, complete with:

- **Minimal Source Composer (`/`):** Drag-and-drop PDFs or add YouTube links (with transcript extraction & manual fallback), pick from **10 Indian languages + Hinglish + English**, and generate a multi-chapter course.
- **Scrimba-Style 3-Pane Video Lesson Studio (`/courses/[id]/lessons/[lessonId]`):**
  - **Course Playlist** sidebar with chapter lock/unlock states.
  - **Interactive Visual Stage** featuring 5 subject-aware diagram templates (`flow_steps`, `timeline`, `hierarchy_tree`, `comparison_cards`, `annotated_scene_card`) rendered in `Noto Sans` regional fonts—click any block to pause and inspect its mother-tongue explanation.
  - **Synced Native Transcript** with click-to-seek timestamps and **Bulbul (`bulbul:v4-flash`)** audio narration.
- **Chapter Gate Quizzes & LLM Judgement (`/courses/[id]/chapters/[chapterId]/quiz`):**
  - Multiple-choice questions + open-ended concept checks answered via **typed text or spoken voice** (recorded in browser and transcribed by **Saaras v4** with chapter `keyterms` biasing).
  - **Sarvam 105B** evaluates answers against the rubric, explains *What You Nailed* and *One Thing to Sharpen*, and unlocks the next chapter on passing (`≥ 70%`).

---

## Sarvam AI Architecture

| Product | Model / Endpoint | Role in BodhaAI |
| :--- | :--- | :--- |
| **Document AI** | `sarvam-vision-v1` (`/doc-ai/v1/job/parse`) | Parses uploaded PDFs into clean structured Markdown |
| **Sarvam 105B** | `sarvam-105b` (`/v2/chat/completions`) | Generates course outlines, mother-tongue video scenes, visual specs, English quizzes, and rubric-based LLM judgements |
| **Bulbul** | `bulbul:v4-flash` (`/text-to-speech`) | Synthesizes natural mother-tongue audio narration per scene (cached locally as WAV) |
| **Saaras** | `saaras:v4` (`/speech-to-text`) | Transcribes spoken quiz answers with chapter-specific `keyterms` |

---

## Supported Indian Languages

All **10 Indian languages** below (plus Hinglish and Indian English) are wired end-to-end across course generation, regional `Noto Sans` UI rendering, and `Bulbul v4 Flash` narration:

`hi-IN` (Hindi) · `ta-IN` (Tamil) · `te-IN` (Telugu) · `bn-IN` (Bengali) · `mr-IN` (Marathi) · `gu-IN` (Gujarati) · `kn-IN` (Kannada) · `ml-IN` (Malayalam) · `pa-IN` (Punjabi) · `od-IN` (Odia) · Hinglish · `en-IN` (English)

---

## Local Setup

### Prerequisites
- **Node.js** `>= 20` (tested on `v24.14.0`)
- **ffmpeg** (optional, recommended for normalizing browser voice recordings to 16 kHz mono WAV)
- A **Sarvam AI API key** from [Indus Key Management](https://indus.sarvam.ai/key-management)

### 1. Install Dependencies
```bash
git clone git@github.com:srebalaji/bodha-ai.git
cd bodha-ai
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env.local
```
Set `SARVAM_API_KEY` in `.env.local` (or export it in your shell):
```env
SARVAM_API_KEY=your_sarvam_api_key_here
```

### 3. Run the App
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000). On first boot with an empty database, BodhaAI automatically seeds **3 showcase courses** (*Distributed Systems 101* in Hindi, *Indian History: 1857–1947* in Tamil, and *Personal Finance & SIP* in Telugu) under `/courses` so you can explore immediately.

### 4. Verification Commands
```bash
npm run typecheck          # TypeScript check
npm run build              # Production Next.js build
npm run verify:languages   # Verify all 10 Indian languages + Hinglish + English via Bulbul v4 Flash
```

---

## Tech Stack
- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Database:** SQLite (`better-sqlite3`, stored in `.data/bodha.db`)
- **AI SDK:** Official `sarvamai` npm SDK
