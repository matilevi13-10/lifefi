# Give this whole folder to Claude Code — do not send links

**What this is:** everything Claude Code needs to turn the
Life-Fi 2.0 Figma boards into a working, clickable, interactive
web prototype — as real local files, not URLs. Claude cannot see
Muse's workspace, and it cannot fetch the fonts, buddies, photos
or screen references from URLs, so give it this folder (or the
ZIP of it) and tell it to use the files inside it.

## How to hand it to Claude Code

1. Unzip `Life-Fi_Interactive_Prototype_Kit.zip` on your Mac.
2. Give Claude Code the whole unzipped folder, or point it at
   the extracted folder on your Mac. Do not paste the prompt
   alone — the fonts, buddies, photos and screen images have
   to go with it.
3. Tell Claude Code: "Use only the local files in this folder.
   Read screens-inventory.md first. The prompt is in
   00-Claude-Prompt-Life-Fi-Interactive-Prototype.md."
4. When Claude Code asks which stack to use, the prompt already
   answers it: Vite + React + TypeScript + Tailwind +
   framer-motion, pinned versions, no backend, localStorage.

## What is inside

- `00-Claude-Prompt-Life-Fi-Interactive-Prototype.md` — the
  paste-ready prompt, build order, hard rules, polish pass,
  QA checklist and follow-up prompts.
- `README_GIVE_THIS_TO_CLAUDE.md` — this file.
- `design-tokens.css` + `design-tokens.json` — the exact
  colours, type scale, radii and motion timings from the
  Foundations board.
- `screens-inventory.md` — all 28 screens, with the exact
  copy and every interaction, plus the shared rules
  (one store across roles, localStorage, no dead buttons,
  no leaderboards, amber not red).
- `skills/motion.md` — the animation skill: timings, easing,
  continuity, feedback, performance, and the "little bit of
  life" (buddy bob, Sprout's wave, garden growing, class
  board timer, read-aloud).
- `fonts/` — Fredoka + Lexend, variable TTFs, SIL OFL.
  Self-hosted; the prototype must work offline.
- `images/buddies/` — the 6 locked buddies (Sprout A, Nova,
  Pebble, Bubbles, Zap, Drop), 512×512 PNGs cropped from
  the cast board.
- `images/photos/` — 6 photos cropped from the boards
  (Saturn, 3 topic photos, mission hero, nebula hero).
- `references/screens/` — 28 single-screen images, one per
  screen (o01–o03, s01–s12, t01–t06, p01–p07).
- `references/boards/` — the 9 original boards as uploaded.
- `references/LIFE-FI_Icon_Redesign_Brief_for_Claude.pdf` —
  the 9-page character brief; Sprout Option A is locked.

## The demo, in one line

Jaiden is on Lesson 2, "Planets & their rings" (Step 3 of 6,
Question 3 of 5); Milly follows on her phone; Mr. West runs
the class from his desktop — and the three roles share one
store, so what Jaiden does shows up for Mr. West and Milly.

## What Claude must NOT do

- No points, leaderboards, badges or streaks.
- No red for wrong answers (amber, always).
- No new screens, features or copy beyond the boards.
- No real auth, no backend, no network fonts/images.
- No redesigning the buddies — Sprout Option A is locked.

## Licence / ownership

- Fonts: Google Fonts, SIL OFL 1.1.
- Buddies, photos, boards: the Life-Fi team's own work,
  cropped from the boards for reuse in this prototype.
- The prototype is a class project demo (INST406, Group 1).
