import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleCheck, Clock, Eye, Gamepad2, Hand, House, Lightbulb, MessageSquare, Mic, Play, RotateCcw, ShieldCheck, Sparkles, Volume2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useScale } from "../App";
import {
  getState, goStudent, HAS_RINGS, patchLesson, PLANETS, sendHelp, setState, useStore, type Bin, type Planet, type StudentScreen,
} from "../store";
import { Btn, Buddy, BuddyCoin, EASE, IconBtn, Listen, pop, speak, toast, useCalm, useSpeaking } from "../ui";
import { SCREEN_TEXT } from "./Student";

/* ---------------- persistent lesson top bar ---------------- */

export function LessonBar({ step, onHelp, screen }: { step: number; onHelp: () => void; screen: StudentScreen }) {
  const buddy = useStore((s) => s.profile.buddy);
  const reading = useSpeaking() === "page";
  return (
    <header className="shrink-0 h-[76px] bg-white border-b border-line flex items-center px-7 gap-4 z-10">
      <IconBtn label="Leave lesson — your progress is saved" onClick={() => goStudent("s02", -1)} className="bg-sage border-0">
        <X size={20} />
      </IconBtn>
      <div className="w-[200px]">
        <div className="font-head font-semibold text-[19px] text-ink leading-tight">Planets &amp; their rings</div>
        <div className="t-small text-muted">Space &amp; Stars · Lesson 2</div>
      </div>
      <div className="flex items-center gap-1.5" aria-label={`Step ${step} of 6`} role="img">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={i}
            className={`w-11 h-2.5 rounded-full transition-colors duration-300 ${i < step ? "bg-green" : i === step ? "bg-leaf pill-pulse" : "bg-line"}`}
          />
        ))}
        <span className="ml-2 t-small font-medium text-muted">Step {step} of 6</span>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <IconBtn label={reading ? "Stop reading" : "Read this page aloud"} onClick={() => speak("page", SCREEN_TEXT[screen] ?? "")}>
          <Volume2 size={20} className={reading ? "reading" : ""} />
        </IconBtn>
        <button
          type="button"
          onClick={onHelp}
          className="press inline-flex items-center gap-2 min-h-11 px-5 rounded-full bg-[var(--amber-soft)] border-2 border-amberline text-amber font-head font-semibold text-[17px] cursor-pointer"
        >
          <Hand size={20} aria-hidden /> Ask for help
        </button>
        <Buddy id={buddy} size={44} bob />
      </div>
    </header>
  );
}

/* ---------------- s04 Lesson intro ---------------- */

export function LessonIntro() {
  const name = useStore((s) => s.profile.name);
  const buddy = useStore((s) => s.profile.buddy);
  return (
    <div className="h-full px-14 pt-9 pb-9 flex gap-9">
      <section className="w-[560px] rounded-panel bg-forest p-10 flex flex-col">
        <span className="self-start inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 t-eyebrow text-white/90">
          <Sparkles size={14} className="text-sun" aria-hidden /> Your mission
        </span>
        <h1 className="font-head font-semibold text-white text-[calc(34px*var(--ts))] leading-[1.2] mt-5">
          Find out which planets have rings — and what those rings are made of.
        </h1>
        <div className="mt-auto flex items-end gap-6">
          <BuddyCoin id={buddy} size={88} bob wave />
          <div className="relative rounded-2xl bg-white px-5 py-4 t-body font-medium text-ink mb-1">
            Hi {name}! Tap Listen and I'll read anything out loud.
          </div>
        </div>
      </section>
      <section className="flex-1 flex flex-col">
        <div className="flex items-center justify-between">
          <h2 className="t-h2 text-[28px]">How this lesson works</h2>
          <Listen id="s04" text={SCREEN_TEXT.s04!} />
        </div>
        <div className="flex flex-col gap-4 mt-4">
          {[
            { n: "1 · Watch", icon: <Play size={22} />, bg: "bg-[var(--space-soft)] text-space" },
            { n: "2 · Try", icon: <Gamepad2 size={22} />, bg: "bg-mint text-green" },
            { n: "3 · Explain", icon: <MessageSquare size={22} />, bg: "bg-[var(--amber-soft)] text-amber" },
          ].map((r) => (
            <div key={r.n} className="rounded-card bg-white px-5 h-[96px] flex items-center gap-5">
              <span className={`grid place-items-center size-14 rounded-xl ${r.bg}`}>{r.icon}</span>
              <span className="t-h3 text-[22px]">{r.n}</span>
            </div>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between">
          <span className="inline-flex items-center gap-2 t-body text-muted"><Clock size={20} aria-hidden /> About 10 min</span>
          <Btn
            size="lg"
            onClick={() => {
              const l = getState().lesson;
              if (l.q3Status !== "correct") toast("Picking up where you left off — Question 3.");
              goStudent(l.q3Status === "correct" ? "sort" : "q3");
            }}
          >
            Start mission
          </Btn>
        </div>
      </section>
    </div>
  );
}

/* ---------------- s05 / s06 / s07 — Question 3 ---------------- */

const OPTIONS = [
  { k: "A", t: "Jupiter" },
  { k: "B", t: "Saturn" },
  { k: "C", t: "Mars" },
] as const;

const WRONG_TEXT: Record<string, string> = {
  A: "Jupiter does have rings, but they're thin and hard to see. Look at the picture again — find the planet with a wide, bright band around it.",
  C: "Mars doesn't have rings at all. Look at the picture again — find the planet with a wide, bright band around it.",
};

export function Q3() {
  const l = useStore((s) => s.lesson);
  const name = useStore((s) => s.profile.name);
  const buddy = useStore((s) => s.profile.buddy);
  const calm = useCalm();
  const hint = l.hintOpen || l.q3Status === "wrong";
  const locked = l.q3Status !== "idle";

  const choose = (k: "A" | "B" | "C") => {
    if (locked) return;
    pop();
    patchLesson({ q3Choice: k });
  };
  const check = () => {
    if (!l.q3Choice) return;
    if (l.q3Choice === "B") {
      pop("good");
      patchLesson({ q3Status: "correct" });
    } else {
      patchLesson({
        q3Status: "wrong",
        tries: l.tries + 1,
        jupiterTries: l.jupiterTries + (l.q3Choice === "A" ? 1 : 0),
      });
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 min-h-0 px-14 pt-8 flex gap-12">
        <div className="relative w-[470px] h-[440px] shrink-0 rounded-panel overflow-hidden bg-black">
          <img src="/images/photos/saturn.jpg" width={395} height={383} alt="Saturn with its wide, bright rings, in space" className="absolute inset-0 size-full object-cover" />
          <AnimatePresence>
            {hint && (
              <motion.svg
                key="ring-hint"
                viewBox="0 0 470 440"
                className="absolute inset-0 size-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: calm ? 0 : 0.3 }}
                aria-hidden
              >
                <ellipse cx="215" cy="230" rx="175" ry="72" transform="rotate(-24 215 230)" fill="none" stroke="var(--sun)" strokeWidth="5" strokeDasharray="16 10" />
              </motion.svg>
            )}
          </AnimatePresence>
          <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 t-small font-medium text-ink">
            <Eye size={17} aria-hidden /> {hint ? "Hint: look at the wide, bright band" : "Look closely at the picture"}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="t-eyebrow text-green">Question 3 of 5</span>
            <Listen id="q3" text={SCREEN_TEXT.q3!} />
          </div>
          <h1 className="t-h1 mt-3">Which planet has the biggest, brightest rings?</h1>
          <div className="flex flex-col gap-4 mt-7" role="radiogroup" aria-label="Answers">
            {OPTIONS.map((o) => {
              const sel = l.q3Choice === o.k;
              const wrong = sel && l.q3Status === "wrong";
              const right = sel && l.q3Status === "correct";
              const cls = wrong
                ? "border-amberline bg-[var(--amber-soft)] shadow-[inset_0_-4px_0_var(--amber-line)]"
                : right
                  ? "border-success bg-[var(--success-soft)] shadow-[inset_0_-4px_0_var(--success)]"
                  : sel
                    ? "border-green bg-[var(--success-soft)] shadow-[inset_0_-4px_0_var(--green)]"
                    : "border-line bg-white shadow-[inset_0_-4px_0_var(--line)]";
              const badge = wrong ? "bg-amberline text-amber" : right ? "bg-success text-white" : sel ? "bg-green text-white" : "bg-sage text-ink";
              return (
                <button
                  key={o.k}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  aria-disabled={locked}
                  onClick={() => choose(o.k)}
                  className={`press flex items-center gap-4 h-[76px] px-5 rounded-card border-2 text-left cursor-pointer transition-colors ${cls} ${locked && !sel ? "cursor-default" : ""}`}
                >
                  <span className={`grid place-items-center size-11 rounded-lg font-head font-semibold text-[19px] ${badge}`}>{o.k}</span>
                  <span className="flex-1 t-lg font-medium text-ink text-[calc(21px*var(--ts))]">{o.t}</span>
                  {wrong && <RotateCcw size={24} className="text-amber" aria-label="Try again" />}
                  {right && <Check size={26} className="text-success" aria-label="Correct" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {l.q3Status === "idle" ? (
          <motion.div
            key="bar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: calm ? 0 : 0.15 }}
            className="shrink-0 h-[92px] bg-white border-t border-line px-14 flex items-center justify-between"
          >
            <button
              type="button"
              disabled={l.hintOpen}
              onClick={() => patchLesson({ hintOpen: true, hintsOpened: l.hintsOpened + 1 })}
              className="press inline-flex items-center gap-2 min-h-12 px-5 rounded-xl bg-[var(--amber-soft)] text-amber font-head font-semibold text-[17px] cursor-pointer disabled:opacity-40 disabled:cursor-default"
            >
              <Lightbulb size={20} aria-hidden /> {l.hintOpen ? "Hint is on the picture" : "Show a hint"}
            </button>
            <Btn size="lg" disabled={!l.q3Choice} onClick={check}>Check answer</Btn>
          </motion.div>
        ) : (
          <Feedback
            key={l.q3Status}
            good={l.q3Status === "correct"}
            buddy={buddy}
            calm={calm}
            title={l.q3Status === "correct" ? `You got it, ${name}!` : "So close — good thinking!"}
            body={
              l.q3Status === "correct"
                ? "Saturn's rings are made of billions of chunks of ice and rock — from grains as small as dust to chunks as big as a house."
                : WRONG_TEXT[l.q3Choice ?? "A"]
            }
            fact={l.q3Status === "correct" ? "Fun fact: Jupiter, Uranus, and Neptune have rings too — they're just much fainter." : undefined}
            action={l.q3Status === "correct" ? "Next question" : "Try again"}
            onAction={() => {
              if (l.q3Status === "correct") goStudent("sort");
              else patchLesson({ q3Status: "idle", q3Choice: null });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Feedback({ good, title, body, fact, action, onAction, buddy, calm }: { good: boolean; title: string; body: string; fact?: string; action: string; onAction: () => void; buddy: Parameters<typeof Buddy>[0]["id"]; calm: boolean }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { btn.current?.focus(); }, []);
  return (
    <motion.div
      initial={{ opacity: 0, y: calm ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: calm ? 0 : 0.24, ease: EASE }}
      role="alert"
      className={`shrink-0 min-h-[170px] border-t-2 px-14 py-5 flex items-center gap-10 ${good ? "bg-[var(--success-soft)] border-success" : "bg-[var(--amber-soft)] border-amberline"}`}
    >
      <motion.div
        initial={{ scale: 1 }}
        animate={good && !calm ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18, duration: 0.3 }}
        className="shrink-0"
      >
        <Buddy id={buddy} size={92} />
      </motion.div>
      <div className="flex-1">
        <div className={`t-h2 ${good ? "!text-success" : "!text-amber"}`}>{title}</div>
        <p className="t-body text-ink mt-1 max-w-[720px]">{body}</p>
        {fact && (
          <span className="inline-flex items-center gap-2 mt-2 rounded-full bg-white px-4 py-1.5 t-small font-medium text-ink">
            <Sparkles size={15} className="text-green" aria-hidden /> {fact}
          </span>
        )}
      </div>
      <Btn ref={btn} size="lg" onClick={onAction} className="shrink-0">{action}</Btn>
    </motion.div>
  );
}

/* ---------------- s08 Sorting game (drag AND tap-to-select-then-tap-a-box) ---------------- */

const PLANET_COLOR: Record<Planet, string> = {
  Mercury: "#9ca0a6", Venus: "#e6c178", Earth: "#4f8cf0", Mars: "#d9603b",
  Jupiter: "#d9a066", Saturn: "#e2c77c", Uranus: "#7fd3df", Neptune: "#4f6ef0",
};

function PlanetDot({ p }: { p: Planet }) {
  const ring = HAS_RINGS.includes(p);
  return (
    <svg width="38" height="34" viewBox="0 0 38 34" aria-hidden className="shrink-0">
      <circle cx="19" cy="17" r="15" fill={PLANET_COLOR[p]} />
      {ring && <ellipse cx="19" cy="18" rx="18" ry="6" fill="none" stroke="#8a6a3a" strokeWidth="2" transform="rotate(-12 19 18)" />}
    </svg>
  );
}

export function SortGame() {
  const l = useStore((s) => s.lesson);
  const buddy = useStore((s) => s.profile.buddy);
  const calm = useCalm();
  const [sel, setSel] = useState<Planet | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const sorted = PLANETS.filter((p) => l.sort[p] !== "pool").length;
  const pool = PLANETS.filter((p) => l.sort[p] === "pool");
  const locked = l.sortStatus !== "idle";

  const move = (p: Planet, b: Bin) => {
    if (locked) return;
    if (l.sort[p] !== b) pop();
    setState((s) => ({ ...s, lesson: { ...s.lesson, sort: { ...s.lesson.sort, [p]: b } } }));
    setSel(null);
  };

  const check = () => {
    const wrong = PLANETS.filter((p) => (l.sort[p] === "rings") !== HAS_RINGS.includes(p));
    if (wrong.length) {
      setShakeKey((k) => k + 1);
      patchLesson({ sortStatus: "wrong", sortWrong: wrong, tries: l.tries + 1 });
    } else {
      pop("good");
      patchLesson({ sortStatus: "correct", sortWrong: [] });
    }
  };

  const tapBin = (b: Bin) => sel && move(sel, b);
  const binProps = { sel, setSel, tapBin, move, planets: l.sort, status: l.sortStatus, wrongList: l.sortWrong, shakeKey, locked, calm };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 min-h-0 px-14 pt-7 flex flex-col">
        <div className="flex items-center justify-between">
          <span className="t-eyebrow text-green">Question 4 of 5 · Sorting game</span>
          <Listen id="sort" text={SCREEN_TEXT.sort!} />
        </div>
        <h1 className="t-h1 mt-2">Sort the planets: which ones have rings?</h1>
        <p className="t-body text-muted mt-2">Drag each planet into a box — or tap a planet, then tap a box.</p>
        <div
          data-bin="pool"
          onClick={() => sel && l.sort[sel] !== "pool" && move(sel, "pool")}
          className="mt-4 rounded-card border border-line bg-white/60 px-4 min-h-[86px] flex items-center gap-3 flex-wrap py-3"
        >
          <span className="t-small font-semibold text-muted mr-1">{pool.length ? "Still to sort:" : "All sorted!"}</span>
          {pool.map((p) => (
            <PlanetChip key={p} p={p} selected={sel === p} wrong={false} good={false} shakeKey={shakeKey} locked={locked} onSelect={() => setSel(sel === p ? null : p)} onDrop={(t) => t && move(p, t)} calm={calm} />
          ))}
        </div>
        <div className="flex gap-5 mt-4 flex-1 min-h-0 pb-6">
          <BinBox b="rings" title="Has rings" color="var(--space)" soft="var(--space-soft)" {...binProps} />
          <BinBox b="none" title="No rings" color="var(--earth)" soft="var(--earth-soft)" {...binProps} />
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {l.sortStatus === "idle" ? (
          <motion.div
            key="bar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: calm ? 0 : 0.15 }}
            className="shrink-0 h-[92px] bg-white border-t border-line px-14 flex items-center justify-between"
          >
            <span className="t-body font-medium text-muted" aria-live="polite">{sorted} / 8 sorted</span>
            <Btn size="lg" variant={sorted === 8 ? "primary" : "secondary"} disabled={sorted < 8} onClick={check}>Check my sort</Btn>
          </motion.div>
        ) : (
          <Feedback
            key={l.sortStatus}
            good={l.sortStatus === "correct"}
            buddy={buddy}
            calm={calm}
            title={l.sortStatus === "correct" ? "You sorted them all!" : "So close — good thinking!"}
            body={
              l.sortStatus === "correct"
                ? "Saturn, Jupiter, Uranus, and Neptune all have rings. Mercury, Venus, Earth, and Mars don't."
                : `${l.sortWrong.length === 1 ? "One planet is" : `${l.sortWrong.length} planets are`} in the wrong box. Remember — faint rings count too!`
            }
            action={l.sortStatus === "correct" ? "Finish mission" : "Try again"}
            onAction={() => {
              if (l.sortStatus === "correct") {
                setState((s) => ({
                  ...s,
                  lesson: {
                    ...s.lesson,
                    complete: true,
                    confettiDone: false,
                    spaceExplored: s.lesson.complete ? s.lesson.spaceExplored : s.lesson.spaceExplored + 1,
                  },
                }));
                goStudent("complete");
              } else {
                setState((s) => ({
                  ...s,
                  lesson: {
                    ...s.lesson,
                    sortStatus: "idle",
                    sort: { ...s.lesson.sort, ...Object.fromEntries(s.lesson.sortWrong.map((p) => [p, "pool"])) },
                    sortWrong: [],
                  },
                }));
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface BinProps {
  b: "rings" | "none"; title: string; color: string; soft: string;
  sel: Planet | null; setSel: (p: Planet | null) => void; tapBin: (b: Bin) => void; move: (p: Planet, b: Bin) => void;
  planets: Record<Planet, Bin>; status: "idle" | "wrong" | "correct"; wrongList: Planet[]; shakeKey: number; locked: boolean; calm: boolean;
}

function BinBox({ b, title, color, soft, sel, setSel, tapBin, move, planets, status, wrongList, shakeKey, locked, calm }: BinProps) {
  const items = PLANETS.filter((p) => planets[p] === b);
  return (
    <div
      data-bin={b}
      role="button"
      tabIndex={sel ? 0 : -1}
      aria-label={sel ? `Put ${sel} in ${title}` : `${title} box`}
      onClick={() => tapBin(b)}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && sel) {
          e.preventDefault();
          tapBin(b);
        }
      }}
      className={`flex-1 rounded-panel border-[3px] border-dashed p-5 ${sel ? "cursor-pointer ring-4" : ""}`}
      style={{ borderColor: color, background: soft, ["--tw-ring-color" as string]: `color-mix(in srgb, ${color} 25%, transparent)` }}
    >
      <div className="flex items-baseline gap-3">
        <span className="t-h2" style={{ color }}>{title}</span>
        <span className="t-small font-medium text-muted">{items.length} sorted</span>
      </div>
      <div className="flex flex-wrap gap-3 mt-4">
        {items.map((p) => (
          <PlanetChip key={p} p={p} selected={sel === p} wrong={status === "wrong" && wrongList.includes(p)} good={status === "correct"} shakeKey={shakeKey} locked={locked} onSelect={() => setSel(sel === p ? null : p)} onDrop={(t) => (t ? move(p, t) : null)} calm={calm} />
        ))}
      </div>
    </div>
  );
}

function PlanetChip({ p, selected, wrong, good, shakeKey, locked, onSelect, onDrop, calm }: {
  p: Planet; selected: boolean; wrong: boolean; good: boolean; shakeKey: number; locked: boolean; calm: boolean;
  onSelect: () => void; onDrop: (bin: Bin | null) => void;
}) {
  const scale = useScale();
  const start = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const [d, setD] = useState<{ x: number; y: number } | null>(null);

  return (
    <motion.button
      type="button"
      initial={calm ? false : { scale: 0.9, opacity: 0.6 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 26 }}
      aria-pressed={selected}
      aria-label={`${p}${selected ? ", selected — now tap a box" : ""}${wrong ? ", needs another look" : ""}`}
      disabled={locked && !wrong}
      onPointerDown={(e) => {
        if (locked || e.button !== 0) return;
        start.current = { x: e.clientX, y: e.clientY };
        moved.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const dx = (e.clientX - start.current.x) / scale;
        const dy = (e.clientY - start.current.y) / scale;
        if (!moved.current && Math.hypot(dx, dy) < 6) return;
        moved.current = true;
        setD({ x: dx, y: dy });
      }}
      onPointerUp={(e) => {
        if (!start.current) return;
        start.current = null;
        if (moved.current) {
          const self = e.currentTarget;
          // Skip the dragged chip itself (it sits under the pointer) so we hit the box beneath it.
          const bin = document
            .elementsFromPoint(e.clientX, e.clientY)
            .filter((el) => !self.contains(el))
            .map((el) => (el as HTMLElement).closest?.("[data-bin]") as HTMLElement | null)
            .find(Boolean)?.dataset.bin as Bin | undefined;
          setD(null);
          onDrop(bin ?? null);
        }
      }}
      onPointerCancel={() => {
        start.current = null;
        setD(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (moved.current) {
          moved.current = false;
          return;
        }
        if (!locked) onSelect();
      }}
      style={{
        touchAction: "none",
        x: d?.x ?? 0,
        y: d?.y ?? 0,
        rotate: d ? 4 : 0,
        zIndex: d ? 40 : undefined,
      }}
      className={`relative inline-flex items-center gap-2.5 h-[56px] pl-2.5 pr-5 rounded-full bg-white border-2 select-none font-head font-semibold text-[19px] text-ink cursor-grab active:cursor-grabbing ${
        d ? "shadow-2xl border-space" : selected ? "border-space shadow-lg -translate-y-0.5" : wrong ? "border-amberline bg-[var(--amber-soft)]" : good ? "border-success" : "border-line shadow-sm"
      } ${wrong && !calm ? "shake" : ""}`}
      key={wrong ? `w${shakeKey}` : undefined}
    >
      <PlanetDot p={p} />
      {p}
    </motion.button>
  );
}

/* ---------------- s09 Need a hand? ---------------- */

const REASONS = ["I don't understand the question", "Can someone read it to me?", "I'm stuck on a word", "Something isn't working"];

export function HelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState("");
  const calm = useCalm();
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setReason(REASONS[0]);
    setNote("");
    const t = window.setTimeout(() => first.current?.focus(), 30);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-40 grid place-items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: calm ? 0 : 0.18 }}
        >
          <div className="absolute inset-0 bg-[rgb(35_61_0/0.35)]" onClick={onClose} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            initial={{ opacity: 0, y: calm ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: calm ? 0 : 12 }}
            transition={{ duration: calm ? 0 : 0.24, ease: EASE }}
            className="relative w-[600px] rounded-panel bg-white p-9 shadow-2xl"
          >
            <div className="flex items-center gap-4">
              <span className="grid place-items-center size-[60px] rounded-xl bg-[var(--amber-soft)] text-amber"><Hand size={30} aria-hidden /></span>
              <h2 id="help-title" className="t-h1 flex-1">Need a hand?</h2>
              <Listen id="help" text={`Need a hand? Choose one: ${REASONS.join(". ")}. Only Mr. West sees this.`} />
            </div>
            <div className="flex flex-col gap-2.5 mt-6" role="radiogroup" aria-label="What do you need?">
              {REASONS.map((r, i) => {
                const on = reason === r;
                return (
                  <button
                    key={r}
                    ref={i === 0 ? first : undefined}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setReason(r)}
                    className={`press flex items-center gap-4 min-h-[58px] px-5 rounded-xl border-2 text-left cursor-pointer ${on ? "border-green bg-[var(--success-soft)]" : "border-line bg-white"}`}
                  >
                    <span className={`grid place-items-center size-6 rounded-full border-2 ${on ? "border-green" : "border-muted"}`}>
                      {on && <span className="size-3 rounded-full bg-green" />}
                    </span>
                    <span className="t-lg font-medium text-ink">{r}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center rounded-xl bg-sage pr-1">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Want to say more? (optional)" aria-label="Want to say more? (optional)" className="flex-1 h-[52px] bg-transparent px-4 t-body outline-none" />
              <IconBtn label="Voice note" className="bg-transparent border-0" onClick={() => toast("Voice notes aren't in this prototype — you can type instead.")}>
                <Mic size={20} />
              </IconBtn>
            </div>
            <p className="mt-3 inline-flex items-center gap-2 t-small text-muted"><ShieldCheck size={16} className="text-green" aria-hidden /> Only Mr. West sees this</p>
            <div className="grid grid-cols-2 gap-4 mt-5">
              <Btn variant="secondary" size="lg" onClick={onClose}>Keep trying</Btn>
              <Btn
                size="lg"
                onClick={() => {
                  sendHelp(reason, note);
                  onClose();
                  toast("Sent — Mr. West is on his way", { tone: "success" });
                }}
              >
                Send to Mr. West
              </Btn>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- s10 Mission complete ---------------- */

function triesText(n: number) {
  if (n <= 0) return "You stuck with it — like a real scientist.";
  return `You tried again ${n === 1 ? "once" : n === 2 ? "twice" : `${n} times`} — like a real scientist.`;
}

export function MissionComplete() {
  const l = useStore((s) => s.lesson);
  const buddy = useStore((s) => s.profile.buddy);
  const calm = useCalm();
  const [showConfetti] = useState(() => !l.confettiDone && !calm);
  useEffect(() => {
    if (!l.confettiDone) patchLesson({ confettiDone: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const feels = [
    { k: "Still curious", b: "nova" as const },
    { k: "Getting it", b: "sprout" as const },
    { k: "I could teach it!", b: "bubbles" as const },
  ];
  return (
    <div className="relative min-h-full bg-forest px-16 pt-10 pb-10 overflow-hidden">
      {showConfetti && <Confetti />}
      <div className="relative flex flex-col items-center">
        <BuddyCoin id={buddy} size={136} bob wave />
        <h1 className="font-head font-semibold text-white text-[calc(52px*var(--ts))] mt-5">Mission complete!</h1>
        <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/12 px-5 py-2 t-body text-white">
          <Sparkles size={16} className="text-sun" aria-hidden /> {triesText(l.tries)}
        </span>
      </div>
      <div className="relative grid grid-cols-3 gap-5 mt-8">
        <section className="rounded-panel bg-white p-6">
          <h2 className="t-h3 text-[22px]">Now I can…</h2>
          {["Name the four planets that have rings", "Explain what Saturn's rings are made of", "Spot rings in a telescope photo"].map((t) => (
            <div key={t} className="flex items-start gap-3 mt-3 t-body">
              <CircleCheck size={20} className="text-success shrink-0 mt-0.5" aria-hidden /> {t}
            </div>
          ))}
        </section>
        <section className="rounded-panel bg-white p-6">
          <h2 className="t-h3 text-[22px]" id="feel">How do you feel about rings now?</h2>
          <div className="grid grid-cols-3 gap-2 mt-4" role="radiogroup" aria-labelledby="feel">
            {feels.map((f) => {
              const on = l.feel === f.k;
              return (
                <button
                  key={f.k}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    pop();
                    patchLesson({ feel: f.k });
                  }}
                  className={`press rounded-card border-2 flex flex-col items-center gap-1 py-3 px-1 cursor-pointer ${on ? "border-green bg-[var(--success-soft)]" : "border-transparent bg-sage"}`}
                >
                  <Buddy id={f.b} size={58} />
                  <span className="t-small font-medium text-ink text-center leading-tight">{f.k}</span>
                </button>
              );
            })}
          </div>
        </section>
        <section className="rounded-panel bg-[var(--matter-soft)] p-6 flex flex-col">
          <h2 className="t-h3 text-[22px] inline-flex items-center gap-2"><House size={22} className="text-matter" aria-hidden /> Try it at home</h2>
          <p className="t-body mt-2 font-semibold text-ink">Paper-plate ring model</p>
          <p className="t-body">Steps sent to your family.</p>
          <p className="mt-auto t-small font-medium text-matter">10 minutes · kitchen table</p>
        </section>
      </div>
      <div className="relative flex justify-center gap-5 mt-8">
        <Btn variant="secondary" size="lg" onClick={() => goStudent("s03", -1)}>Back to Space &amp; Stars</Btn>
        <Btn
          size="lg"
          onClick={() => {
            setState((s) => ({ ...s, nav: { ...s.nav, nextLesson: "Shadows on the move" } }));
            goStudent("next");
          }}
        >
          Next: Shadows on the move
        </Btn>
      </div>
    </div>
  );
}

function Confetti() {
  const pieces = useMemo(() => {
    const colors = ["var(--sun)", "var(--leaf)", "var(--space)", "var(--matter)", "var(--life)"];
    return Array.from({ length: 50 }, (_, i) => ({
      left: Math.random() * 100,
      dx: `${(Math.random() - 0.5) * 160}px`,
      rot: `${(Math.random() - 0.5) * 720}deg`,
      dur: `${1.1 + Math.random() * 0.6}s`,
      delay: `${Math.random() * 0.25}s`,
      color: colors[i % colors.length],
    }));
  }, []);
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{ left: `${p.left}%`, background: p.color, ["--dx" as string]: p.dx, ["--rot" as string]: p.rot, ["--dur" as string]: p.dur, ["--delay" as string]: p.delay }}
        />
      ))}
    </div>
  );
}

