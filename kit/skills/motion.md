# Motion skill — Life-Fi interactive prototype

Use this whenever you add or change animation. The goal is "alive,
not busy": a 5th grader should feel the app respond, a teacher
should never wait for it, and nothing should ever jump, flash, or
replay on every render.

## Stack (pinned — do not upgrade mid-build)

- `framer-motion` for page transitions, layout animation and drag.
- CSS keyframes for idle life (buddy bob, confetti, progress shimmer).
- No other animation library. No `animate.css`, no GSAP.

## The one rule

Every animation has a purpose: **feedback** (I tapped it), **continuity**
(where did that screen come from?), or **delight at a milestone**
(mission complete). If it is none of those three, delete it.

## Timings — do not exceed these

| What | Duration | Easing | Notes |
|---|---|---|---|
| Page / screen transition | 200–240 ms | `cubic-bezier(0.22, 1, 0.36, 1)` | Fade + translateY 8 px. Never slide a full screen width. |
| Button press | 120 ms | ease-out | Scale 0.97, then back. No colour flash. |
| Card hover / focus lift | 180 ms | ease-out | translateY −2 px + shadow. Desktop only; no hover state on touch. |
| Progress bar fill | 400 ms | ease-out | Animate `width`. Never animate `height` or `left`. |
| Toast / modal in | 240 ms | ease-out | Slide up 12 px + fade. Modal backdrop fades only, 180 ms. |
| Buddy idle bob | 3 s loop | ease-in-out | translateY −3 px, `infinite alternate`. Pauses on reduced motion. |
| Buddy tap / correct answer | 300 ms | spring, stiffness 300, damping 18 | One happy bounce (scale 1 → 1.08 → 1). Once, not looping. |
| Confetti (mission complete only) | ~1.2 s | gravity fall | CSS/canvas pieces, 40–60 pieces, muted brand colours. Once. |
| Sorting drag | follows pointer | spring on release, 200 ms | Item snaps to its box; wrong box shakes 4 px, once. |
| Skeleton / loading | none | — | No skeletons. Data is local and instant; a fake spinner is a bug. |

## Continuity rules

- The top bar (lesson title + step pills + Ask for help + buddy)
  **persists across lesson steps** — it must not re-mount or
  re-animate. Only the step content below it changes.
- The teacher sidebar and the parent bottom nav persist the same way.
- Step pills fill left to right; the current pill pulses gently
  (opacity only, no scale).
- When a question is answered, do **not** swap the whole screen.
  Animate the feedback inline: the chosen answer turns amber
  (wrong) or green (correct), the explanation slides in below,
  the Next button appears. The Saturn photo stays put.
- Back navigation reverses the enter animation. Forward and back
  must feel like the same hallway, not two different apps.

## Feedback rules (from the Foundations board)

- Wrong answers turn **amber, not red**. Red (`--danger`) is
  reserved for destructive actions (delete, remove). A wrong
  answer is "So close — good thinking!", never "Wrong!".
- Correct answers turn `--success` green, with the buddy bounce
  and a short chime-free visual (no sound unless Sound effects
  is on in Settings — and then only a soft pop, never a fanfare
  on every question).
- Disabled buttons look disabled (40% opacity) and do nothing
  on click. Never let a disabled button look active.

## Performance rules (this is how you get "minimum bugs")

- Animate only `transform` and `opacity`. Never animate `width`
  (except progress bars), `height`, `top`, `left`, or `margin` —
  those cause layout thrash and jank on Chromebooks.
- Keep the DOM small: one screen mounted at a time, plus the
  persistent chrome. Use `AnimatePresence mode="wait"` for page
  transitions so two screens are never mounted at once.
- Images are local files in `images/` — no network images, no
  layout shift: every `<img>` gets explicit `width`/`height`
  or an `aspect-ratio` in CSS.
- No animation may block input. If a transition is running and
  the user taps Next, the tap must work — cancel the old
  animation, do not queue it.
- `prefers-reduced-motion: reduce` → all durations become 0,
  confetti and bob are off, transitions are instant. Test this.
- 60 fps on a school Chromebook is the bar. If a screen drops
  frames, simplify the animation on that screen before adding
  anything else.

## Life (the "little bit of life" Mati asked for)

- Buddies idle-bob gently wherever they appear, and blink
  (scaleY 1 → 0.1 → 1 on the eyes is too fiddly — do a 120 ms
  opacity blink on a CSS eyelid layer, or skip blinking and
  just bob; a bad blink is worse than no blink).
- Sprout waves once when a lesson starts and when a mission
  completes (rotate the arm/water-can group 15°, 300 ms, once).
- The skills garden in the journal grows: a pot's plant scales
  from 0.8 → 1 with a 300 ms spring when its unit completes.
- The class board's "Clean-up in 2 minutes" timer counts down
  in real time (1:42 → 0:00), then the bar turns amber. It is
  a real timer, not a GIF.
- "Listen" buttons use `speechSynthesis` when available, with
  a visible "reading" state (pulsing speaker icon + the sentence
  highlighted). If speech is unavailable, the button shows a
  toast "Read-aloud isn't available on this device" — it must
  never silently do nothing.

## What not to do

- No auto-playing video, no parallax, no scroll-jacking.
- No animation on first paint that delays content (no intro
  splash, no staggered entrance on every screen — the home
  screen may stagger its cards once, 60 ms apart, max).
- No bouncing buttons to demand attention. The only thing
  allowed to demand attention is a new help request (teacher),
  which slides in once as a toast.
