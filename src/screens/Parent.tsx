import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, BatteryFull, Bell, Camera, Check, ChartNoAxesColumn, ChevronDown, ChevronRight, CircleCheck, FlaskConical,
  Flashlight, Globe, Hand, House, Lightbulb, MessageSquare, Pause, Play, RotateCcw, ShieldCheck, Signal, Star, Sun, Video, Wifi,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollReset, ToastLayer } from "../App";
import { goParent, sendMessage, setNav, setState, useStore, type ParentScreen } from "../store";
import { Btn, Buddy, BuddyCoin, Chip, EASE, IconBtn, Initials, Logo, Page, ProgressBar, toast, useCalm } from "../ui";
import { Attachment } from "./Teacher";

export function ParentApp() {
  const screen = useStore((s) => s.nav.parent);
  const dir = useStore((s) => s.nav.dir);
  const calm = useCalm("other");
  const tabbed = screen !== "p01";
  return (
    <div className="absolute inset-0 flex flex-col bg-sage overflow-hidden rounded-[34px]">
      <StatusBar />
      <div className="relative flex-1 min-h-0">
        <AnimatePresence mode="wait" initial={false}>
          <Page k={screen} dir={dir} calm={calm} className="absolute inset-0">
            <ScrollReset k={screen} className="absolute inset-0 scroll-y">
              {screen === "p01" && <Join />}
              {screen === "p02" && <Home />}
              {screen === "p03" && <AbsentKit />}
              {screen === "p04" && <Experiment />}
              {screen === "p05" && <Learning />}
              {screen === "p06" && <ParentMessages />}
              {screen === "p07" && <Replays />}
            </ScrollReset>
          </Page>
        </AnimatePresence>
      </div>
      {tabbed && <BottomNav screen={screen} />}
      <ToastLayer className="top-12 left-3 right-3 [&>div]:max-w-none" />
    </div>
  );
}

function StatusBar() {
  return (
    <div className="shrink-0 h-[44px] px-7 flex items-center justify-between text-[15px] font-semibold text-black" aria-hidden>
      9:41
      <span className="flex items-center gap-1.5"><Signal size={16} /><Wifi size={16} /><BatteryFull size={20} /></span>
    </div>
  );
}

function BottomNav({ screen }: { screen: ParentScreen }) {
  const active = screen === "p02" || screen === "p03" || screen === "p04" ? "p02" : screen;
  const tabs: { k: ParentScreen; l: string; i: ReactNode }[] = [
    { k: "p02", l: "Home", i: <House size={22} /> },
    { k: "p05", l: "Learning", i: <ChartNoAxesColumn size={22} /> },
    { k: "p06", l: "Messages", i: <MessageSquare size={22} /> },
    { k: "p07", l: "Replays", i: <Video size={22} /> },
  ];
  return (
    <nav aria-label="Parent" className="shrink-0 h-[84px] bg-white border-t border-line grid grid-cols-4 px-2 pb-3">
      {tabs.map((t) => {
        const on = active === t.k;
        return (
          <button key={t.k} type="button" aria-current={on ? "page" : undefined} onClick={() => goParent(t.k)} className="press flex flex-col items-center justify-center gap-1 cursor-pointer">
            <span className={`grid place-items-center w-14 h-8 rounded-full ${on ? "bg-mint text-forest" : "text-muted"}`}>{t.i}</span>
            <span className={`text-[12px] ${on ? "font-semibold text-forest" : "text-muted"}`}>{t.l}</span>
          </button>
        );
      })}
    </nav>
  );
}

function Back({ to, title }: { to: ParentScreen; title: string }) {
  return (
    <div className="flex items-center gap-3 px-5 pt-2 pb-3">
      <IconBtn label="Back" onClick={() => goParent(to, -1)}><ArrowLeft size={20} /></IconBtn>
      <h1 className="t-h2">{title}</h1>
    </div>
  );
}

const card = "rounded-card bg-white p-4";

/* ---------------- p01 Join Jaiden's class ---------------- */

function Join() {
  const [code, setCode] = useState("WEST-5-7KQ");
  const [email, setEmail] = useState("milly.miller@email.com");
  const spanish = useStore((s) => s.parentSpanish);
  return (
    <form
      className="min-h-full px-5 pt-4 pb-6 flex flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        if (!code.trim()) return;
        if (code.trim().toUpperCase() !== "WEST-5-7KQ") toast("That isn't the demo code (WEST-5-7KQ), but we'll let you in for the demo.");
        goParent("p02");
      }}
    >
      <Logo h={40} className="self-start" />
      <div className="flex gap-6 mt-5 items-end">
        <Buddy id="sprout" size={74} bob />
        <Buddy id="bubbles" size={64} bob />
        <Buddy id="nova" size={56} bob />
      </div>
      <h1 className="t-h1 mt-6">Join Jaiden's class</h1>
      <p className="t-body text-muted mt-1">Enter the code from Mr. West.</p>
      <label htmlFor="fam-code" className="t-small font-semibold text-ink mt-5">Family code</label>
      <input id="fam-code" value={code} onChange={(e) => setCode(e.target.value)} className="mt-1.5 h-12 rounded-xl border-2 border-green bg-white px-4 t-body outline-none uppercase" />
      <label htmlFor="fam-email" className="t-small font-semibold text-ink mt-4">Your email</label>
      <input id="fam-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-12 rounded-xl border border-line bg-white px-4 t-body outline-none focus:border-green" />
      <div className="t-small font-semibold text-ink mt-4" id="lang">Language for messages</div>
      <div className="mt-1.5 grid grid-cols-2 rounded-xl bg-white border border-line p-1" role="radiogroup" aria-labelledby="lang">
        {[["English", false], ["Español", true]].map(([l, v]) => (
          <button key={l as string} type="button" role="radio" aria-checked={spanish === v} onClick={() => setState((s) => ({ ...s, parentSpanish: v as boolean }))} className={`press h-11 rounded-lg t-body cursor-pointer ${spanish === v ? "bg-mint font-semibold text-forest" : "text-muted"}`}>
            {l}
          </button>
        ))}
      </div>
      <Btn type="submit" size="lg" className="w-full mt-auto" disabled={!code.trim()}>Join class</Btn>
      <p className="mt-3 text-center t-small text-muted inline-flex items-center justify-center gap-1.5"><ShieldCheck size={15} className="text-green" aria-hidden /> No ads · Private to your school</p>
    </form>
  );
}

/* ---------------- p02 Home ---------------- */

function Home() {
  const att = useStore((s) => s.attendance["Jaiden Miller"]);
  const l = useStore((s) => s.lesson);
  const ringDone = useStore((s) => s.journal.ringModelDone);
  const lastWest = useStore((s) => [...s.threads.milly].reverse().find((m) => m.from === "teacher"));
  const spanish = useStore((s) => s.parentSpanish);
  const step = l.complete ? 6 : 3;
  return (
    <div className="px-4 pb-5">
      <div className="flex items-start justify-between px-1 pt-1">
        <div>
          <h1 className="t-h1 text-[28px]">Hi, Milly</h1>
          <button type="button" onClick={() => toast("Jaiden is the only child linked to this account.")} className="press mt-1 inline-flex items-center gap-2 min-h-10 pl-1 pr-3 rounded-full bg-white border border-line t-small font-medium cursor-pointer">
            <Buddy id="sprout" size={30} /> Jaiden · Grade 5 <ChevronDown size={14} aria-hidden />
          </button>
        </div>
        <IconBtn label="Notifications — messages" onClick={() => goParent("p06")}><Bell size={19} /></IconBtn>
      </div>
      <div className={`mt-4 rounded-card px-4 py-3.5 flex items-center gap-3 ${att === "absent" ? "bg-[var(--matter-soft)]" : "bg-mint"}`}>
        <CircleCheck size={24} className={att === "absent" ? "text-matter" : "text-green"} aria-hidden />
        <div>
          <div className="t-h3 text-[18px]">{att === "absent" ? "Jaiden is marked absent today" : "Jaiden is at school"}</div>
          <div className="t-small text-muted">{att === "absent" ? "A catch-up kit will arrive tonight" : att === "late" ? "Arrived late · Room 112" : "Checked in 8:42 AM · Room 112"}</div>
        </div>
      </div>
      <div className={`${card} mt-3`}>
        <div className="flex items-center justify-between">
          <h2 className="t-h3 text-[18px]">This week in science</h2>
          <Chip className="bg-[var(--space-soft)] text-space">Space &amp; Stars</Chip>
        </div>
        <p className="t-body mt-2">{l.complete ? "Jaiden finished “Planets & their rings” today — he can name the four planets with rings!" : "Jaiden is finding out which planets have rings — and what the rings are made of."}</p>
        <div className="flex items-center gap-3 mt-3">
          <ProgressBar value={step / 6} color="var(--space)" track="var(--sage)" h={6} label="Lesson progress" />
          <span className="t-small text-muted whitespace-nowrap">{step} / 6</span>
        </div>
        <div className="mt-3 rounded-xl bg-[var(--amber-soft)] px-3.5 py-3 flex gap-2.5 t-small font-medium text-ink">
          <MessageSquare size={17} className="text-amber shrink-0 mt-0.5" aria-hidden /> Ask him at dinner: “What are Saturn's rings made of?”
        </div>
      </div>
      <div className="mt-3 rounded-card bg-[var(--matter-soft)] p-4 flex items-center gap-3">
        <span className="grid place-items-center size-12 rounded-xl bg-white text-matter"><FlaskConical size={22} /></span>
        <div className="flex-1">
          <div className="t-small font-semibold text-matter">Try together tonight</div>
          <div className="t-h3 text-[18px]">Paper-plate ring model</div>
          <div className="t-small text-muted">10 min</div>
        </div>
        {ringDone ? (
          <Chip className="bg-white text-success font-semibold"><Check size={14} aria-hidden /> Done</Chip>
        ) : (
          <Btn size="sm" onClick={() => { setNav({ experiment: "ring" }); goParent("p04"); }}>Start</Btn>
        )}
      </div>
      {lastWest && (
        <button type="button" onClick={() => goParent("p06")} className={`press ${card} mt-3 w-full text-left cursor-pointer`}>
          <div className="flex items-center gap-3">
            <Initials text="BW" size={36} />
            <div className="flex-1"><div className="t-body font-semibold text-ink">Mr. West</div><div className="t-small text-muted">{lastWest.time} AM</div></div>
            <span className="size-2.5 rounded-full bg-green" aria-hidden />
          </div>
          <p className="t-small text-text mt-2 line-clamp-3">{spanish && lastWest.es ? lastWest.es : lastWest.en}</p>
        </button>
      )}
    </div>
  );
}

/* ---------------- p03 Absent kit ---------------- */

function AbsentKit() {
  const done = useStore((s) => s.kitDone);
  return (
    <div className="pb-5">
      <Back to="p05" title="Tuesday, Dec 1" />
      <div className="px-4">
        <div className="rounded-card bg-forest p-5">
          <div className="flex items-center gap-3">
            <BuddyCoin id="sprout" size={52} />
            <h2 className="font-head font-semibold text-white text-[24px] leading-tight">We missed Jaiden today!</h2>
          </div>
          <p className="t-small text-white/85 mt-3">What the class explored + a 10-min experiment.</p>
        </div>
        <div className={`${card} mt-3`}>
          <h2 className="t-h3 text-[18px]">What we explored</h2>
          {[
            [<Sun size={18} />, "The Sun is a star — the closest one to Earth."],
            [<Star size={18} />, "Other stars can be just as bright, but they're much farther away."],
            [<Lightbulb size={18} />, "That's why the Sun looks bigger and brighter in our sky."],
          ].map(([i, t]) => (
            <div key={t as string} className="flex gap-3 mt-3 t-small text-ink">
              <span className="grid place-items-center size-7 rounded-md bg-[var(--sun-soft)] text-amber shrink-0">{i}</span> {t}
            </div>
          ))}
        </div>
        <button type="button" onClick={() => { setNav({ experiment: "flashlight" }); goParent("p04"); }} className="press mt-3 w-full rounded-card bg-[var(--space-soft)] p-4 flex items-center gap-3 text-left cursor-pointer">
          <span className="grid place-items-center size-12 rounded-xl bg-white text-space"><Flashlight size={22} /></span>
          <span className="flex-1"><span className="block t-h3 text-[18px]">Flashlight stars</span><span className="t-small text-muted">10 min</span></span>
          {done ? <Chip className="bg-white text-success font-semibold"><Check size={14} aria-hidden /> Done</Chip> : <ChevronRight size={20} className="text-muted" aria-hidden />}
        </button>
        <Btn size="lg" className="w-full mt-4" onClick={() => { setNav({ experiment: "flashlight" }); goParent("p04"); }}>{done ? "See the experiment again" : "Start experiment"}</Btn>
        <Btn size="lg" variant="secondary" className="w-full mt-3" onClick={() => goParent("p06")}>Message</Btn>
      </div>
    </div>
  );
}

/* ---------------- p04 Experiment (Flashlight stars · Paper-plate ring model) ---------------- */

const EXPERIMENTS = {
  flashlight: {
    title: "Flashlight stars",
    meta: ["10 min", "5-ESS1", "Any room"],
    need: "Flashlight · dark room · Jaiden",
    steps: [
      "Lights off. Jaiden holds the flashlight next to you.",
      "He walks to the far side, still pointing it at you.",
      "Did it look dimmer? Only the distance changed.",
      "The Sun is a close star. Others are just farther away.",
    ],
    ask: "“Is the Sun the biggest star?”",
    say: "Say: “Lots of stars are bigger — the Sun is just closest.”",
    msg: {
      en: "We did it! Flashlight stars is done — Jaiden says the Sun only looks brightest because it's the closest star.",
      es: "¡Lo hicimos! Terminamos Estrellas con linterna — Jaiden dice que el Sol solo parece el más brillante porque es la estrella más cercana.",
    },
  },
  ring: {
    title: "Paper-plate ring model",
    meta: ["10 min", "5-ESS1", "Kitchen table"],
    need: "Paper plate · scissors · Jaiden",
    steps: [
      "Cut a circle from the middle of a paper plate — that's Saturn.",
      "The plate that's left is the ring. Slide Saturn back in, tilted.",
      "Rings are chunks of ice and rock — add bits of foil for the chunks.",
      "Ask Jaiden which other planets have rings.",
    ],
    ask: "“Why can't we see Jupiter's rings?”",
    say: "Say: “They're thin and faint — Saturn's are wide and bright.”",
    msg: {
      en: "We did it! Paper-plate ring model is done — Jaiden added foil for the ice chunks.",
      es: "¡Lo hicimos! Terminamos el modelo de anillos con plato de papel — Jaiden agregó papel aluminio para los trozos de hielo.",
    },
  },
};

function Experiment() {
  const which = useStore((s) => s.nav.experiment);
  const done = useStore((s) => (which === "flashlight" ? s.kitDone : s.journal.ringModelDone));
  const [checked, setChecked] = useState<number[]>([]);
  const e = EXPERIMENTS[which];
  const finish = () => {
    setState((s) =>
      which === "flashlight" ? { ...s, kitDone: true } : { ...s, journal: { ...s.journal, ringModelDone: true } },
    );
    sendMessage("milly", "parent", e.msg.en, e.msg.es);
    toast("Sent to Mr. West — nice work, science partners!");
    goParent(which === "flashlight" ? "p05" : "p02");
  };
  return (
    <div className="pb-5">
      <Back to={which === "flashlight" ? "p03" : "p02"} title={e.title} />
      <div className="px-4">
        <div className="flex gap-2 -mt-1">
          {e.meta.map((m, i) => <Chip key={m} className={i === 1 ? "bg-[var(--space-soft)] text-space" : "text-muted"}>{m}</Chip>)}
        </div>
        <div className={`${card} mt-3`}>
          <h2 className="t-h3 text-[18px]">You'll need</h2>
          <p className="t-small text-muted mt-1">{e.need}</p>
        </div>
        <div className={`${card} mt-3`}>
          <h2 className="t-h3 text-[18px]">Steps</h2>
          {e.steps.map((t, i) => {
            const on = checked.includes(i) || done;
            return (
              <button key={t} type="button" aria-pressed={on} onClick={() => setChecked(on ? checked.filter((c) => c !== i) : [...checked, i])} className="press w-full flex gap-3 mt-2.5 text-left cursor-pointer min-h-11 items-start">
                <span className={`grid place-items-center size-7 rounded-full shrink-0 t-small font-semibold ${on ? "bg-green text-white" : i === 0 ? "bg-green text-white" : "bg-sage text-ink"}`}>{on ? <Check size={15} /> : i + 1}</span>
                <span className={`t-small ${on ? "text-muted" : "text-ink"}`}>{t}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 rounded-card bg-[var(--amber-soft)] p-4">
          <div className="t-h3 text-[17px] inline-flex items-center gap-2"><MessageSquare size={17} className="text-amber" aria-hidden /> If he asks…</div>
          <p className="t-small font-semibold text-ink mt-1.5">{e.ask}</p>
          <p className="t-small text-ink mt-1">{e.say}</p>
        </div>
        {done ? (
          <div className="mt-4 rounded-card bg-mint p-4 t-body font-semibold text-forest inline-flex w-full items-center gap-2"><CircleCheck size={20} aria-hidden /> Done — Mr. West has been told.</div>
        ) : (
          <Btn size="lg" className="w-full mt-4" onClick={finish}>We did it! Tell Mr. West</Btn>
        )}
      </div>
    </div>
  );
}

/* ---------------- p05 Jaiden's learning ---------------- */

function Learning() {
  const kitDone = useStore((s) => s.kitDone);
  const l = useStore((s) => s.lesson);
  const [sel, setSel] = useState(8);
  const days = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12];
  return (
    <div className="px-4 pb-5">
      <h1 className="t-h1 text-[28px] px-1 pt-1">Jaiden's learning</h1>
      <div className={`${card} mt-4`}>
        <div className="flex items-center justify-between">
          <h2 className="t-h3 text-[17px]">Attendance · December</h2>
          <span className="t-small text-muted">4 of 5 days</span>
        </div>
        <div className="grid grid-cols-5 gap-2 mt-3 text-center t-small text-muted">
          {["M", "T", "W", "T", "F"].map((d, i) => <span key={i}>{d}</span>)}
          {days.map((d) => {
            const missed = d === 2;
            const past = d <= 5;
            const today = d === 8;
            return (
              <button
                key={d}
                type="button"
                aria-label={missed ? `December ${d}: missed — ${kitDone ? "kit done" : "catch-up kit waiting"}` : `December ${d}${past ? ": present" : today ? ": today" : ": upcoming"}`}
                onClick={() => {
                  setSel(d);
                  if (missed) goParent("p03");
                  else if (!past && !today) toast(`December ${d} hasn't happened yet.`);
                  else if (today) toast("Today: Jaiden checked in at 8:42 AM.");
                  else toast(`December ${d}: Jaiden was at school.`);
                }}
                className={`press h-12 rounded-lg flex flex-col items-center justify-center cursor-pointer font-semibold ${missed ? "bg-[var(--matter-soft)] text-ink" : past ? "bg-mint text-ink" : "bg-sage text-muted font-normal"} ${sel === d ? "ring-2 ring-forest" : ""}`}
              >
                {d}
                {(past || missed) && <span className={`size-1.5 rounded-full ${missed ? "bg-matter" : "bg-green"}`} />}
              </button>
            );
          })}
        </div>
        <div className="flex gap-4 mt-3 t-small text-muted">
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-green" /> Present</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-matter" /> {kitDone ? "Missed · kit done" : "Missed · kit waiting"}</span>
        </div>
      </div>
      <div className={`${card} mt-3`}>
        <h2 className="t-h3 text-[17px]">Science units</h2>
        {[
          { t: "Space & Stars", s: "Growing", v: l.spaceExplored / 6, c: "var(--space)", bg: "var(--space-soft)" },
          { t: "Earth's Systems", s: "Got it!", v: 1, c: "var(--earth)", bg: "var(--mint)" },
          { t: "Ecosystems", s: "Getting started", v: 0.35, c: "var(--life)", bg: "var(--life-soft)" },
        ].map((u) => (
          <div key={u.t} className="mt-3">
            <div className="flex items-center justify-between">
              <span className="t-body font-semibold text-ink">{u.t}</span>
              <Chip style={{ background: u.bg, color: u.c }}>{u.s}</Chip>
            </div>
            <ProgressBar value={u.v} color={u.c} track="var(--sage)" h={6} className="mt-1.5" label={`${u.t} progress`} />
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-card bg-[var(--amber-soft)] p-4">
        <div className="flex items-center gap-2.5"><Initials text="BW" size={30} /><span className="t-h3 text-[17px]">Note from Mr. West</span></div>
        <p className="t-small text-ink mt-2">Jaiden is great at explaining his thinking out loud. He's still practicing the order of the planets — a silly sentence can help!</p>
      </div>
    </div>
  );
}

/* ---------------- p06 Messages ---------------- */

function ParentMessages() {
  const msgs = useStore((s) => s.threads.milly);
  const spanish = useStore((s) => s.parentSpanish);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length]);
  const QUICK = [
    { en: "Thank you!", es: "¡Gracias!" },
    { en: "Can we talk this week?", es: "¿Podemos hablar esta semana?" },
  ];
  const send = (en: string, es?: string) => sendMessage("milly", "parent", en, es);
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 px-4 pt-1 pb-2 bg-sage">
        <IconBtn label="Back" onClick={() => goParent("p02", -1)}><ArrowLeft size={20} /></IconBtn>
        <Initials text="BW" size={40} />
        <div><div className="t-h3 text-[18px]">Mr. West</div><div className="t-small text-muted">Grade 5 Science</div></div>
      </div>
      <div className="flex-1 scroll-y px-4 pb-3 flex flex-col gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={spanish}
          onClick={() => setState((s) => ({ ...s, parentSpanish: !s.parentSpanish }))}
          className={`press self-center inline-flex items-center gap-2 min-h-10 px-4 rounded-full border t-small font-semibold cursor-pointer ${spanish ? "bg-green text-white border-green" : "bg-white text-green border-line"}`}
        >
          <Globe size={15} aria-hidden /> {spanish ? "View in English" : "Ver en español"}
        </button>
        <AnimatePresence initial={false}>
          {msgs.map((m) => {
            const mine = m.from === "parent";
            const txt = spanish ? m.es ?? m.en : m.en;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
                className={`max-w-[290px] rounded-card px-4 py-3 ${mine ? "self-end bg-green text-white" : "self-start bg-white text-ink"}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p key={txt} className="t-small" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                    {txt}
                  </motion.p>
                </AnimatePresence>
                {spanish && !m.es && <p className={`text-[12px] mt-1 ${mine ? "text-white/70" : "text-muted"}`}>(typed message — not translated)</p>}
                {m.attachment && <div className="[&>div]:w-full [&>div]:h-[120px] [&>div]:bg-white/85"><Attachment name={m.attachment} /></div>}
                <div className={`text-[12px] mt-1.5 ${mine ? "text-white/75" : "text-muted"}`}>{mine ? `${m.time} · ${spanish ? "Leído" : "Read"}` : `Mr. West · ${m.time}`}</div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={end} />
      </div>
      <div className="px-4 pb-2 flex gap-2 flex-wrap">
        {QUICK.map((q) => (
          <button key={q.en} type="button" onClick={() => send(q.en, q.es)} className="press min-h-10 px-3.5 rounded-full bg-white border border-line t-small font-medium text-ink cursor-pointer">
            {spanish ? q.es : q.en}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          send(draft.trim());
          setDraft("");
        }}
        className="flex items-center gap-2 px-3 py-2.5 bg-white border-t border-line"
      >
        <IconBtn label="Add a photo" className="border-0" onClick={() => toast("Photos are demo-only in this prototype.")}><Camera size={19} /></IconBtn>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message Mr. West…" aria-label="Message Mr. West" className="flex-1 min-w-0 h-11 rounded-full bg-sage px-4 t-small outline-none" />
        <button type="submit" aria-label="Send" disabled={!draft.trim()} className="press grid place-items-center size-11 rounded-full bg-green text-white cursor-pointer disabled:opacity-40">
          <ArrowRight size={19} />
        </button>
      </form>
    </div>
  );
}

/* ---------------- p07 Replays — a replay of Jaiden's session, not a video file ---------------- */

const DURATION = 520; // 8:40
const MOMENTS = [
  { t: 130, l: "Tried again", i: <RotateCcw size={16} />, c: "text-amber bg-[var(--amber-soft)]" },
  { t: 185, l: "Asked for help", i: <Hand size={16} />, c: "text-amber bg-[var(--amber-soft)]" },
  { t: 340, l: "Got it!", i: <Check size={16} />, c: "text-success bg-mint" },
];
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Replays() {
  const [t, setT] = useState(130);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((x) => {
        const n = Math.min(DURATION, x + dt * 30); // 30× speed so the demo replay takes ~17 s
        if (n >= DURATION) setPlaying(false);
        return n;
      });
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);

  const current = [...MOMENTS].reverse().find((m) => t >= m.t);
  const answer = t >= 340 ? "B" : t >= 130 ? "A" : null;
  return (
    <div className="px-4 pb-5">
      <h1 className="t-h1 text-[28px] px-1 pt-1">Replays</h1>
      <div className="mt-4 flex gap-3">
        <div className="relative w-[124px] h-[110px] rounded-xl overflow-hidden shrink-0 bg-black">
          <img src="/images/photos/saturn.jpg" width={124} height={110} alt="Replay still: Saturn question" className="size-full object-cover" />
          <button type="button" aria-label={playing ? "Pause replay" : "Play replay"} onClick={() => { if (t >= DURATION) setT(0); setPlaying(!playing); }} className="press absolute inset-0 m-auto grid place-items-center size-12 rounded-full bg-white/90 text-forest cursor-pointer">
            {playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
          </button>
        </div>
        <div className="flex-1">
          <div className="t-small font-semibold text-ink leading-snug">Which planet has the biggest, brightest rings?</div>
          {[["A", "Jupiter"], ["B", "Saturn"], ["C", "Mars"]].map(([k, o]) => (
            <div key={k} className={`mt-1 rounded-md px-2.5 py-1 text-[13px] border transition-colors ${answer === k ? (k === "B" ? "bg-mint border-success" : "bg-[var(--amber-soft)] border-amberline") : "bg-white border-transparent"}`}>
              {k}  {o}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 rounded-card bg-forest px-4 pt-4 pb-3">
        <div
          className="relative h-2 rounded-full bg-white/20 cursor-pointer"
          role="slider"
          tabIndex={0}
          aria-label="Replay position"
          aria-valuemin={0}
          aria-valuemax={DURATION}
          aria-valuenow={Math.round(t)}
          aria-valuetext={fmt(t)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setT((x) => Math.min(DURATION, x + 10));
            if (e.key === "ArrowLeft") setT((x) => Math.max(0, x - 10));
          }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setT(((e.clientX - r.left) / r.width) * DURATION);
          }}
        >
          <div className="absolute inset-y-0 left-0 rounded-full bg-leaf" style={{ width: `${(t / DURATION) * 100}%` }} />
          {MOMENTS.map((m) => (
            <span key={m.t} className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-3 rounded-full ring-2 ring-forest ${t >= m.t ? "bg-sun" : "bg-white/60"}`} style={{ left: `${(m.t / DURATION) * 100}%` }} />
          ))}
        </div>
        <div className="flex justify-between mt-2.5 text-[12px] text-white/85">
          <span>{fmt(t)}</span>
          <span>Planets &amp; their rings · 9:12 AM</span>
          <span>{fmt(DURATION)}</span>
        </div>
      </div>
      <div className={`${card} mt-3`}>
        <h2 className="t-h3 text-[17px]">Moments</h2>
        {MOMENTS.map((m) => {
          const on = current?.t === m.t;
          return (
            <button key={m.t} type="button" onClick={() => { setT(m.t); setPlaying(false); }} aria-current={on} className={`press w-full flex items-center gap-3 mt-1.5 min-h-11 px-2 rounded-lg text-left cursor-pointer ${on ? "bg-sage" : ""}`}>
              <span className={`grid place-items-center size-7 rounded-md ${m.c}`}>{m.i}</span>
              <span className="flex-1 t-small font-medium text-ink">{m.l}</span>
              <span className="t-small text-muted">{fmt(m.t)}</span>
            </button>
          );
        })}
      </div>
      <div className={`${card} mt-3`}>
        {[["Our star, the Sun", "Fri · 8 min"], ["Rain in a jar", "Thu · 6 min"]].map(([n, m]) => (
          <button key={n} type="button" onClick={() => toast(`Only today's replay is in this prototype — “${n}” would play the same way.`)} className="press w-full flex items-center gap-3 min-h-12 text-left cursor-pointer">
            <span className="grid place-items-center size-9 rounded-lg bg-[var(--space-soft)] text-space"><Video size={17} /></span>
            <span className="flex-1"><span className="block t-small font-semibold text-ink">{n}</span><span className="text-[12px] text-muted">{m}</span></span>
            <ChevronRight size={18} className="text-muted" aria-hidden />
          </button>
        ))}
      </div>
      <p className="mt-3 t-small text-muted inline-flex items-start gap-1.5"><ShieldCheck size={15} className="text-green shrink-0 mt-0.5" aria-hidden /> Private to you and Mr. West · deleted after 30 days</p>
    </div>
  );
}
