# Life-Fi 2.0 — screen inventory (28 screens)

Source: the four boards in `references/boards/` (cut into single
screens in `references/screens/`). Copy on every screen is taken
from the boards — do not rewrite it, shorten it, or invent new
copy. Where a screen's content is only partly visible on the
board, the missing piece is marked **[fill from board]** and the
prompt tells Claude how to handle it.

Devices: Student = Chromebook 1280×800 · Teacher = desktop
1440×900 (+ class board on projector) · Parent = phone 390×844.

## Onboarding (3)

| File | Screen | Key interactions |
|---|---|---|
| `o01-role-select` | Who's learning today? | Three role cards: I'm a student / I'm a parent or guardian / I'm a teacher. Language: English. "No ads · No rankings". |
| `o02-student-class-code` | Hi, explorer! Enter your class code | 6 code boxes (M R W 5 I _), "Hear the steps", Next (enabled when 6 chars), "Sign in with my school Google account" (demo — shows a toast, no real auth). Buddy (Sprout) peeks in from the side. |
| `o03-teacher-signin` | Welcome back, teacher | "Continue with district Google" (demo toast), school email `b.west@pgcps.org`, password, Stay signed in, Forgot password?, Sign in. Right panel "Your morning, at a glance": 22 of 24 here, Jaiden needs a hand, 2 catch-up kits sent. |

## Student — Chromebook 1280×800 (12)

| File | Screen | Key interactions |
|---|---|---|
| `s01-onboarding-explorer` | Make your explorer (Step 3 of 3) | Pick a buddy: Sprout (selected), Nova, Pebble, Bubbles, Zap, Drop. Name field "Jaiden". Buddy colour dots. "Let's explore!" → Explore home. Listen button. |
| `s02-explore-home` | Explore home | Top nav: Explore / My journal, Ask for help, sound, settings, Jaiden avatar. Mission card: "Why does Saturn have rings?" — Continue Lesson 2, Step 3 of 6, progress bar. Mr. West card: "What are Saturn's rings made of? Add your questions to the Wonder Wall." + Listen. Pick a topic: Space & Stars (3 of 6 explored), Ecosystems (2 of 5), Earth's Systems (All explored — revisit any time), Matter (New unit — start exploring). |
| `s03-lessons-space-stars` | Lessons — Space & Stars | Nebula hero, "By the end, I can…" (Explain why the Sun looks brighter than other stars / Describe how shadows change during the day / Name the planets and what makes each one special). Lesson list: 1 Our star, the Sun (Explored, Replay), 2 Planets & their rings (Continue, Step 3 of 6), 3 Shadows on the move (Start), 4 Day, night & seasons (Start), 5 Star patterns in the sky (locked, After Lesson 4). |
| `s04-lesson-intro` | Lesson 2 intro | Mission: "Find out which planets have rings — and what those rings are made of." How this lesson works: 1 Watch, 2 Try, 3 Explain. Sprout bubble: "Hi Jaiden! Tap Listen and I'll read anything out loud." About 10 min. Start mission → Step 1. |
| `s05-question-saturn` | Question 3 of 5 | "Which planet has the biggest, brightest rings?" Saturn photo with "Look closely at the picture" chip. A Jupiter, B Saturn (selected in the board — the *state* is selected, not answered), C Mars. Show a hint / Check answer. Top bar: Planets & their rings · Step 3 of 6. |
| `s06-question-wrong` | Question 3 — wrong answer | Jupiter selected, Check answer pressed → amber feedback: "So close — good thinking! Jupiter does have rings, but they're thin and hard to see. Look at the picture again — find the planet with a wide, bright band around it." Try again (resets to s05 state, attempt counter +1). |
| `s07-question-correct` | Question 3 — correct | Saturn selected → green feedback: "You got it, Jaiden! Saturn's rings are made of billions of chunks of ice and rock — from grains as small as dust to chunks as big as a house. Fun fact: Jupiter, Uranus, and Neptune have rings too — they're just much fainter." Next question → Q4 sorting game. |
| `s08-sorting-game` | Question 4 of 5 — sorting game | "Sort the planets: which ones have rings?" Drag planet chips into Has rings / No rings boxes. Still to sort: Mercury, Venus, Earth, Uranus. Has rings: Saturn, Jupiter, Neptune (in progress). No rings: Mars. "3 / 8 sorted". Check my sort (disabled until all 8 sorted). Correct answers: Has rings = Saturn, Jupiter, Uranus, Neptune. No rings = Mercury, Venus, Earth, Mars. |
| `s09-ask-for-help` | Need a hand? (modal over the question) | "I don't understand the question" (selected) / "Can someone read it to me?" / "I'm stuck on a word" / "Something isn't working". Optional note field. "Only Mr. West sees this." Keep trying / Send to Mr. West (sends → toast "Sent — Mr. West is on his way" and the teacher's Help requests count goes 2 → 3). |
| `s10-mission-complete` | Mission complete! | Confetti (once). Sprout. "You tried again twice — like a real scientist." Now I can… checklist. "How do you feel about rings now?" — Still curious / Getting it / I could teach it! Try it at home: Paper-plate ring model, 10 minutes · kitchen table. Back to Space & Stars / Next: Shadows on the move. |
| `s11-science-journal` | My science journal | My skills garden: Space & Stars, Ecosystems, Earth's Systems, Matter (pots that grow as units complete). My wonder questions: "Why is Mars red?" / "Could people ever live on the Moon?" / Add a question / Share with class toggle. Recent discoveries (Today: "Saturn's rings are made of ice and rock — some pieces are as big as a house!" · Space & Stars; Fri, Dec 4: "Rain, rivers, and oceans are all part of the water cycle." · Earth's Systems). Tried at home: Paper-plate ring model (Not yet) / Rain in a jar (Done with family). |
| `s12-settings` | Make Life-Fi yours | Reading & listening: Read aloud (on), Reading speed Slow/Normal/Fast, Text size slider, Easy-read spacing (on). Look & feel: Calm mode, Sound effects (on), High contrast, Language English. Done → back. **Settings must actually work**: Read aloud toggles speech on Listen buttons; text size scales the app; calm mode reduces motion and mutes confetti; sound effects toggles the soft pop. |

## Teacher — desktop 1440×900 (6)

| File | Screen | Key interactions |
|---|---|---|
| `t01-today` | Good morning, Mr. West (Mon, Dec 7 · Room 112) | Stat cards: 22/24 here today, 2 requests, 14/24 explored L2, 3 messages. Help requests (Jaiden M. "I don't understand the question" Q3 — Send a hint / On my way; Ayesha K. "Can someone read it to me?" Q1 — Send a hint / On my way; Marcus L. "I'm stuck on a word" — Resolved). Transition cues: Clean-up in 2 min, Eyes on the board, Brain break, Partner talk, Quiet work time, Line up (tapping one fires it to the class board — see t06 — and shows a toast). Today's plan timeline: 8:45 Attendance ✓, 9:00 Warm-up: Wonder Wall, 9:10 Live — Lesson 2: Planets & their rings, 9:40 Brain break, 9:45 Hands-on: ring model. Open class board / Start Lesson 2. |
| `t02-attendance` | Attendance (Mon, Dec 7 · 24 students) | Per student: Present / Late / Absent. Jaiden Miller Present, Stacy Smith Present, Charlie Weems Absent + Catch-up kit, Ayesha Khan Present, Marcus Lee Late (Arrived 9:02), Sofia Ramirez Present, Daniel Okafor Present, Mia Chen Absent + Catch-up kit, Elijah Brooks Not marked. "1 left to mark", Submit attendance, Mark all present. Right panel: Absence catch-up kits (What the class explored today / A 10-minute kitchen experiment / Talk prompts in English or Spanish / Send kits automatically on submit — toggle). Preview: "We missed Charlie today! Tonight, try 'Rings in a glass' together — 10 minutes." |
| `t03-class-progress` | Class progress (Space & Stars · Lesson 2) | Lesson tabs 1–5. 15 Ready to move on, 7 Still practicing, 2 Not started yet. Question insights: Q1 Which planet is closest to the Sun? 88% · Q2 What are rings made of? 71% · Q3 Which planet has the biggest, brightest rings? 58% — "Common mix-up: 9 students picked Jupiter first — it has faint rings too. Try showing both photos side by side." [Show on class board] · Q4 Sort the planets: rings or no rings 66% · Q5 Explain it to Sprout 75%. Might need a check-in: Charlie W. Absent – kit sent (Message family), Marcus L. 3 hints on Q3 (Check in), Mia C. Absent – not started (Message family), Daniel O. Paused on Q4 (Check in). Export for MSA prep. |
| `t04-help-requests` | Help requests (2 waiting) | List: Jaiden Miller "I don't understand the question" Waiting 2 min; Ayesha Khan "Can someone read it to me?" Waiting Just now; Marcus Lee "I'm stuck on a word" Resolved 9:12; Mia Chen "Something isn't working" Resolved Fri. Detail panel for Jaiden: Lesson 2 · Q3 · 2 min ago, "What Jaiden sees" (the question card), So far: Tried Jupiter once, Opened 1 hint, 3 min on Q3. Quick replies: I'm on my way! / Try the hint first / Ask your partner / Read it with me at the carpet. Mark resolved / Turn on read-aloud for Jaiden / I'm walking over. New-request toast slides in top-right: "New help request — Ayesha K. needs help" [View]. |
| `t05-messages` | Messages | Family list: Milly Miller (Jaiden) 9:20, Carlos Weems (Charlie) 8:58 — Spanish, Translated from Spanish, Priya Khan (Ayesha) Fri, Class update — 24 families Thu. Thread: Milly Miller, Jaiden's mom, Auto-translate toggle on. Mr. West 8:41: "Good morning, Milly! Jaiden asked a great question today: could people ever live on the Moon? It might be a fun one to talk about at dinner." Milly 9:20: "He hasn't stopped talking about Saturn! We did the paper-plate ring model last night — here it is. [ring-model.jpg]" Suggested share: "Share this week's highlight — send tonight's experiment." Compose box + Send (sending appends the message to the thread). |
| `t06-class-board` | Class board (projector) | "Why does Saturn have rings?" — Today's mission. Question 3 · how our class answered (No names shown): Saturn 15 students, Jupiter 6, Mars 1 (animated bars). Wonder Wall: Why is Mars red? / Could people live on the Moon? / Do rings ever disappear? / How far away is Saturn? Bottom bar: 1:42 "Clean-up in 2 minutes — Finish your thought, save your work, and close your Chromebook halfway." Sprout. Firing a transition cue from t01 updates this bar's text and timer. |

## Parent — phone 390×844 (7)

| File | Screen | Key interactions |
|---|---|---|
| `p01-join-class` | Join Jaiden's class | Family code `WEST-5-7KQ`, Your email `milly.miller@email.com`, Language for messages: English / Español. Join class → p02. "No ads · Private to your school." |
| `p02-home-milly` | Hi, Milly | Jaiden · Grade 5. "Jaiden is at school — Checked in 8:42 AM · Room 112." This week in science (Space & Stars): "Jaiden is finding out which planets have rings — and what the rings are made of." 3/6. "Ask him at dinner: 'What are Saturn's rings made of?'" Try together tonight: Paper-plate ring model, 10 min, Start → p04-style experiment flow. Mr. West 8:41 AM: "Jaiden asked a great question today: could people ever live on the Moon?" Bottom nav: Home / Learning / Messages / Replays. |
| `p03-absent-kit` | Tuesday, Dec 1 — We missed Jaiden today! | What the class explored + a 10-min experiment. What we explored: "The Sun is a star — the closest one to Earth." / "Other stars can be just as bright, but they're much farther away." / "That's why the Sun looks bigger and brighter in our sky." Flashlight stars, 10 min. Start experiment → p04. Message. |
| `p04-flashlight-stars` | Flashlight stars | 10 min · 5-ESS1 · Any room. You'll need: Flashlight · dark room · Jaiden. Steps: 1 Lights off. Jaiden holds the flashlight next to you. 2 He walks to the far side, still pointing it at you. 3 Did it look dimmer? Only the distance changed. 4 The Sun is a close star. Others are just farther away. "If he asks… 'Is the Sun the biggest star?' Say: 'Lots of stars are bigger — the Sun is just closest.'" "We did it! Tell Mr. West" → marks the kit done (updates p05 attendance "Missed – kit done" and sends a message in t05 thread). |
| `p05-learning` | Jaiden's learning | Attendance · December: 4 of 5 days (calendar: 1 ✓, 2 pink "Missed – kit done", 3 ✓, 4 ✓, 5 ✓, 8 selected, 9–12 upcoming). Science units: Space & Stars (Growing), Earth's Systems (Got it!), Ecosystems (Getting started). Note from Mr. West: "Jaiden is great at explaining his thinking out loud. He's still practicing the order of the planets — a silly sentence can help!" |
| `p06-messages` | Messages — Mr. West, Grade 5 Science | "Ver en español" toggle (translates the thread — actually swap the message strings, do not fake it with a label). Thread: Mr. West 8:41 "Good morning, Milly! Jaiden asked a great question today: could people ever live on the Moon? It might be a fun one to talk about at dinner." Milly 9:20: "He hasn't stopped talking about Saturn! We did the paper-plate ring model last night. [ring-model.jpg]" Quick replies: Thank you! / Can we talk this week? Compose + Send. |
| `p07-replays` | Replays | "Which planet has the biggest, brightest rings?" A Jupiter / B Saturn / C Mars. Player bar 2:10, "Planets & their rings · 9:12 AM", 8:40. Moments: Tried again 2:10, Asked for help 3:05, Got it! 5:40 (tapping a moment seeks the fake player to that time and highlights it). Our star, the Sun — Fri · 8 min; Rain in a jar — Thu · 6 min. "Private to you and Mr. West · deleted after 30 days." The "video" is a still (Saturn photo) with a play button — pressing play animates the progress bar and the moments; it is a replay of Jaiden's session, not a real video file. |

## Shared rules

- **One app, three roles.** Role select (o01) is the front door.
  A role switcher (small, in the top bar / settings) lets a
  reviewer jump between Student / Teacher / Parent without
  re-doing onboarding — this is a prototype for critique, not
  a production login flow.
- **Seeded demo data, shared across roles.** Jaiden's progress
  (Step 3 of 6, Q3, 3 hints, tried Jupiter once), the 24-student
  roster, the help requests, and the messages are ONE store.
  If the student sends "Ask for help", the teacher's Help
  requests count goes up. If the parent completes the flashlight
  experiment, the teacher's attendance shows "kit done".
  This cross-role cause-and-effect is the point of the demo.
- **Persist in localStorage.** Refreshing keeps progress,
  settings, and messages. Add a "Reset demo" in Settings.
- **No dead buttons.** Every button does something real or is
  visibly disabled. "Replay" replays, "Listen" reads aloud,
  "Start" starts. If a screen on the board has a control whose
  destination is not on any board, make it do the closest honest
  thing and note it in the build report — do not leave it dead.
- **No leaderboards, points, badges, or streaks.** Ever.
  Progress is personal ("I can…" statements, a growing skills
  garden), never a race. Wrong answers are amber, never red.
