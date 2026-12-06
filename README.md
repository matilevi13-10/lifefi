# Life-Fi 2.0: interactive prototype

This is a clickable prototype of Life-Fi 2.0, a 5th-grade science app for students, teachers and families. It was made for INST406, Group 1. It covers 3 roles and the 28 screens from the boards, with one shared demo store. Everything runs offline: there is no backend, the fonts and images are served from this folder, and data lives in `localStorage`.

The source kit (boards, tokens, fonts, buddies, photos, screen slices and the build prompt) is in `kit/`.

## Run it

```bash
npm install
npm run dev      # → http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the built dist/ (http://localhost:4173)
```

Stack, with pinned versions: Vite 8.4.1, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.5, framer-motion 15.0.1 and lucide-react 1.88.0 (icons only). There's no router. A small state machine (role + screen per role) lives in `src/store.ts`.

## How to demo it

The dark bar above the device switches roles: **Start · Student · Teacher · Parent**. It also has **View at 100% / Fit to window** and **Reset demo**. Each role keeps its own place. The device frame is always rendered at its exact size (1280×800, 1440×900 or 390×844) and scaled to fit the window.

The demo's cause and effect, all through one shared store:

| Do this… | …and see this |
|---|---|
| Student: **Ask for help → Send to Mr. West** | Teacher's help count goes 2 → 3, and a "New help request" toast with **View** appears when you switch to Teacher |
| Teacher: **Send a hint** on Jaiden's request | It's resolved everywhere; Jaiden gets a toast saying "Mr. West sent a hint — look at the picture again" and the hint ring appears on Saturn |
| Teacher: a quick reply, **I'm walking over**, or **Turn on read-aloud for Jaiden** | Jaiden sees it as a toast; read-aloud is switched on in his settings |
| Teacher: a **transition cue** (e.g. Brain break) | The class board bar changes text and starts a real countdown, then turns amber at 0:00 |
| Teacher: Class progress → **Show on class board** | The class board opens with Q3 and the Jupiter mix-up highlighted |
| Parent: Learning → **Dec 2** → Start experiment → **We did it! Tell Mr. West** | Attendance shows "kit done" (parent calendar and teacher attendance), and Mr. West's thread gets the message |
| Parent: Home → Paper-plate ring model **Start → We did it!** | Jaiden's journal changes to "Done with family" |
| Student: Journal → **Add a question** with Share on | It appears on the class board's Wonder Wall |
| Student: finish the mission | Space & Stars becomes 4 of 6, the garden pot grows, and the teacher sees "15 / 24 explored L2" |
| Parent or teacher: send a message | It shows up in the other side's thread |

## Build report

### What was built, in build order
1. **Tokens, fonts and shells.** `kit/design-tokens.css` is copied in as-is and mapped into Tailwind. Fredoka and Lexend are self-hosted. There's one shell per device. The top nav, lesson bar, teacher sidebar and parent bottom nav sit outside the page transition, so they never re-mount.
2. **Shared store and seed data.** Jaiden, Mr. West, Milly, the 24-student roster, Lesson 2 at Step 3 / Q3, the help requests (Jaiden and Ayesha waiting, Marcus and Mia resolved), the Milly thread, and class progress at 88 / 71 / 58 / 66 / 75 %. It's persisted in `localStorage`, synced across browser tabs, and has **Reset demo**.
3. **Onboarding (o01–o03).** The role switcher, class code and teacher sign-in. Google buttons show a "Demo sign-in" toast.
4. **Student lesson loop (s01–s10).** Q3 shows amber "So close" or green "You got it". The sorting game works by mouse drag and by tap-a-planet-then-tap-a-box. Check my sort is disabled until all 8 are sorted. Then the help modal, and Mission complete with confetti once and a real attempt count.
5. **Journal and settings (s11, s12).** Every setting has a visible effect (see QA).
6. **Teacher (t01–t06).**
7. **Parent (p01–p07).**
8. **Polish pass and QA.**

### Not built, on purpose
- **"Shadows on the move" and "Day, night & seasons"** open an honest "Coming next in the prototype" screen, with Replay Lesson 2. There is no fake lesson.
- **Question 5 "Explain it to Sprout"** has no board screen. After a correct sort, **Finish mission** goes straight to Mission complete. Q5 still appears in the teacher's insights, as on the board.
- **Topics other than Space & Stars**, the Lesson 1 replay, and the Fri/Thu parent replays show a toast saying they aren't in the prototype.

### Where the boards were ambiguous, and what I chose
- **People avatars.** Mr. West, Milly and the families use coloured initials (BW, MM…). No faces were invented. Students use their buddies, as the teacher boards do.
- **Class code.** The student board shows 6 boxes ("MRW5I_") while the prompt names `WEST-5-7KQ`. Any 6 characters are accepted on o02, with a gentle hint if it isn't `MRW5IK`. `WEST-5-7KQ` is the family code on p01, and anything is accepted there too.
- **s01 step count.** I used "Step 2 of 2", as on the board; the inventory says 3 of 3.
- **Buddy colour dots.** Buddies are locked and can't be recoloured, so the dot colours the explorer card and the avatar ring instead.
- **Lesson start.** The intro shows "Step 1 of 6", but Jaiden is at Step 3. **Start mission** resumes at Question 3 and shows a toast saying so.
- **Attempt counter.** It's seeded at 1, because the teacher board says "Tried Jupiter once". It counts every *Try again*, on Q3 and on the sort. The board's demo path (one more Jupiter, then Saturn) gives "You tried again twice".
- **Wrong answer for Mars.** Only Jupiter's copy is on the board. Mars reuses the same pattern: "Mars doesn't have rings at all. Look at the picture again…"
- **New copy that had to exist.** Each new piece was kept short and in the boards' voice:
  - the 5 transition cue sub-lines (only Clean-up's is on the board)
  - the sorting feedback lines
  - the paper-plate ring model steps (the board names the experiment but not its steps)
  - the "We did it!" messages to Mr. West, in EN and ES
  - Spanish versions of the seeded messages
  - the Carlos, Priya and Class update thread bodies (the board only shows their previews)
  - 15 roster names (the board only shows 9 of 24)
- **Calendar.** I kept the board's grid (Mon 1 … Fri 12) even though p03 says "Tuesday, Dec 1".
- **Board inconsistencies.** "1 students" on the class board is written "1 student". Request times on t01 and t04 differ on the boards; Ayesha is shown as "4 min" on both.
- **Class board.** It's full-screen with no sidebar, like the board, and has a **Back to Today** button so it isn't a dead end.
- **Closest honest action for controls with no destination on any board.** Each one shows a toast saying what's demo-only:
  - Language pickers on o01 and s12
  - Forgot password
  - Voice note (mic)
  - Attach / photo
  - Child switcher
  - Mia's "Message family"
  - Check in
  - Lesson tabs 1, 3, 4 and 5 (these show an empty state)
- **Real actions behind board controls:**
  - Export for MSA prep downloads a real CSV.
  - The bell opens Help requests (teacher) or Messages (parent).
  - Search filters the attendance roster.
  - New opens the Class update thread.
- **Typed messages and Ver en español.** Typed messages can't be translated offline, so they show "(typed message — not translated)". Everything else in the thread really switches language.
- **Drag inside a scaled frame.** The sorting game uses pointer events, with deltas divided by the frame's scale. framer-motion's built-in drag drifts when the device is scaled to fit the window. framer-motion still drives the snap-in spring, the page transitions, the toasts and the modal.
- **Soft photos.** The kit's photos are small crops. The Lessons nebula hero (360×100 shown at 440×170) and the Saturn question photo (395×383 shown at 470×440) are at their board sizes, which is a little larger than the files, so they look slightly soft.
- **Bundle size.** It's one 524 kB bundle (161 kB gzip). I raised Vite's chunk warning to 800 kB on purpose: one file is simplest for offline classroom use.

### QA results
- `npm run build`: passes with 0 type errors. The only warning was the chunk-size note, explained above.
- **Every screen at its exact size**, with automated screenshots of all 28 screens and extra states, in headless Chrome: no horizontal overflow and no clipped text. The only vertical scroll is the intended 24-student roster on Attendance.
- **Console and network**: no errors or warnings on any screen, and no requests leave localhost (no fonts or images from the network).
- **Click-through flow test (59 checks, all passing):**
  - onboarding → mission intro → Q3 wrong (amber) → Try again → hint → Q3 correct → sort (4 dragged by mouse, 4 placed by tap) → wrong sort → fix → Mission complete
  - real attempt count ("3 times" in the test path), confetti once (50 pieces)
  - help modal Keep trying / Send, with the teacher count going 2 → 3
  - every setting: text size (H1 32 → 40 px), easy-read, calm, high contrast, read-aloud off explains itself, sound
  - cue → board text and live timer, Show on class board
  - hint and quick reply resolve everywhere
  - parent: calendar → kit → "kit done" on both sides, Ver en español, quick reply, replay seek and play, ring model → journal
  - teacher sees the parent's message and sends one back
  - refresh keeps state
  - reduced motion: no confetti and no buddy bob
  - keyboard Tab reaches every control with a visible focus ring
  - student targets are 44 px or more
- One real bug was found and fixed during QA. Dropping a dragged planet hit-tested the chip itself, so it fell back into its old box. It now skips the dragged chip.
- **Not testable headlessly.** That speech actually plays aloud depends on the device's voices. The code handles a missing `speechSynthesis` with a toast, and the "Reading…" state is visible.
