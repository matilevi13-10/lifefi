# Life-Fi 2.0 — Claude Prompt: Make the Prototype Interactive

**For:** Matias Levi — INST406, Group 1, Life-Fi 2.0
**Date:** 6 Dec 2026
**What this is:** turn the static Figma boards in this folder into a
working, clickable, interactive web prototype — three roles
(student / teacher / parent), 28 screens, smooth transitions,
a little bit of life, and as few bugs as possible.
**What this is not:** a production app. No backend, no real auth,
no real Google sign-in, no database. Demo data, local only.

---

## How to use this file

1. Give Claude Code the **whole folder** (or the ZIP of it), not
   just this prompt. Claude cannot see Muse's workspace, and the
   fonts, buddy images, photos and screen references are local
   files in this folder — it cannot fetch them from URLs.
2. Copy **only the block in §1** and paste it into Claude Code,
   with the folder attached.
3. Ask Claude to do §2–§6, then check it against §7 before you
   accept it.

**ZIP for Claude:** `Life-Fi_Interactive_Prototype_Kit.zip` — prompt,
tokens, screen inventory, motion skill, fonts, buddies, photos,
28 screen slices, 9 original boards, and the icon redesign brief.
Unzip it, give Claude Code the whole folder.

---

## 1. PASTE-READY PROMPT — copy from here

```
You are building an interactive web prototype of Life-Fi 2.0 — a
5th-grade science app that connects students, teachers, and
families in Prince George's County. This folder contains everything
you need. Use ONLY the local files in this folder. Do not download
fonts, images, or assets from the internet — they are already here.
Do not fetch URLs. Do not invent new screens, new copy, or new
features.

WHAT YOU ARE BUILDING
A clickable prototype of the 28 screens in screens-inventory.md:
3 onboarding, 12 student (Chromebook 1280x800), 6 teacher
(desktop 1440x900), 7 parent (phone 390x844). The full screen list,
every interaction, and the exact copy are in screens-inventory.md —
read it first, then look at references/screens/ (one image per
screen) and references/boards/ (the original boards).

THE APP, IN ONE SENTENCE
Jaiden (Grade 5, Room 112, Mr. West's class) is on Lesson 2,
"Planets & their rings" (Step 3 of 6, Question 3 of 5); his mom
Milly follows along on her phone; Mr. West runs the class from
his desktop. One shared demo store connects the three roles:
if Jaiden taps "Ask for help", Mr. West's Help requests count
goes up; if Milly finishes the flashlight experiment, the
attendance shows "kit done".

TECH STACK — KEEP IT SIMPLE, PIN THESE VERSIONS
- Vite + React + TypeScript. Tailwind CSS for styling.
- framer-motion for page transitions and drag (see skills/motion.md).
- No backend. No router library needed — a small state machine
  (role + screen + lesson state) is enough and has fewer failure
  modes than a router. If you use react-router, justify it in the
  build report; the default is no router.
- No other animation library. No GSAP, no animate.css.
- `npm run dev` and `npm run build` must both pass with zero
  errors and zero warnings that you have not explained.
- Fonts: self-hosted from fonts/ — Fredoka (display) and Lexend
  (body). See fonts/README.md for the @font-face code. No Google
  Fonts CDN; the prototype must work offline in a classroom.

DESIGN — FOLLOW THE BOARDS EXACTLY
- Tokens are in design-tokens.css / design-tokens.json. Use them
  as CSS variables. Do not invent colours.
  Brand: forest #233D00, green #457A00, leaf #6CB33F, mint #D9F4CD,
  sage #F3F6EC, cream #FFFFF9.
  Topic accents: space #5B4FD9, life #0F9D84, earth #C96A2B,
  matter #E0457B, sun #FFC93C.
  Feedback: success #2E8B1E, amber #9A6412, amberLine #F2C35B,
  danger #C8353E (destructive actions only — never for a wrong answer).
  Type: Fredoka for display/headings, Lexend for everything you read.
  Display 44, H1 32, H2 24, Body 16-18, Small 13.
- Radius: cards 16px, panels 20px, pills full. (The polish pass
  made corners ~25% less round; pills and circles stay round.)
- Buddies: images/buddies/ — Sprout (locked Option A), Nova,
  Pebble, Bubbles, Zap, Drop. One species and one colour per buddy.
  Use the files as square tiles (512x512, white background) inside
  rounded cards / circles with a white fill — do NOT stretch them,
  do NOT recolour them, do NOT use the old fruit/blob icons.
  The full character brief is in references/
  LIFE-FI_Icon_Redesign_Brief_for_Claude.pdf.
- Photos: images/photos/ — saturn.jpg (question + replays),
  topic-space-nebula.jpg / topic-ecosystems.jpg /
  topic-earth-systems.jpg (topic cards), mission-hero-astronaut.jpg
  (mission card), lessons-hero-nebula.jpg (Lessons hero).
  These were cropped from the boards — they are the team's images,
  use them as-is. The Matter topic card has no photo on the board:
  pink panel with atom + flask icons, keep it that way.
- Avatars of people (Mr. West, Milly, students): the boards show
  small round photo avatars. Use coloured initials in a circle
  (e.g. "BW" on forest green) — do NOT invent faces or fetch
  stock photos of people.

BUILD ORDER — DO IT IN THIS ORDER, DO NOT SKIP AHEAD
1. Tokens + fonts + app shell. One shell per device size:
   student 1280x800, teacher 1440x900, parent 390x844.
   The shell must never overflow at its target size — check
   every screen at its exact size, not just at your monitor size.
2. Shared store + seeded demo data (one store for all three roles,
   persisted in localStorage, with a "Reset demo" in Settings).
   Seed: Jaiden, Mr. West, Milly, the 24-student roster, Lesson 2
   at Step 3 of 6 / Question 3 of 5, help requests (Jaiden + Ayesha
   waiting, Marcus + Mia resolved), messages (Milly thread), class
   progress (Q1 88%, Q2 71%, Q3 58%, Q4 66%, Q5 75%).
3. Onboarding (o01-o03) + role switcher. The class code is
   WEST-5-7KQ; accept it (and accept any 6 characters, with a
   gentle hint if it is not the demo code — never hard-block a
   reviewer). Google sign-in buttons are demo: show a toast
   "Demo sign-in — you're in as Jaiden / Mr. West", no real auth.
4. Student lesson loop (s01, s02, s03, s04, s05, s06, s07, s08,
   s09, s10) — this is the heart of the demo, build it first
   and make it flawless before touching teacher or parent.
   - Q3: select an answer → Check answer → amber "So close"
     (Jupiter) with Try again, or green "You got it, Jaiden!"
     (Saturn) with Next question. Attempt counter: "You tried
     again twice — like a real scientist." on the Mission
     complete screen must reflect the real count.
   - Sorting game: drag planet chips into Has rings / No rings.
     Must work with mouse drag AND with tap-to-select-then-tap-a-box
     (Chromebooks have trackpads and touchscreens; drag-only
     excludes people). Check my sort is disabled until all 8
     are sorted. Correct: Has rings = Saturn, Jupiter, Uranus,
     Neptune. No rings = Mercury, Venus, Earth, Mars.
   - Ask for help modal: choosing a reason + Send to Mr. West
     sends it (toast + teacher count goes up). Keep trying
     closes the modal and returns to the question.
   - Mission complete: confetti ONCE, then the feel check
     (Still curious / Getting it / I could teach it!) and
     Try it at home. Next goes to "Shadows on the move" intro
     (a simple "coming next in the prototype" state is fine —
     say so on the screen, do not fake a whole lesson).
5. Student journal + settings (s11, s12) — and settings must
   ACTUALLY work: Read aloud toggles speech on Listen buttons,
   text size scales the app, Easy-read spacing changes line
   height, Calm mode reduces motion and turns confetti off,
   Sound effects toggles the soft pop, High contrast darkens
   text. Test each one; a setting that does nothing is a bug.
6. Teacher (t01-t06): Today, Attendance, Class progress,
   Help requests, Messages, Class board. Transition cues fired
   from t01 update the class board (t06) bar text and timer.
   "Show on class board" from t03 opens t06 with Q3 highlighted.
   Sending a hint / quick reply marks the request resolved
   and shows it as resolved everywhere.
7. Parent (p01-p07): join, home, absent kit, flashlight
   experiment (steps + "We did it! Tell Mr. West" — which
   marks the kit done and adds a message to the teacher thread),
   learning, messages (Ver en español actually translates
   the thread — swap the strings, do not just change the label),
   replays (fake player: play animates progress + moments;
   tapping a moment seeks to it).
8. Polish pass (see §5 below) + QA (see §6).

MOTION — "ALIVE, NOT BUSY" (full spec in skills/motion.md)
- Page transitions: 200-240 ms, fade + translateY 8 px,
  cubic-bezier(0.22, 1, 0.36, 1). The top bar / sidebar /
  bottom nav persist — they must NOT re-mount or re-animate.
  Use AnimatePresence mode="wait" so two screens are never
  mounted at once.
- Micro: button press scale 0.97 (120 ms), card hover lift
  2 px (desktop only), progress bars animate width 400 ms.
- Life: buddies idle-bob gently (3 s loop, translateY -3 px);
  Sprout waves once when a lesson starts and on mission
  complete; the skills garden grows when a unit completes;
  the class board clean-up timer counts down in real time.
- Listen buttons: use speechSynthesis when available, with a
  visible "reading" state. If unavailable, toast "Read-aloud
  isn't available on this device" — never silently do nothing.
- Respect prefers-reduced-motion: all durations 0, no confetti,
  no bob. Calm mode in Settings does the same.
- Animate only transform and opacity (progress bars excepted).
  Never animate width/height/top/left/margin. No animation
  may block input — a tap during a transition must work.

HARD RULES — FROM THE FOUNDATIONS BOARD, NON-NEGOTIABLE
- No points, leaderboards, badges, or streaks. Progress is
  personal ("I can…" statements, a growing skills garden),
  never a race. Do not add them "for engagement".
- Wrong answers are amber, never red. Red is for destructive
  actions only.
- Every lesson opens with a one-sentence mission so kids know
  what "done" looks like before they start.
- "Listen" on every screen. Adjustable text size, easy-read
  spacing, tap/drag/choose interactions. 44px+ targets,
  nothing important on the bottom edge where kids tap by
  accident. Keyboard navigable, visible focus, screen-reader
  labels on icon-only buttons.
- No lorem ipsum, no placeholder copy, no dead buttons.
  Every button does something real or is visibly disabled.
  If a control on a board has no destination on any board,
  make it do the closest honest thing and note it in the
  build report — do not leave it dead.

REPORT BACK (plain text, in your final message):
- What you built, in build order, and what you did NOT build
  (and why — e.g. "Shadows on the move" is an intro-only state).
- The exact commands: how to run it (npm install, npm run dev)
  and how to build it (npm run build), and the URL/port.
- Every place where the boards were ambiguous and what you
  chose (e.g. avatar initials, the "coming next" state).
- The QA results from §6: which checks passed, which failed,
  and what you did about the failures.
- Anything you could not do and why.
```

---

## 2. What Claude should actually do, step by step

1. **Read first, code second.** `screens-inventory.md` (all 28
   screens + shared rules), `references/boards/Foundations_board.png`
   (design language), `references/boards/06___Process_log...png`
   (how the team got here — the 5 steps, and why each decision
   was made), `skills/motion.md`, `fonts/README.md`.
   Look at every screen in `references/screens/` before building it.
2. **Scaffold** Vite + React + TypeScript + Tailwind + framer-motion,
   pinned versions. Copy `design-tokens.css` in as the token source
   (do not re-type the hex values — use the file). Copy `fonts/`,
   `images/buddies/`, `images/photos/` into `public/`.
3. **Build in the order in §1** (shell → store → onboarding →
   student lesson loop → journal/settings → teacher → parent →
   polish → QA). Do not build all 28 screens as static pages
   first and wire them up later — build one flow working, then
   the next. A half-wired prototype is worse than a smaller
   working one.
4. **Cross-role wiring is the demo.** The shared store is not
   optional: student help → teacher count; parent experiment →
   attendance "kit done"; teacher hint → student sees it (a
   toast on the student's question screen: "Mr. West sent a
   hint — look at the picture again").
5. **Polish pass** (§5), then **QA** (§6), then the build report.
   Fix what QA finds; do not ship with known failures listed
   as "known issues" unless you have tried to fix them and
   can say what you tried.

---

## 3. References — what is in this folder

| Path | What it is | Use it for |
|---|---|---|
| `00-Claude-Prompt-...md` | This file | The prompt + build order + rules |
| `README_GIVE_THIS_TO_CLAUDE.md` | Handover note | How to give the folder to Claude |
| `design-tokens.css` / `.json` | Exact tokens | Colours, type, radii, motion timings |
| `screens-inventory.md` | 28 screens, copy, interactions | The spec — read it first |
| `skills/motion.md` | Motion skill | Every animation decision |
| `fonts/` | Fredoka + Lexend (OFL) | Self-hosted fonts, see README |
| `images/buddies/` | 6 buddies, 512×512 PNG | Sprout (locked A), Nova, Pebble, Bubbles, Zap, Drop |
| `images/photos/` | 6 photos cropped from the boards | Saturn, 3 topic photos, mission hero, nebula hero |
| `references/screens/` | 28 single-screen images | One per screen, named o01–p07 |
| `references/boards/` | 9 original boards | Onboarding, Student, Teacher, Parent, Buddies, Process log, Foundations, Lesson top bar, Teacher sidebar |
| `references/LIFE-FI_Icon_Redesign_Brief_for_Claude.pdf` | Character brief (9 pp) | Why each buddy is the species it is; Sprout Option A is locked |

**Buddies — locked, do not redesign:** Sprout = seedling
sproutling (leaf ears, root feet, watering can, green) · Nova =
firefly (purple/blue, star antennae, wings, holding a star) ·
Pebble = tortoise with a geode shell (brown, round glasses,
magnifying glass) · Bubbles = axolotl (teal, pink gills, bubbles) ·
Zap = hummingbird (yellow, lightning bolt, fast wings) · Drop =
tadpole (pink/red, blue water drop on its head, long tail).
Each has its own face, prop and personality. The board
`05___Explorer_buddies...png` shows Sprout A locked as the
style anchor and the full cast.

**Design principles (Foundations board, §Research → design
decisions — these are the critique defence, keep them visible
in the build):** 1 Progress is personal, never a race · 2
Mistakes are encouraged (amber, with a visual hint) · 3 Show
the goal first (one-sentence mission) · 4 Many ways in (UDL:
Listen everywhere, adjustable text, tap/drag/choose) ·
5 Choice, mastery, belonging · 6 Families as science partners
(absence kits + 10-min kitchen experiments) · 7 Micro-cues for
transitions (one-tap cues to the class board) · 8 Big targets,
steady navigation (44px+, same top nav everywhere, nothing
important on the bottom edge).

---

## 4. Files in this folder — verified

### Fonts — self-hosted, OFL
- `fonts/Fredoka-Variable.ttf` — 156 KB, TrueType, variable
  weight 300–700. Display font.
- `fonts/Lexend-Variable.ttf` — 172 KB, TrueType, variable
  weight 100–900. Body font.
- Both downloaded from google/fonts on GitHub, 6 Dec 2026,
  verified by file type. Licence: SIL OFL 1.1 (see fonts/README.md).

### Buddies — cropped from the cast board, verified by eye
- `images/buddies/sprout.png` — Sprout Option A, locked anchor.
  512×512. Leaf ears, root feet, watering can.
- `images/buddies/nova.png`, `pebble.png`, `bubbles.png`,
  `zap.png`, `drop.png` — 512×512 each, cropped from the
  cast row of board 05 (tile boxes detected, not hand-guessed).
  White background, square tiles — use inside rounded cards /
  circles with a white fill. The tile corners are slightly
  rounded, so a few dark corner pixels can show at the very
  edge: mask with `border-radius` / `overflow: hidden` in CSS,
  do not re-crop.

### Photos — cropped from the student board, verified by eye
- `images/photos/saturn.jpg` — 395×383. Saturn on black, no
  UI chrome in the crop (the "Look closely at the picture"
  pill was cropped out).
- `images/photos/topic-space-nebula.jpg` — 270×120, nebula.
- `images/photos/topic-ecosystems.jpg` — 270×120, animals.
- `images/photos/topic-earth-systems.jpg` — 267×120, rock strata.
- `images/photos/mission-hero-astronaut.jpg` — 208×220,
  astronaut + rocket + moon + UFO + Earth (the right edge was
  checked pixel by pixel — the crop ends where the illustration
  ends, no green card padding, no white card edge).
- `images/photos/lessons-hero-nebula.jpg` — 360×100, nebula
  (the "← All topics" text was cropped out).
- Note: these are the team's own board images, cropped for
  reuse. They are low-resolution by design (they were small
  on the boards) — use them at the sizes on the boards or
  smaller, never blown up full-screen, or they will look soft.
  If a photo looks soft at its display size, say so in the
  build report instead of upscaling it and pretending it is sharp.

### Screens — 28 slices, cut from the boards by grid
- `references/screens/` — o01–o03, s01–s12, t01–t06, p01–p07.
  Cut by the boards' own grid (student 4×3 at 1280×800,
  teacher 3×2 at 1176×900 + class board 1392×536, parent
  7 phones detected, onboarding 3 at 1280×800). Each slice
  was spot-checked by eye (Explore home, Saturn question).
  Count: 28, matching the process log ("28 screens").

### Boards — the 9 originals, as uploaded 6 Dec 2026
- `references/boards/01___Onboarding__web.png` (4200×1100),
  `02___Student_app__Chromebook_1280_800.png` (5600×3060),
  `03___Teacher_app__Desktop_1440_900.png` (4640×2260),
  `04___Parent_app__Phone_390_844.png` (3400×1120),
  `05___Explorer_buddies...png` (3040×2174),
  `06___Process_log...png` (1880×2573),
  `Foundations_board.png` (1720×1948),
  `Lesson_top_bar.png` (1328×316),
  `Teacher_sidebar.png` (1800×948).

---

## 5. Polish pass — do this before QA, not after

(From the team's own process log, step 4 — "Polish pass".)

1. **Overflow check.** Every screen at its exact target size
   (1280×800 / 1440×900 / 390×844). Zero horizontal scroll,
   zero clipped text, zero overlapping elements. Fix until
   the check finds zero — do not leave a known overflow.
2. **Corners.** Cards 16px, panels 20px, pills/circles round.
   If a corner looks too round for a 10–11-year-old, it is
   probably a leftover from the first pass — set it to the token.
3. **Copy trim.** If text wraps to a third line or gets cut,
   shorten it the way the team did: icon + short label, numbers
   over sentences, details only where people act on them. Do
   not shrink the font below the token sizes to make text fit.
4. **Avatars.** Round avatars are centred on the buddy's face,
   not on the whole image (props and tails pull the face
   off-centre). White fill + thin outline so avatars stay
   crisp on grey rows. For people, initials in a coloured circle.
5. **Consistency sweep.** Same top nav on every student screen,
   same sidebar on every teacher screen, same bottom nav on
   every parent screen. Same button styles, same empty states,
   same toast style. One component per pattern — if you find
   two different "primary button" styles, merge them.

---

## 6. QA checklist — for Claude, before it reports "done"

Run every check. A check that was not run is a fail.

- [ ] `npm run build` passes, zero errors, zero unexplained warnings
- [ ] `npm run dev` starts, no console errors on any screen
- [ ] All 28 screens reachable by clicking (no URL hacking needed
      to find one) — walk the flows in screens-inventory.md
- [ ] Student: full lesson loop works — Q3 wrong → Try again →
      Q3 correct → sorting game → mission complete, attempt
      count is real
- [ ] Sorting game works with drag AND with tap-select + tap-box
- [ ] Ask for help sends, teacher count goes 2 → 3, toast appears
- [ ] Teacher: firing a transition cue updates the class board
- [ ] Parent: flashlight experiment completes, attendance shows
      "kit done", teacher thread gets the message
- [ ] Parent: "Ver en español" actually translates the thread
- [ ] Settings each do something visible (read-aloud, text size,
      spacing, calm mode, sound, contrast, language)
- [ ] Every screen at its exact device size: no overflow, no
      clipped text, no overlap
- [ ] 44px+ targets; keyboard tab reaches every control; focus
      is visible; icon-only buttons have labels
- [ ] Reduced motion on: no confetti, no bob, transitions instant
- [ ] No lorem ipsum, no dead buttons, no console errors, no
      network requests for fonts/images (everything is local)
- [ ] Copy matches the boards (spot-check Q3, the mission,
      the feedback lines, the teacher stats)

If a check fails, fix it and re-run the list. If you cannot fix
it, say exactly what you tried and what is still failing — do
not list it as a "known issue" with no attempt behind it.

---

## 7. If Claude's first version is wrong — follow-up prompts

Copy/paste these as needed, one at a time:

**Transitions feel jumpy / screens flash:**
> The page transitions are flashing / jumping. Check skills/motion.md
> again: 200-240 ms, fade + translateY 8 px only, AnimatePresence
> mode="wait", and the top bar / sidebar / bottom nav must persist
> and never re-mount. Show me which component is re-mounting.

**Something overflows / text is clipped:**
> [Screen name] overflows at [1280x800 / 1440x900 / 390x844].
> Run the overflow check from §5 on every screen, fix the layout
> (do not shrink the font below the token size), and re-run it.

**A button does nothing:**
> [Button label] on [screen] does nothing when I tap it. Every
> button must do something real or be visibly disabled. Wire it
> to the closest honest action from screens-inventory.md and
> tell me what you chose.

**The app feels dead / flat:**
> It reads as static screens, not a living app. Add life only
> where skills/motion.md allows it: buddy idle bob, Sprout's
> wave on lesson start and mission complete, the garden growing,
> the class board timer counting down. Do not add a splash
> screen, parallax, or auto-playing video.

**Teacher and parent don't reflect what the student did:**
> The three roles are not sharing one store. Sending "Ask for
> help" must raise the teacher's count, and completing the
> flashlight experiment must show "kit done" on attendance.
> Wire the shared store from §1 step 2 and prove it with the
> QA checks in §6.

**Wrong answers show red:**
> Wrong answers must be amber, never red. Red is for destructive
> actions only. Change the feedback state to --amber / --success
> and check every question screen.

---

*Sources checked 6 Dec 2026: the 9 boards Mati uploaded, the
Life-Fi icon redesign brief (30 Nov 2026), and the team's
process log (30 Nov – 2 Dec 2026). Fonts are Google Fonts OFL.
Buddies and photos are the team's own board images, cropped
for reuse in this prototype. No new assets were bought or
generated; nothing in this kit was invented.*
