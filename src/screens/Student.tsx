import { AnimatePresence } from "framer-motion";
import {
  ArrowLeft, BookOpen, Check, CircleCheck, Clock, Compass, Contrast, Eye, FlaskConical, Globe, Hand, Lock,
  Music, Plus, SlidersVertical, Sparkles, Type, Volume2, Wind, Atom, ChevronRight,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { ScrollReset, ToastLayer } from "../App";
import {
  getState, goStudent, patchLesson, patchSettings, setNav, setState, useStore, type StudentScreen,
} from "../store";
import {
  BUDDIES, Btn, Buddy, BuddyAvatar, Chip, IconBtn, Initials, Listen, Logo, Page, pop, ProgressBar, speak, toast, Toggle, useCalm, useSpeaking,
} from "../ui";
import { ClassCode } from "./Onboarding";
import { HelpModal, LessonBar, LessonIntro, MissionComplete, Q3, SortGame } from "./Lesson";

const NAV_SCREENS: StudentScreen[] = ["s02", "s03", "s11", "s12", "next"];
const LESSON_SCREENS: StudentScreen[] = ["s04", "q3", "sort"];

export const SCREEN_TEXT: Partial<Record<StudentScreen, string>> = {
  s01: "Make your explorer. Pick a buddy, type your name, and tap Let's explore.",
  s02: "Today's class mission: Why does Saturn have rings? Tap Continue Lesson 2. Or pick a topic: Space and Stars, Ecosystems, Earth's Systems, or Matter.",
  s03: "Space and Stars. By the end, I can explain why the Sun looks brighter than other stars, describe how shadows change during the day, and name the planets and what makes each one special.",
  s04: "Your mission: Find out which planets have rings — and what those rings are made of. Watch, try, explain. About 10 minutes.",
  q3: "Question 3 of 5. Which planet has the biggest, brightest rings? A, Jupiter. B, Saturn. C, Mars.",
  sort: "Question 4 of 5. Sort the planets: which ones have rings? Drag each planet into a box, or tap a planet and then tap a box.",
  complete: "Mission complete! How do you feel about rings now?",
  s11: "My science journal. My skills garden, my wonder questions, and recent discoveries.",
  s12: "Make Life-Fi yours. Change read aloud, reading speed, text size, spacing, calm mode, sound, and contrast.",
  next: "Shadows on the move is coming next.",
};

export function StudentApp() {
  const screen = useStore((s) => s.nav.student);
  const dir = useStore((s) => s.nav.dir);
  const st = useStore((s) => s.settings);
  const notices = useStore((s) => s.studentNotices);
  const calm = useCalm();
  const [helpOpen, setHelpOpen] = useState(false);

  // Messages from Mr. West (hints, "on my way", read-aloud turned on) arrive as toasts.
  useEffect(() => {
    if (!notices.length) return;
    notices.forEach((n) => toast(n.text, { title: "From Mr. West" }));
    setState((s) => ({ ...s, studentNotices: [] }));
  }, [notices]);

  const chrome = NAV_SCREENS.includes(screen) ? "nav" : LESSON_SCREENS.includes(screen) ? "lesson" : "none";
  const step = screen === "s04" ? 1 : screen === "q3" ? 3 : 4;

  return (
    <div
      className={`absolute inset-0 flex flex-col bg-sage ${st.easyRead ? "easy-read" : ""} ${st.contrast ? "high-contrast" : ""} ${calm ? "calm" : ""}`}
      style={{ ["--ts" as string]: st.textScale }}
    >
      {chrome === "nav" && <AppNav screen={screen} onHelp={() => setHelpOpen(true)} />}
      {chrome === "lesson" && <LessonBar step={step} onHelp={() => setHelpOpen(true)} screen={screen} />}
      <div className="relative flex-1 min-h-0">
        <AnimatePresence mode="wait" initial={false}>
          <Page k={screen} dir={dir} calm={calm} className="absolute inset-0">
            <ScrollReset k={screen} className="absolute inset-0 scroll-y">
              <StudentScreenView screen={screen} />
            </ScrollReset>
          </Page>
        </AnimatePresence>
      </div>
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      <ToastLayer className="top-[88px] left-1/2 -translate-x-1/2" />
    </div>
  );
}

function StudentScreenView({ screen }: { screen: StudentScreen }) {
  switch (screen) {
    case "o02": return <ClassCode />;
    case "s01": return <MakeExplorer />;
    case "s02": return <ExploreHome />;
    case "s03": return <Lessons />;
    case "s04": return <LessonIntro />;
    case "q3": return <Q3 />;
    case "sort": return <SortGame />;
    case "complete": return <MissionComplete />;
    case "next": return <ComingNext />;
    case "s11": return <Journal />;
    case "s12": return <Settings />;
  }
}

/* ---------------- top nav (persists; never re-mounts between nav screens) ---------------- */

function AppNav({ screen, onHelp }: { screen: StudentScreen; onHelp: () => void }) {
  const profile = useStore((s) => s.profile);
  const reading = useSpeaking() === "page";
  const exploreActive = screen === "s02" || screen === "s03" || screen === "next";
  const tab = (active: boolean) =>
    `press inline-flex items-center gap-2 min-h-11 px-5 rounded-full font-head font-semibold text-[18px] cursor-pointer ${active ? "bg-mint text-ink" : "text-muted hover:bg-sage"}`;
  return (
    <header className="shrink-0 h-[76px] bg-white border-b border-line flex items-center px-7 gap-4 z-10">
      <button type="button" aria-label="Life-Fi home" onClick={() => goStudent("s02", -1)} className="cursor-pointer mr-4">
        <Logo h={44} />
      </button>
      <nav aria-label="Student" className="flex gap-2">
        <button type="button" className={tab(exploreActive)} aria-current={exploreActive ? "page" : undefined} onClick={() => goStudent("s02", -1)}>
          <Compass size={20} aria-hidden /> Explore
        </button>
        <button type="button" className={tab(screen === "s11")} aria-current={screen === "s11" ? "page" : undefined} onClick={() => goStudent("s11")}>
          <BookOpen size={20} aria-hidden /> My journal
        </button>
      </nav>
      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          onClick={onHelp}
          className="press inline-flex items-center gap-2 min-h-11 px-5 rounded-full bg-[var(--amber-soft)] border-2 border-amberline text-amber font-head font-semibold text-[17px] cursor-pointer"
        >
          <Hand size={20} aria-hidden /> Ask for help
        </button>
        <IconBtn label={reading ? "Stop reading" : "Read this page aloud"} onClick={() => speak("page", SCREEN_TEXT[screen] ?? "")}>
          <Volume2 size={20} className={reading ? "reading" : ""} />
        </IconBtn>
        <IconBtn
          label="Settings"
          onClick={() => {
            setNav({ settingsReturn: screen === "s12" ? getState().nav.settingsReturn : screen });
            goStudent("s12");
          }}
          className={screen === "s12" ? "bg-mint" : ""}
        >
          <SlidersVertical size={20} />
        </IconBtn>
        <button
          type="button"
          onClick={() => goStudent("s01")}
          aria-label="Edit my explorer"
          className="press inline-flex items-center gap-2 min-h-11 pl-1.5 pr-5 rounded-full bg-sage cursor-pointer font-head font-semibold text-[17px] text-ink"
        >
          <span className="rounded-full p-[2px]" style={{ background: profile.color }}>
            <BuddyAvatar id={profile.buddy} size={36} />
          </span>
          {profile.name || "Explorer"}
        </button>
      </div>
    </header>
  );
}

/* ---------------- s01 Make your explorer ---------------- */

const COLORS = ["#6cb33f", "#5b4fd9", "#0f9d84", "#c96a2b", "#e0457b", "#ffc93c"];

function MakeExplorer() {
  const profile = useStore((s) => s.profile);
  const [name, setName] = useState(profile.name);
  const set = (p: Partial<typeof profile>) => setState((s) => ({ ...s, profile: { ...s.profile, ...p } }));
  return (
    <div className="relative h-full px-12 pt-5">
      <div className="flex items-center justify-between">
        <Logo h={44} />
        <div className="flex items-center gap-2 t-small font-semibold text-muted">
          <span className="w-8 h-2 rounded-full bg-green" />
          <span className="w-8 h-2 rounded-full bg-green" />
          Step 2 of 2
        </div>
      </div>
      <div className="flex gap-10 mt-6">
        <div className="w-[704px]">
          <div className="flex items-center justify-between mb-5">
            <h1 className="t-display">Make your explorer</h1>
            <Listen id="s01" text={SCREEN_TEXT.s01!} />
          </div>
          <div className="grid grid-cols-3 gap-4" role="radiogroup" aria-label="Pick a buddy">
            {BUDDIES.map((b) => {
              const on = profile.buddy === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set({ buddy: b.id })}
                  className={`press lift relative rounded-card border-2 h-[196px] flex flex-col items-center justify-end pb-3 cursor-pointer ${on ? "border-green bg-[var(--success-soft)]" : "border-line bg-white"}`}
                >
                  {on && (
                    <span className="absolute top-3 right-3 grid place-items-center size-8 rounded-full bg-green text-white">
                      <Check size={18} aria-hidden />
                    </span>
                  )}
                  <Buddy id={b.id} size={124} className="mb-1" />
                  <span className="t-h3 text-[19px]">{b.name}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex-1 rounded-panel bg-white shadow-[0_20px_50px_-20px_rgb(35_61_0/0.25)] p-8 flex flex-col h-[668px]">
          <div className="rounded-card h-[200px] grid place-items-center" style={{ background: `color-mix(in srgb, ${profile.color} 14%, white)` }}>
            <Buddy id={profile.buddy} size={160} bob key={profile.buddy} wave />
          </div>
          <label htmlFor="ex-name" className="block t-body font-semibold text-ink mt-6">What should we call you?</label>
          <input
            id="ex-name"
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => set({ name: name.trim() || "Jaiden" })}
            className="mt-2 w-full h-14 rounded-xl border-2 border-green px-5 t-lg font-medium text-ink outline-none"
          />
          <div className="t-body font-semibold text-ink mt-6" id="color-label">Buddy color</div>
          <p className="t-small text-muted">Colours your explorer card — buddies keep their own look.</p>
          <div className="flex gap-3 mt-3" role="radiogroup" aria-labelledby="color-label">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={profile.color === c}
                aria-label={`Colour ${c}`}
                onClick={() => set({ color: c })}
                className={`press size-11 rounded-full grid place-items-center cursor-pointer ${profile.color === c ? "ring-[3px] ring-forest ring-offset-2" : ""}`}
              >
                <span className="size-8 rounded-full" style={{ background: c }} />
              </button>
            ))}
          </div>
          <Btn
            size="lg"
            className="w-full mt-auto"
            onClick={() => {
              set({ name: name.trim() || "Jaiden" });
              goStudent("s02");
            }}
          >
            Let's explore!
          </Btn>
        </div>
      </div>
    </div>
  );
}

/* ---------------- s02 Explore home ---------------- */

function ExploreHome() {
  const lesson = useStore((s) => s.lesson);
  const name = useStore((s) => s.profile.name);
  const step = lesson.complete ? 6 : 3;
  const topics = [
    { key: "space", label: "Earth & Space", title: "Space & Stars", img: "topic-space-nebula.jpg", color: "var(--space)", soft: "var(--space-soft)", progress: lesson.spaceExplored / 6, note: `${lesson.spaceExplored} of 6 lessons explored`, run: () => goStudent("s03") },
    { key: "eco", label: "Life science", title: "Ecosystems", img: "topic-ecosystems.jpg", color: "var(--life)", soft: "var(--life-soft)", progress: 2 / 5, note: "2 of 5 lessons explored" },
    { key: "earth", label: "Earth science", title: "Earth's Systems", img: "topic-earth-systems.jpg", color: "var(--earth)", soft: "var(--earth-soft)", progress: 1, note: "All explored — revisit any time", done: true },
    { key: "matter", label: "Physical science", title: "Matter", color: "var(--matter)", soft: "var(--matter-soft)", progress: 0, note: "New unit — start exploring" },
  ];
  return (
    <div className="px-12 pt-7 pb-8">
      <div className="flex gap-6">
        <section className="w-[800px] h-[248px] rounded-panel bg-forest flex items-center pl-9 pr-8 gap-8">
          <div className="flex-1">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-1.5 t-eyebrow text-[12px] text-leaf">
              <Sparkles size={14} className="text-sun" aria-hidden /> Today's class mission
            </span>
            <h1 className="font-head font-semibold text-white text-[calc(44px*var(--ts))] leading-[1.12] mt-3 max-w-[440px]">Why does Saturn have rings?</h1>
            <div className="flex items-center gap-6 mt-4">
              <Btn size="lg" onClick={() => goStudent(lesson.complete ? "s03" : "s04")}>
                {lesson.complete ? "Revisit Lesson 2" : "Continue Lesson 2"}
              </Btn>
              <div className="w-[140px]">
                <div className="t-small text-white/90 mb-1.5">Step {step} of 6</div>
                <ProgressBar value={step / 6} color="var(--sun)" track="rgb(255 255 255 / .18)" h={8} label="Lesson 2 progress" />
              </div>
            </div>
          </div>
          <img src="/images/photos/mission-hero-astronaut.jpg" width={208} height={184} alt="Cartoon astronaut floating past a rocket, the Moon and Earth" className="w-[208px] h-[184px] object-cover rounded-card" />
        </section>
        <section className="flex-1 rounded-panel bg-white p-6 flex flex-col">
          <div className="flex items-center gap-3">
            <Initials text="BW" size={42} />
            <div>
              <div className="t-h3 text-[18px]">Mr. West</div>
              <div className="t-small text-muted">Today · 8:30 AM</div>
            </div>
          </div>
          <p className="t-body mt-3">What are Saturn's rings made of? Add your questions to the Wonder Wall.</p>
          <div className="mt-auto flex gap-2">
            <Listen id="west-note" text="Mr. West says: What are Saturn's rings made of? Add your questions to the Wonder Wall." />
            <button type="button" onClick={() => goStudent("s11")} className="press min-h-11 px-3 rounded-full t-small font-semibold text-green hover:bg-sage cursor-pointer">
              Add a question
            </button>
          </div>
        </section>
      </div>
      <h2 className="t-h2 mt-7 mb-4">Pick a topic, {name}</h2>
      <div className="grid grid-cols-4 gap-5">
        {topics.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={t.run ?? (() => toast(`${t.title} lessons aren't in this prototype yet — Space & Stars is the full demo.`))}
            className="press lift text-left rounded-panel bg-white overflow-hidden flex flex-col h-[340px] cursor-pointer"
          >
            {t.img ? (
              <img src={`/images/photos/${t.img}`} width={270} height={120} alt="" className="w-full h-[120px] object-cover" />
            ) : (
              <div className="w-full h-[120px] grid place-items-center" style={{ background: t.soft }}>
                <span className="flex gap-6" style={{ color: t.color }}>
                  <Atom size={40} strokeWidth={1.5} aria-hidden />
                  <FlaskConical size={40} strokeWidth={1.5} aria-hidden />
                </span>
              </div>
            )}
            <div className="p-5 flex-1 flex flex-col">
              <Chip className="self-start" style={{ background: t.soft, color: t.color }}>{t.label}</Chip>
              <span className="t-h2 mt-2">{t.title}</span>
              <div className="mt-auto">
                <div className={`t-small mb-2 ${t.done ? "text-success font-medium" : "text-text"}`}>{t.note}</div>
                <ProgressBar value={t.progress} color={t.color} track="var(--sage)" h={8} label={`${t.title} progress`} />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- s03 Lessons — Space & Stars ---------------- */

function Lessons() {
  const lesson = useStore((s) => s.lesson);
  const reviewLesson = () => toast("Lesson 1's replay isn't in this prototype — Lesson 2 is the full demo.");
  const startNext = (title: string) => {
    setNav({ nextLesson: title });
    goStudent("next");
  };
  return (
    <div className="px-12 pt-6 pb-8 flex gap-8">
      <div className="w-[440px]">
        <button type="button" onClick={() => goStudent("s02", -1)} className="press inline-flex items-center gap-2 min-h-11 t-body font-semibold text-green cursor-pointer">
          <ArrowLeft size={18} aria-hidden /> All topics
        </button>
        <img src="/images/photos/lessons-hero-nebula.jpg" width={440} height={170} alt="Purple nebula full of stars" className="mt-2 w-[440px] h-[170px] object-cover rounded-panel" />
        <div className="flex items-center gap-3 mt-4">
          <Chip className="bg-[var(--space-soft)] text-space">NGSS 5-ESS1</Chip>
          <span className="t-small text-muted">5 lessons · about 40 min</span>
        </div>
        <h1 className="t-display mt-3">Space &amp; Stars</h1>
        <div className="rounded-panel bg-white p-5 mt-4">
          <h2 className="t-h3 text-[18px] mb-2">By the end, I can…</h2>
          {[
            ["Explain why the Sun looks brighter than other stars", true],
            ["Describe how shadows change during the day", false],
            ["Name the planets and what makes each one special", lesson.complete],
          ].map(([t, done]) => (
            <div key={t as string} className="flex items-start gap-3 py-1 t-body">
              <CircleCheck size={20} className={`mt-0.5 shrink-0 ${done ? "text-success" : "text-muted"}`} aria-hidden />
              <span>{t}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-3">
          <h2 className="t-h1 text-[28px]">Lessons</h2>
          <Listen id="s03" text={SCREEN_TEXT.s03!} />
        </div>
        <div className="flex flex-col gap-3.5">
          <LessonRow n={<Check size={22} className="text-success" />} nBg="bg-mint" title="Our star, the Sun" meta="8 min"
            right={<>
              <Chip className="bg-mint text-ink">Explored</Chip>
              <Btn variant="ghost" size="sm" onClick={reviewLesson}>Replay</Btn>
            </>}
          />
          {lesson.complete ? (
            <LessonRow n={<Check size={22} className="text-success" />} nBg="bg-mint" title="Planets & their rings" meta="10 min"
              right={<>
                <Chip className="bg-mint text-ink">Explored</Chip>
                <Btn variant="ghost" size="sm" onClick={() => goStudent("complete")}>Review</Btn>
              </>}
            />
          ) : (
            <div className="rounded-card border-2 border-green bg-[var(--success-soft)] px-5 py-4 flex items-center gap-5">
              <span className="grid place-items-center size-12 rounded-xl bg-green text-white font-head font-semibold text-[22px]">2</span>
              <div className="flex-1">
                <div className="t-h3">Planets &amp; their rings</div>
                <div className="t-small text-muted inline-flex items-center gap-1.5"><Clock size={14} aria-hidden /> 10 min</div>
                <div className="flex items-center gap-4 mt-2">
                  <ProgressBar value={3 / 6} className="max-w-[180px]" label="Lesson 2 progress" />
                  <span className="t-small font-semibold text-green whitespace-nowrap">Step 3 of 6</span>
                </div>
              </div>
              <Btn onClick={() => goStudent("s04")}>Continue</Btn>
            </div>
          )}
          <LessonRow n="3" nBg="bg-[var(--space-soft)] text-space" title="Shadows on the move" meta="10 min · experiment"
            right={<Btn variant="secondary" size="sm" onClick={() => startNext("Shadows on the move")}>Start</Btn>} />
          <LessonRow n="4" nBg="bg-[var(--space-soft)] text-space" title="Day, night & seasons" meta="8 min"
            right={<Btn variant="secondary" size="sm" onClick={() => startNext("Day, night & seasons")}>Start</Btn>} />
          <div className="rounded-card bg-white px-5 py-4 flex items-center gap-5 opacity-60" aria-disabled>
            <span className="grid place-items-center size-12 rounded-xl bg-sage text-muted"><Lock size={20} aria-label="Locked" /></span>
            <div>
              <div className="t-h3 text-muted">Star patterns in the sky</div>
              <div className="t-small text-muted inline-flex items-center gap-1.5"><Lock size={13} aria-hidden /> After Lesson 4</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LessonRow({ n, nBg, title, meta, right }: { n: ReactNode; nBg: string; title: string; meta: string; right: ReactNode }) {
  return (
    <div className="rounded-card bg-white px-5 py-4 flex items-center gap-5">
      <span className={`grid place-items-center size-12 rounded-xl font-head font-semibold text-[22px] ${nBg}`}>{n}</span>
      <div className="flex-1">
        <div className="t-h3">{title}</div>
        <div className="t-small text-muted inline-flex items-center gap-1.5"><Clock size={14} aria-hidden /> {meta}</div>
      </div>
      <div className="flex items-center gap-3">{right}</div>
    </div>
  );
}

/* "Next: Shadows on the move" — an honest intro-only state, not a fake lesson. */
function ComingNext() {
  const title = useStore((s) => s.nav.nextLesson);
  return (
    <div className="h-full grid place-items-center px-12">
      <div className="w-[720px] rounded-panel bg-white p-10 text-center">
        <Buddy id="sprout" size={110} bob className="mx-auto" />
        <span className="inline-block mt-4 t-eyebrow text-green">Coming next in the prototype</span>
        <h1 className="t-h1 mt-2">{title}</h1>
        <p className="t-body text-muted mt-3 max-w-[520px] mx-auto">
          This lesson isn't built in the prototype yet. "Planets &amp; their rings" is the full lesson demo — you can replay it any time.
        </p>
        <div className="flex justify-center gap-4 mt-7">
          <Btn variant="secondary" onClick={() => goStudent("s03", -1)}>Back to Space &amp; Stars</Btn>
          <Btn
            onClick={() => {
              patchLesson({ q3Choice: null, q3Status: "idle", hintOpen: false, sortStatus: "idle", sortWrong: [], confettiDone: false, sort: Object.fromEntries(Object.keys(getState().lesson.sort).map((p) => [p, "pool"])) as never });
              goStudent("s04");
            }}
          >
            Replay Lesson 2
          </Btn>
        </div>
      </div>
    </div>
  );
}

/* ---------------- s11 My science journal ---------------- */

function Journal() {
  const journal = useStore((s) => s.journal);
  const explored = useStore((s) => s.lesson.spaceExplored);
  const [adding, setAdding] = useState(false);
  const [q, setQ] = useState("");
  const calm = useCalm();
  const add = () => {
    const t = q.trim();
    if (!t) return;
    setState((s) => ({ ...s, journal: { ...s.journal, wonders: [...s.journal.wonders, t.endsWith("?") ? t : t + "?"] } }));
    setQ("");
    setAdding(false);
    toast(journal.share ? "Added — it's on the class Wonder Wall too." : "Added to your journal.");
  };
  const garden = [
    { t: "Space & Stars", sub: `${explored} / 6`, g: explored / 6, flower: "var(--space)" },
    { t: "Ecosystems", sub: "2 / 5", g: 0.4 },
    { t: "Earth's Systems", sub: "Complete", g: 1, flower: "var(--earth)" },
    { t: "Matter", sub: "New", g: 0 },
  ];
  return (
    <div className="px-12 pt-6 pb-8 flex gap-6">
      <div className="w-[800px]">
        <div className="flex items-center justify-between">
          <h1 className="t-display">My science journal</h1>
          <Listen id="s11" text={`My science journal. ${journal.wonders.length} wonder questions: ${journal.wonders.join(" ")} Recent discovery: Saturn's rings are made of ice and rock — some pieces are as big as a house!`} />
        </div>
        <section className="rounded-panel bg-white p-6 mt-5">
          <h2 className="t-h2">My skills garden</h2>
          <div className="grid grid-cols-4 mt-2">
            {garden.map((p) => (
              <div key={p.t} className="flex flex-col items-center">
                <Plant growth={p.g} flower={p.flower} calm={calm} />
                <div className="t-h3 text-[18px] mt-1">{p.t}</div>
                <div className="t-small text-muted">{p.sub}</div>
              </div>
            ))}
          </div>
        </section>
        <h2 className="t-h2 mt-6 mb-3">Recent discoveries</h2>
        {[
          ["Today", "Saturn's rings are made of ice and rock — some pieces are as big as a house!", "Space & Stars", "var(--space)", "var(--space-soft)"],
          ["Fri, Dec 4", "Rain, rivers, and oceans are all part of the water cycle.", "Earth's Systems", "var(--earth)", "var(--earth-soft)"],
        ].map(([d, t, topic, c, bg]) => (
          <div key={d} className="rounded-card bg-white px-5 py-4 mb-3 flex items-center gap-6">
            <span className="w-[90px] t-small font-semibold text-muted">{d}</span>
            <span className="flex-1 t-body">{t}</span>
            <Chip className="font-semibold" style={{ color: c, background: bg }}>{topic}</Chip>
          </div>
        ))}
      </div>
      <div className="flex-1 pt-1">
        <section className="rounded-panel bg-[var(--amber-soft)] p-5">
          <h2 className="t-h2 text-[22px]">My wonder questions</h2>
          <div className="flex flex-col gap-3 mt-3">
            {journal.wonders.map((w, i) => (
              <div key={w + i} className="rounded-lg bg-white px-4 py-3 t-body font-medium text-ink shadow-sm" style={{ transform: `rotate(${i % 2 ? -1 : 1}deg)` }}>
                {w}
              </div>
            ))}
          </div>
          {adding ? (
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                add();
              }}
            >
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} aria-label="Your wonder question" placeholder="I wonder…" className="flex-1 min-w-0 h-11 rounded-lg border-2 border-amberline bg-white px-3 t-body outline-none" />
              <Btn size="sm" type="submit" disabled={!q.trim()}>Add</Btn>
            </form>
          ) : (
            <button type="button" onClick={() => setAdding(true)} className="press mt-3 inline-flex items-center gap-2 min-h-11 px-4 rounded-lg border-2 border-dashed border-amberline text-amber t-body font-semibold cursor-pointer">
              <Plus size={18} aria-hidden /> Add a question
            </button>
          )}
          <label className="flex items-center gap-3 mt-4 t-small text-muted cursor-pointer">
            <Toggle checked={journal.share} label="Share with class" onChange={(v) => setState((s) => ({ ...s, journal: { ...s.journal, share: v } }))} />
            Share with class
          </label>
        </section>
        <section className="rounded-panel bg-white p-5 mt-4">
          <h2 className="t-h2 text-[22px] mb-2">Tried at home</h2>
          <div className="flex items-center gap-3 py-1.5">
            {journal.ringModelDone ? <CircleCheck size={20} className="text-success" aria-hidden /> : <FlaskConical size={20} className="text-matter" aria-hidden />}
            <span className="flex-1 t-body">Paper-plate ring model</span>
            {journal.ringModelDone ? <Chip className="bg-mint text-ink">Done with family</Chip> : <Chip className="bg-sage text-muted">Not yet</Chip>}
          </div>
          <div className="flex items-center gap-3 py-1.5">
            <CircleCheck size={20} className="text-success" aria-hidden />
            <span className="flex-1 t-body">Rain in a jar</span>
            <Chip className="bg-mint text-ink">Done with family</Chip>
          </div>
        </section>
      </div>
    </div>
  );
}

/* A pot whose plant grows with the unit (0 → seed, 1 → flower). Scales 0.8 → 1 with a spring when it grows. */
function Plant({ growth, flower, calm }: { growth: number; flower?: string; calm: boolean }) {
  const stem = growth === 0 ? 0 : 30 + growth * 50;
  return (
    <svg width="120" height="150" viewBox="0 0 120 150" aria-hidden>
      <g
        key={growth}
        style={{
          transformOrigin: "60px 110px",
          animation: calm ? "none" : "grow 420ms cubic-bezier(.34,1.56,.64,1) 1",
        }}
      >
        {growth === 0 ? (
          <ellipse cx="60" cy="104" rx="10" ry="6" fill="#7a4a24" />
        ) : (
          <>
            <path d={`M60 110 V${110 - stem}`} stroke="#457a00" strokeWidth="4" strokeLinecap="round" />
            <path d={`M60 ${110 - stem * 0.45} q-22 -4 -26 -16 q18 0 26 12`} fill="#6cb33f" />
            <path d={`M60 ${110 - stem * 0.7} q22 -6 28 -18 q-20 0 -28 14`} fill="#6cb33f" />
            {growth >= 1 && flower ? (
              <g transform={`translate(60 ${110 - stem - 6})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 11} cy={Math.sin((a * Math.PI) / 180) * 11} r="9" fill={flower} />
                ))}
                <circle r="7" fill="#ffc93c" />
              </g>
            ) : growth > 0.45 && flower ? (
              <circle cx="60" cy={110 - stem - 4} r="8" fill={flower} />
            ) : null}
          </>
        )}
      </g>
      <path d="M34 110 h52 l-6 34 h-40 z" fill="#c96a2b" />
      <rect x="30" y="104" width="60" height="10" rx="4" fill="#a8551f" />
      <style>{`@keyframes grow { from { transform: scale(.8); } to { transform: scale(1); } }`}</style>
    </svg>
  );
}

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 min-h-[56px] py-2">
      <span className="grid place-items-center size-11 rounded-xl bg-sage text-ink shrink-0">{icon}</span>
      <span className="flex-1 t-h3 text-[18px]">{label}</span>
      {children}
    </div>
  );
}

/* ---------------- s12 Settings — every control does something visible ---------------- */

function Settings() {
  const s = useStore((x) => x.settings);
  const ret = useStore((x) => x.nav.settingsReturn);
  return (
    <div className="px-[120px] pt-8 pb-8">
      <div className="flex items-center gap-10">
        <Buddy id="sprout" size={84} bob />
        <h1 className="t-h1 text-[36px]">Make Life-Fi yours</h1>
        <Listen id="s12" text={SCREEN_TEXT.s12!} className="ml-auto" />
      </div>
      <div className="grid grid-cols-2 gap-5 mt-7">
        <section className="rounded-panel bg-white p-6 shadow-sm">
          <h2 className="t-eyebrow text-green mb-2">Reading &amp; listening</h2>
          <Row icon={<Volume2 size={20} />} label="Read aloud">
            <Toggle label="Read aloud" checked={s.readAloud} onChange={(v) => patchSettings({ readAloud: v })} />
          </Row>
          <Row icon={<Wind size={20} />} label="Reading speed">
            <div className="flex bg-sage rounded-xl p-1" role="radiogroup" aria-label="Reading speed">
              {(["slow", "normal", "fast"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={s.speed === v}
                  onClick={() => {
                    patchSettings({ speed: v });
                    speak("speed", `This is ${v} reading speed.`);
                  }}
                  className={`press min-h-10 px-4 rounded-lg t-small capitalize cursor-pointer ${s.speed === v ? "bg-white font-semibold text-ink shadow-sm" : "text-muted"}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </Row>
          <Row icon={<Type size={20} />} label="Text size">
            <div className="flex items-center gap-2">
              <span className="font-head text-[13px] text-muted" aria-hidden>A</span>
              <input
                type="range"
                className="lf-range w-[140px] h-11"
                min={0.9}
                max={1.25}
                step={0.05}
                value={s.textScale}
                aria-label="Text size"
                aria-valuetext={`${Math.round(s.textScale * 100)}%`}
                onChange={(e) => patchSettings({ textScale: Number(e.target.value) })}
              />
              <span className="font-head font-semibold text-[22px] text-muted" aria-hidden>A</span>
            </div>
          </Row>
          <Row icon={<Eye size={20} />} label="Easy-read spacing">
            <Toggle label="Easy-read spacing" checked={s.easyRead} onChange={(v) => patchSettings({ easyRead: v })} />
          </Row>
        </section>
        <section className="rounded-panel bg-white p-6 shadow-sm">
          <h2 className="t-eyebrow text-green mb-2">Look &amp; feel</h2>
          <Row icon={<Sparkles size={20} />} label="Calm mode">
            <Toggle label="Calm mode" checked={s.calm} onChange={(v) => patchSettings({ calm: v })} />
          </Row>
          <Row icon={<Music size={20} />} label="Sound effects">
            <Toggle
              label="Sound effects"
              checked={s.sound}
              onChange={(v) => {
                patchSettings({ sound: v });
                if (v) window.setTimeout(() => pop("good"), 0);
              }}
            />
          </Row>
          <Row icon={<Contrast size={20} />} label="High contrast">
            <Toggle label="High contrast" checked={s.contrast} onChange={(v) => patchSettings({ contrast: v })} />
          </Row>
          <Row icon={<Globe size={20} />} label="Language">
            <button
              type="button"
              onClick={() => toast("Student screens are English-only in this prototype. Families can switch messages to Español.")}
              className="press inline-flex items-center gap-1 min-h-11 px-4 rounded-xl bg-sage t-small font-semibold text-ink cursor-pointer"
            >
              English <ChevronRight size={16} aria-hidden />
            </button>
          </Row>
        </section>
      </div>
      <div className="flex justify-between items-center mt-6">
        <p className="t-small text-muted max-w-[640px]">
          {s.calm ? "Calm mode is on: no movement, no confetti. " : ""}
          {s.readAloud ? "" : "Listen buttons are off. "}
          Changes save automatically.
        </p>
        <Btn size="lg" onClick={() => goStudent(ret === "s12" ? "s02" : ret, -1)}>Done</Btn>
      </div>
    </div>
  );
}
