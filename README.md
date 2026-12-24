# English Mastery — The Classroom Challenge

A cinematic, fully playable **3D educational quiz game** for the **CBSE Class 10 English**
syllabus (First Flight + Footprints Without Feet), built with React, TypeScript,
Tailwind CSS and React Three Fiber.

You are examined by **Mrs. Anushree Agrawal**, a virtual teacher seated in a realistic
3D classroom — sunlight, drifting dust, ceiling fans, swinging curtains, desks and a
chalkboard greeting.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run preview    # serve the production build
node smoke-test.mjs  # headless browser end-to-end walkthrough (writes screenshots/)
```

## What's inside

- **7-screen main menu** — Start Game, Select Difficulty, Chapter-wise Practice,
  Previous Year Questions, My Progress, Settings, Exit.
- **3 difficulties** — Easy (Foundation), Medium (Board Level), Hard (Examiner Mode).
- **5 game modes** — Full Exam (30 Q), Chapter-wise Practice, PYQ Challenge (year shown),
  Teacher Challenge (easy → hard ramp), Quick Revision (10 Q).
- **250+ original, syllabus-tagged questions** across all 28 prescribed selections
  (9 First Flight prose, 10 poems, 9 Footprints chapters) with difficulty tags,
  explanations and source references. PYQ-labelled items are verified board questions;
  everything else is honestly labelled as original board-style practice — never
  misattributed.
- **No repeats within a session**, chapter rotation so every chapter gets coverage
  over time.
- **Scoring** — +100/correct, streak bonuses, 7 achievements, rank by accuracy.
- **Results screen** — score, accuracy, rank, chapter-wise analysis, strongest/weakest
  chapters, Play Again / Review Mistakes / Practise Weak Chapters / Main Menu.
- **Teacher** — idle animation, blinking, gestures, lip-sync, mood reactions,
  welcome speech and per-question dialogue, with subtitles and optional
  Indian-English voice-over (browser `speechSynthesis`, en-IN).
- **Cinematic camera** — establishing, medium and close-up shots.
- **Audio** — Web Audio ambience, music and SFX with volume controls.
- **Settings** — graphics tiers (Low / Medium / High / Ultra), audio, subtitles,
  voice-over, syllabus session (2025-26 / 2026-27) and book scope.
- **Progress** — localStorage saves: stats, chapter map, achievements, difficulty
  accuracy.
- **Controls** — mouse, touch and keyboard (1-4 / A-D answers, Enter advances,
  Esc pauses).

## Architecture

```
src/
  data/      syllabus (28 chapters), question bank (251 questions), types
  game/      engine (round builder), store (zustand), scoring, achievements,
             progress (localStorage), audio (Web Audio), speech (TTS), dialogues
  scene/     Classroom, Teacher, CameraRig, SceneRoot, procedural textures
  ui/        all screens: menu, difficulty, chapters, HUD, results, review,
             settings, progress, pause, loading, overlays
  App.tsx    screen router + global input
```

## Verification

`smoke-test.mjs` drives a real headless Chromium through the entire loop —
menu → difficulty → full exam → pause → results → review → settings → progress →
chapter round — with **zero console errors**, capturing screenshots to `screenshots/`.
