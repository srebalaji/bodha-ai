# BodhaAI

> Turn any PDF or YouTube video into bite-sized, chapter-gated courses with visual diagrams and voice/text quizzes in your Indian mother tongue.

Built for the **Sarvam Year-End Hackathon** (Dec 25–30, 2026) — **Resolution 04 · Learn a New Skill**.

---

## Overview

Learning complex topics like software engineering, finance, or school subjects from dense English PDFs and long YouTube lectures is often passive and overwhelming. **BodhaAI** transforms source materials into structured, bite-sized courses tailored to the learner's chosen Indian language, complete with visual SVG diagrams and interactive chapter-gated quizzes where learners can answer in **text or voice**.

---

## Key Features

- **Multi-Source Course Generation:** Upload PDFs or provide YouTube links (with transcript/audio fallback) to generate a structured multi-chapter course.
- **Learn in Your Mother Tongue:** Courses, bite-sized lessons, diagram labels, and quizzes are generated in the user's chosen language across Sarvam's supported Indian languages (`hi-IN`, `bn-IN`, `ta-IN`, `te-IN`, `gu-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `pa-IN`, `od-IN`, `en-IN`, plus natural Hinglish).
- **Chapter-Gated Progression:** Each course is broken into sequential chapters with short, focused lessons. Learners pass each chapter's quiz to unlock the next.
- **Subject-Aware SVG Diagrams:** Structured visual templates (timelines for history, flow steps and architectures for software engineering, comparison cards and charts for finance) rendered cleanly in regional scripts.
- **Text & Voice Quizzes:** Every chapter gate combines multiple-choice questions with open-ended concept checks that can be answered via typed text or spoken audio in the learner's comfort language.

---

## Sarvam AI Stack

- **Document AI (`sarvam-vision-v1`)** — Parses uploaded PDFs and study materials into structured text and tables.
- **Sarvam 105B (`sarvam-105b`)** — Generates chapter syllabi, bite-sized lessons, structured SVG diagram data, MCQs, and evaluates text/spoken quiz answers in the target language.
- **Saaras (`saaras:v4`)** — Transcribes spoken quiz answers (including code-mixed Indian speech) and lecture/video audio.
- **Bulbul (`bulbul:v4-flash`)** *(planned)* — Narrates bite-sized lessons in the learner's chosen Indian language.

---

## Status

Initial repository setup (`Day 1` — Dec 25, 2026). Core application scaffolding and Sarvam API integration coming next.
