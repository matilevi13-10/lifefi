import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, Bell, CalendarCheck, Camera, Check, ChartNoAxesColumn, Clock, Eye, FlaskConical, Globe, Hand, LayoutGrid,
  Lightbulb, MessageSquare, Monitor, Paperclip, Play, RotateCcw, Search, ShieldCheck, Sparkles, Users, VolumeX,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ScrollReset, ToastLayer } from "../App";
import {
  CUES, fireCue, getState, goTeacher, patchLesson, patchSettings, relTime, resolveHelp, ROSTER, sendMessage, setNav, setState,
  uid, useStore, type Att, type BuddyId, type CueId, type HelpReq, type TeacherScreen, type ThreadId,
} from "../store";
import { Btn, BuddyCoin, BuddyAvatar, Chip, EASE, IconBtn, Initials, Logo, Page, ProgressBar, toast, Toggle, useCalm } from "../ui";
import { TeacherSignIn } from "./Onboarding";

/* search is shared by every teacher screen's header */
let searchQ = "";
const searchListeners = new Set<() => void>();
function useSearch(): [string, (v: string) => void] {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    searchListeners.add(l);
    return () => void searchListeners.delete(l);
  }, []);
  return [searchQ, (v) => {
    searchQ = v;
    searchListeners.forEach((l) => l());
  }];
}

export function TeacherApp() {
  const screen = useStore((s) => s.nav.teacher);
  const dir = useStore((s) => s.nav.dir);
  const unseen = useStore((s) => s.unseenHelp);
  const calm = useCalm("other");

  // A new help request slides in once as a toast (the only thing allowed to demand attention).
  useEffect(() => {
    if (!unseen.length || screen === "o03") return;
    const s = getState();
    unseen.forEach((id) => {
      const r = s.help.find((h) => h.id === id);
      if (r)
        toast(`${r.short} needs help`, {
          title: "New help request",
          action: { label: "View", run: () => { setNav({ helpFocus: id }); goTeacher("t04"); } },
        });
    });
    setState((x) => ({ ...x, unseenHelp: [] }));
  }, [unseen, screen]);

  if (screen === "o03") return <TeacherSignIn />;
  if (screen === "t06") return (
    <div className="absolute inset-0">
      <ClassBoard />
      <ToastLayer className="top-6 right-6" />
    </div>
  );

  return (
    <div className="absolute inset-0 flex">
      <Sidebar screen={screen} />
      <main className="relative flex-1 min-w-0">
        <AnimatePresence mode="wait" initial={false}>
          <Page k={screen} dir={dir} calm={calm} className="absolute inset-0">
            <ScrollReset k={screen} className="absolute inset-0 scroll-y px-10 pt-8 pb-8">
              {screen === "t01" && <Today />}
              {screen === "t02" && <Attendance />}
              {screen === "t03" && <Progress />}
              {screen === "t04" && <HelpRequests />}
              {screen === "t05" && <Messages />}
            </ScrollReset>
          </Page>
        </AnimatePresence>
        <ToastLayer className="top-5 right-6" />
      </main>
    </div>
  );
}

/* ---------------- sidebar (persists) ---------------- */

function Sidebar({ screen }: { screen: TeacherScreen }) {
  const waiting = useStore((s) => s.help.filter((h) => h.status === "waiting").length);
  const unread = useStore((s) => Object.values(s.unread).reduce((a, b) => a + b, 0));
  const items: { k: TeacherScreen; label: string; icon: ReactNode; badge?: number }[] = [
    { k: "t01", label: "Today", icon: <LayoutGrid size={20} /> },
    { k: "t02", label: "Attendance", icon: <CalendarCheck size={20} /> },
    { k: "t03", label: "Class progress", icon: <ChartNoAxesColumn size={20} /> },
    { k: "t04", label: "Help requests", icon: <Hand size={20} />, badge: waiting },
    { k: "t05", label: "Messages", icon: <MessageSquare size={20} />, badge: unread },
    { k: "t06", label: "Class board", icon: <Monitor size={20} /> },
  ];
  return (
    <aside className="w-[264px] shrink-0 bg-forest flex flex-col px-[18px] pt-7 pb-5">
      <div className="px-3"><Logo h={44} /></div>
      <div className="px-3 mt-8 mb-2 text-[12px] font-semibold tracking-[0.12em] text-white/55">CLASSROOM</div>
      <nav aria-label="Teacher" className="flex flex-col gap-1.5">
        {items.map((it) => {
          const on = screen === it.k;
          return (
            <button
              key={it.k}
              type="button"
              aria-current={on ? "page" : undefined}
              onClick={() => goTeacher(it.k)}
              className={`press flex items-center gap-3 h-[46px] px-3.5 rounded-xl text-[16px] cursor-pointer ${on ? "bg-mint text-forest font-semibold" : "text-white/90 hover:bg-white/10"}`}
            >
              {it.icon}
              <span className="flex-1 text-left">{it.label}</span>
              {!!it.badge && <span className="grid place-items-center min-w-6 h-6 px-1.5 rounded-full bg-sun text-forest text-[12px] font-bold">{it.badge}</span>}
            </button>
          );
        })}
      </nav>
      <div className="mt-auto flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-3">
        <Initials text="BW" size={40} bg="var(--mint)" fg="var(--forest)" />
        <div>
          <div className="text-white font-semibold text-[15px]">Blake West</div>
          <div className="text-white/70 text-[13px]">Grade 5 · Room 112</div>
        </div>
      </div>
    </aside>
  );
}

function Header({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  const [q, setQ] = useSearch();
  const screen = useStore((s) => s.nav.teacher);
  return (
    <div className="flex items-start gap-4 mb-6">
      <div className="flex-1">
        <h1 className="t-h1">{title}</h1>
        <div className="t-body text-muted mt-0.5">{sub}</div>
      </div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (screen !== "t02") goTeacher("t02");
        }}
        className="flex items-center gap-2 w-[240px] h-12 rounded-xl bg-white border border-line px-3.5"
      >
        <Search size={18} className="text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search students" aria-label="Search students" className="flex-1 min-w-0 bg-transparent t-body outline-none" />
      </form>
      <Bell_ />
      {children}
    </div>
  );
}

function Bell_() {
  const waiting = useStore((s) => s.help.filter((h) => h.status === "waiting").length);
  return (
    <IconBtn label={`Notifications — ${waiting} help requests waiting`} className="size-12 relative" onClick={() => goTeacher("t04")}>
      <Bell size={20} />
      {waiting > 0 && <span className="absolute top-2 right-2.5 size-2.5 rounded-full bg-sun ring-2 ring-white" />}
    </IconBtn>
  );
}

/* ---------------- help helpers ---------------- */

function sendHint(r: HelpReq) {
  resolveHelp(r.id, "Hint sent", "Mr. West sent a hint — look at the picture again");
  if (r.student === "Jaiden Miller") patchLesson({ hintOpen: true });
  toast(`Hint sent to ${r.short} — request resolved.`);
}
function onMyWay(r: HelpReq, label = "On my way") {
  resolveHelp(r.id, label, "Mr. West is on his way!");
  toast(`${r.short} knows you're on your way.`);
}

function useNow(ms = 15000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return now;
}

/* ---------------- t01 Today ---------------- */

const CUE_STYLE: Record<CueId, { bg: string; icon: ReactNode }> = {
  cleanup: { bg: "bg-[var(--amber-soft)]", icon: <Clock size={20} /> },
  eyes: { bg: "bg-[var(--space-soft)]", icon: <Eye size={20} /> },
  brain: { bg: "bg-mint", icon: <Sparkles size={20} /> },
  partner: { bg: "bg-[var(--life-soft)]", icon: <MessageSquare size={20} /> },
  quiet: { bg: "bg-sage", icon: <VolumeX size={20} /> },
  lineup: { bg: "bg-[var(--matter-soft)]", icon: <Users size={20} /> },
};

function Today() {
  const help = useStore((s) => s.help);
  const absent = useStore((s) => Object.values(s.attendance).filter((a) => a === "absent").length);
  const unread = useStore((s) => Object.values(s.unread).reduce((a, b) => a + b, 0));
  const explored = useStore((s) => 14 + (s.lesson.complete ? 1 : 0));
  const cue = useStore((s) => s.cue);
  const now = useNow();
  const waiting = help.filter((h) => h.status === "waiting");
  const rows = [...waiting, ...help.filter((h) => h.status === "resolved")].slice(0, 3);
  const stats = [
    { n: `${24 - absent} / 24`, l: "here today", icon: <CalendarCheck size={22} />, bg: "bg-mint text-green", go: "t02" as const },
    { n: `${waiting.length}`, l: "requests", icon: <Hand size={22} />, bg: "bg-[var(--amber-soft)] text-amber", go: "t04" as const },
    { n: `${explored} / 24`, l: "explored L2", icon: <ChartNoAxesColumn size={22} />, bg: "bg-[var(--space-soft)] text-space", go: "t03" as const },
    { n: `${unread}`, l: "messages", icon: <MessageSquare size={22} />, bg: "bg-[var(--matter-soft)] text-matter", go: "t05" as const },
  ];
  return (
    <>
      <Header title="Good morning, Mr. West" sub="Mon, Dec 7 · Room 112">
        <Btn variant="secondary" className="h-12" onClick={() => goTeacher("t06")}>Open class board</Btn>
        <Btn className="h-12" onClick={() => { toast("Lesson 2 is live on the class board."); goTeacher("t06"); }}>Start Lesson 2</Btn>
      </Header>
      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => (
          <button key={s.l} type="button" onClick={() => goTeacher(s.go)} className="press lift rounded-panel bg-white px-5 h-[86px] flex items-center gap-4 text-left cursor-pointer">
            <span className={`grid place-items-center size-[52px] rounded-xl ${s.bg}`}>{s.icon}</span>
            <span>
              <span className="block t-h1 text-[30px] leading-none">{s.n}</span>
              <span className="block t-small text-muted mt-1">{s.l}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[606px_1fr] gap-5 mt-5">
        <section className="rounded-panel bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="t-h3 text-[22px]">Help requests</h2>
            {waiting.length > 0 ? <Chip className="bg-[var(--amber-soft)] text-amber">{waiting.length} waiting</Chip> : <Chip className="bg-mint text-ink">All caught up</Chip>}
          </div>
          <div className="flex flex-col gap-3">
            {rows.map((r) => (
              <div key={r.id} className={`rounded-card px-4 py-3 flex items-center gap-3 ${r.status === "waiting" ? "bg-sage" : "border border-line"}`}>
                <BuddyAvatar id={r.buddy} size={42} />
                <div className="flex-1 min-w-0">
                  <div className="t-body font-medium text-ink leading-snug">
                    <span className="font-semibold">{r.short}</span> “{r.reason}”
                  </div>
                  <div className="t-small text-muted">{r.status === "waiting" ? `${r.q} · ${relTime(r, now)}` : r.resolvedLabel}</div>
                </div>
                {r.status === "waiting" ? (
                  <div className="flex gap-2 shrink-0">
                    <Btn variant="soft" size="sm" onClick={() => sendHint(r)}>Send a hint</Btn>
                    <Btn size="sm" onClick={() => onMyWay(r)}>On my way</Btn>
                  </div>
                ) : (
                  <Chip className="bg-mint text-ink">Resolved</Chip>
                )}
              </div>
            ))}
          </div>
          {help.length > 3 && (
            <button type="button" onClick={() => goTeacher("t04")} className="press mt-3 min-h-11 t-small font-semibold text-green cursor-pointer">
              See all help requests →
            </button>
          )}
        </section>
        <section className="rounded-panel bg-white p-6">
          <h2 className="t-h3 text-[22px] mb-4">Transition cues</h2>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(CUES) as CueId[]).map((id) => {
              const active = cue.id === id && cue.endsAt && cue.endsAt > now;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    fireCue(id);
                    toast(`On the class board: ${CUES[id].title}`, { action: { label: "Open board", run: () => goTeacher("t06") } });
                  }}
                  className={`press flex items-center gap-3 h-[50px] px-4 rounded-xl text-[15px] font-semibold text-ink cursor-pointer ${CUE_STYLE[id].bg} ${active ? "ring-2 ring-green" : ""}`}
                >
                  {CUE_STYLE[id].icon}
                  <span className="flex-1 text-left">{CUES[id].label}</span>
                  {active && <span className="size-2 rounded-full bg-green pill-pulse" aria-label="Live on the board" />}
                </button>
              );
            })}
          </div>
          <p className="t-small text-muted mt-4">Tap a cue to show it on the class board with a timer.</p>
        </section>
      </div>
      <section className="rounded-panel bg-white p-6 mt-5">
        <h2 className="t-h3 text-[22px] mb-4">Today's plan</h2>
        <div className="grid grid-cols-5 gap-3">
          {[
            ["8:45", "Attendance", "done"], ["9:00", "Warm-up: Wonder Wall", "done"], ["9:10", "Lesson 2: Planets & their rings", "live"],
            ["9:40", "Brain break", ""], ["9:45", "Hands-on: ring model", ""],
          ].map(([t, l, st]) => (
            <div key={t} className={`rounded-card p-4 h-[112px] ${st === "live" ? "border-2 border-green bg-[var(--success-soft)]" : "bg-sage"}`}>
              <div className="flex items-center gap-1.5 t-small text-muted">
                {t}
                {st === "done" && <Check size={15} className="text-success" aria-label="done" />}
                {st === "live" && <span className="inline-flex items-center gap-1 text-success font-semibold"><span className="size-2 rounded-full bg-success" /> Live</span>}
              </div>
              <div className="t-h3 text-[17px] mt-1.5">{l}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/* ---------------- t02 Attendance ---------------- */

function Attendance() {
  const att = useStore((s) => s.attendance);
  const submitted = useStore((s) => s.attendanceSubmitted);
  const auto = useStore((s) => s.autoKits);
  const kitDone = useStore((s) => s.kitDone);
  const [q] = useSearch();
  const list = ROSTER.filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase()));
  const left = Object.values(att).filter((a) => a === null).length;
  const absents = ROSTER.filter((r) => att[r.name] === "absent");
  const preview = absents[0]?.name.split(" ")[0];

  const mark = (name: string, v: Att) => setState((s) => ({ ...s, attendance: { ...s.attendance, [name]: v }, attendanceSubmitted: false }));

  const note = (name: string) => {
    const a = att[name];
    if (name === "Jaiden Miller" && kitDone) return <Chip className="bg-[var(--matter-soft)] text-matter">Dec 1 · kit done</Chip>;
    if (a === "absent") return <Chip className="bg-[var(--matter-soft)] text-matter">{submitted && auto ? "Kit sent" : "Catch-up kit"}</Chip>;
    if (a === "late") return <Chip className="bg-[var(--amber-soft)] text-amber">{name === "Marcus Lee" ? "Arrived 9:02" : "Late"}</Chip>;
    if (a === null) return <span className="t-small text-muted">Not marked</span>;
    return null;
  };

  return (
    <>
      <Header title="Attendance" sub="Mon, Dec 7 · 24 students">
        <Btn
          variant="secondary"
          className="h-12"
          onClick={() => {
            setState((s) => ({ ...s, attendance: Object.fromEntries(ROSTER.map((r) => [r.name, "present"])), attendanceSubmitted: false }));
            toast("Everyone marked present.");
          }}
        >
          Mark all present
        </Btn>
      </Header>
      <div className="flex gap-5 items-start">
        <section className="w-[656px] rounded-panel bg-white overflow-hidden flex flex-col h-[746px]">
          <div className="flex px-6 h-12 items-center border-b border-line t-small font-semibold text-muted">
            <span className="w-[216px]">Student</span>
            <span className="w-[262px]" />
            <span>Note</span>
          </div>
          <div className="flex-1 scroll-y">
            {list.length === 0 && <p className="p-6 t-body text-muted">No students match “{q}”.</p>}
            {list.map((r) => (
              <div key={r.name} className="flex items-center px-6 h-[62px] border-b border-line">
                <span className="w-[216px] flex items-center gap-3 t-body font-medium text-ink">
                  <BuddyAvatar id={r.buddy} size={34} /> {r.name}
                </span>
                <div className="w-[250px] mr-3 flex bg-sage rounded-lg p-1" role="radiogroup" aria-label={`${r.name} attendance`}>
                  {(["present", "late", "absent"] as const).map((v) => {
                    const on = att[r.name] === v;
                    const c = v === "present" ? "bg-mint text-forest" : v === "late" ? "bg-[var(--amber-soft)] text-amber" : "bg-[var(--matter-soft)] text-danger";
                    return (
                      <button key={v} type="button" role="radio" aria-checked={on} onClick={() => mark(r.name, v)} className={`press flex-1 h-9 rounded-md text-[13px] capitalize cursor-pointer ${on ? `${c} font-semibold` : "text-muted hover:bg-white/60"}`}>
                        {v}
                      </button>
                    );
                  })}
                </div>
                {note(r.name)}
              </div>
            ))}
          </div>
          <div className="h-[76px] border-t border-line flex items-center justify-end gap-4 px-6">
            <span className="t-small text-muted">{left ? `${left} left to mark` : submitted ? "Submitted" : "All marked"}</span>
            <Btn
              onClick={() => {
                if (left) {
                  const who = ROSTER.find((r) => att[r.name] === null)!;
                  toast(`${left} left to mark — ${who.name} first.`);
                  return;
                }
                setState((s) => ({ ...s, attendanceSubmitted: true }));
                toast(`Attendance submitted${auto && absents.length ? ` · ${absents.length} catch-up kit${absents.length > 1 ? "s" : ""} sent` : ""}.`);
              }}
            >
              {submitted ? "Submitted ✓" : "Submit attendance"}
            </Btn>
          </div>
        </section>
        <div className="flex-1 flex flex-col gap-4">
          <section className="rounded-panel bg-[var(--matter-soft)] p-6">
            <h2 className="t-h3 text-[22px]">Absence catch-up kits</h2>
            {[
              [<Monitor size={17} />, "What the class explored today"],
              [<FlaskConical size={17} />, "A 10-minute kitchen experiment"],
              [<Globe size={17} />, "Talk prompts in English or Spanish"],
            ].map(([i, t]) => (
              <div key={t as string} className="flex items-center gap-3 mt-3 t-body text-ink">
                <span className="grid place-items-center size-9 rounded-lg bg-white text-matter">{i}</span> {t}
              </div>
            ))}
            <label className="flex items-center gap-3 mt-5 t-body font-medium text-ink cursor-pointer">
              <Toggle checked={auto} label="Send kits automatically on submit" onChange={(v) => setState((s) => ({ ...s, autoKits: v }))} />
              Send kits automatically on submit
            </label>
          </section>
          {preview ? (
            <section className="rounded-panel bg-white p-6">
              <div className="t-eyebrow text-[12px] text-muted">Preview · {preview}'s family</div>
              <h3 className="t-h2 mt-2">We missed {preview} today!</h3>
              <p className="t-body text-muted mt-1">Tonight, try “Rings in a glass” together — 10 minutes.</p>
              <button
                type="button"
                onClick={() => toast(`This is the kit ${preview}'s family gets tonight — see it from the parent side with “Parent · Milly”.`)}
                className="press mt-4 w-full flex items-center gap-4 rounded-card bg-sage p-4 text-left cursor-pointer"
              >
                <span className="grid place-items-center size-12 rounded-xl bg-[var(--matter-soft)] text-matter"><FlaskConical size={22} /></span>
                <span className="flex-1"><span className="block t-h3 text-[18px]">Rings in a glass</span><span className="t-small text-muted">10 min</span></span>
                <Play size={20} className="text-green" aria-label="Preview the kit" />
              </button>
            </section>
          ) : (
            <section className="rounded-panel bg-white p-6 t-body text-muted">No one is absent — no kits to send today.</section>
          )}
        </div>
      </div>
    </>
  );
}

/* ---------------- t03 Class progress ---------------- */

const QUESTIONS = [
  { q: "Q1", t: "Which planet is closest to the Sun?", v: 0.88 },
  { q: "Q2", t: "What are rings made of?", v: 0.71 },
  { q: "Q3", t: "Which planet has the biggest, brightest rings?", v: 0.58, warn: true },
  { q: "Q4", t: "Sort the planets: rings or no rings", v: 0.66 },
  { q: "Q5", t: "Explain it to Sprout", v: 0.75 },
];

function Stack({ ids }: { ids: BuddyId[] }) {
  return (
    <span className="flex">
      {ids.map((b, i) => (
        <BuddyAvatar key={i} id={b} size={38} className="-ml-2 first:ml-0 ring-2 ring-white" />
      ))}
    </span>
  );
}

function Progress() {
  const tab = useStore((s) => s.nav.progressTab);
  const done = useStore((s) => s.lesson.complete);
  const exportCsv = () => {
    const rows = [["Question", "Prompt", "First try correct"], ...QUESTIONS.map((q) => [q.q, q.t, `${Math.round(q.v * 100)}%`])];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "space-and-stars-lesson-2-msa-prep.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Exported space-and-stars-lesson-2-msa-prep.csv");
  };
  return (
    <>
      <Header title="Class progress" sub={`Space & Stars · Lesson ${tab}`}>
        <Btn variant="secondary" className="h-12" onClick={exportCsv}>Export for MSA prep</Btn>
      </Header>
      <div className="inline-flex gap-1 rounded-xl bg-white border border-line p-1.5" role="tablist" aria-label="Lessons">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="tab" aria-selected={tab === n} onClick={() => setNav({ progressTab: n })} className={`press min-h-10 px-4 rounded-lg t-body cursor-pointer ${tab === n ? "bg-mint text-forest font-semibold" : "text-muted hover:bg-sage"}`}>
            Lesson {n}
          </button>
        ))}
      </div>
      {tab !== 2 ? (
        <div className="mt-6 rounded-panel bg-white p-10 text-center">
          <ChartNoAxesColumn size={36} className="mx-auto text-muted" aria-hidden />
          <h2 className="t-h2 mt-3">Lesson {tab} insights aren't in this prototype</h2>
          <p className="t-body text-muted mt-2">Lesson 2, “Planets &amp; their rings”, is today's live lesson and has the full data.</p>
          <Btn className="mt-5" onClick={() => setNav({ progressTab: 2 })}>Show Lesson 2</Btn>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 mt-5">
            <div className="rounded-panel bg-mint px-5 py-4 flex items-center">
              <div className="flex-1"><div className="t-h1 !text-success">{15 + (done ? 1 : 0)}</div><div className="t-body font-medium text-ink">Ready to move on</div></div>
              <Stack ids={["sprout", "nova", "pebble", "bubbles", "zap"]} />
            </div>
            <div className="rounded-panel bg-[var(--amber-soft)] px-5 py-4 flex items-center">
              <div className="flex-1"><div className="t-h1 !text-amber">{7 - (done ? 1 : 0)}</div><div className="t-body font-medium text-ink">Still practicing</div></div>
              <Stack ids={["drop", "sprout", "bubbles"]} />
            </div>
            <div className="rounded-panel px-5 py-4 flex items-center">
              <div className="flex-1"><div className="t-h1 !text-muted">2</div><div className="t-body font-medium text-ink">Not started yet</div></div>
              <Stack ids={["pebble", "zap"]} />
            </div>
          </div>
          <div className="grid grid-cols-[676px_1fr] gap-5 mt-5">
            <section className="rounded-panel bg-white p-6">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <h2 className="t-h3 text-[22px]">Question insights</h2>
                <span className="t-small text-muted">First try</span>
              </div>
              {QUESTIONS.map((q) => (
                <div key={q.q} className="border-b border-line last:border-0 py-4">
                  <div className="flex items-center gap-4">
                    <span className={`grid place-items-center w-10 h-8 rounded-md t-small font-semibold ${q.warn ? "bg-[var(--amber-soft)] text-amber" : "bg-sage text-muted"}`}>{q.q}</span>
                    <span className="flex-1 t-body font-medium text-ink">{q.t}</span>
                    <ProgressBar value={q.v} color={q.warn ? "var(--amber-line)" : "var(--leaf)"} track="var(--sage)" className="!w-[180px]" label={`${q.q} first-try correct`} />
                    <span className="w-10 text-right t-small font-semibold text-muted">{Math.round(q.v * 100)}%</span>
                  </div>
                  {q.warn && (
                    <div className="mt-3 rounded-card bg-[var(--amber-soft)] px-4 py-3 flex items-center gap-4">
                      <Lightbulb size={20} className="text-amber shrink-0" aria-hidden />
                      <p className="flex-1 t-small text-ink">Common mix-up: 9 students picked Jupiter first — it has faint rings too. Try showing both photos side by side.</p>
                      <Btn variant="soft" size="sm" onClick={() => { setNav({ boardHighlight: true }); goTeacher("t06"); }}>Show on class board</Btn>
                    </div>
                  )}
                </div>
              ))}
            </section>
            <section className="rounded-panel bg-white p-6">
              <h2 className="t-h3 text-[22px] mb-4">Might need a check-in</h2>
              {[
                { n: "Charlie W.", s: "Absent · kit sent", b: "pebble" as BuddyId, a: "Message family", run: () => { setNav({ thread: "carlos" }); goTeacher("t05"); } },
                { n: "Marcus L.", s: "3 hints on Q3", b: "zap" as BuddyId, a: "Check in", run: () => toast("On your list: check in with Marcus L. at the carpet.") },
                { n: "Mia C.", s: "Absent · not started", b: "drop" as BuddyId, a: "Message family", run: () => toast("Mia's family isn't on Life-Fi yet — a catch-up kit will go home in her folder.") },
                { n: "Daniel O.", s: "Paused on Q4", b: "nova" as BuddyId, a: "Check in", run: () => toast("On your list: check in with Daniel O. about the sorting game.") },
              ].map((r) => (
                <div key={r.n} className="flex items-center gap-3 rounded-card bg-sage px-4 py-3 mb-3">
                  <BuddyAvatar id={r.b} size={40} />
                  <div className="flex-1"><div className="t-body font-semibold text-ink">{r.n}</div><div className="t-small text-muted">{r.s}</div></div>
                  <Btn variant="ghost" size="sm" onClick={r.run}>{r.a}</Btn>
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </>
  );
}

/* ---------------- t04 Help requests ---------------- */

const QTEXT: Record<string, string> = {
  Q1: "Which planet is closest to the Sun?",
  Q2: "What are rings made of?",
  Q3: "Which planet has the biggest, brightest rings?",
  Q4: "Sort the planets: rings or no rings",
};

function HelpRequests() {
  const help = useStore((s) => s.help);
  const focus = useStore((s) => s.nav.helpFocus);
  const lesson = useStore((s) => s.lesson);
  const now = useNow();
  const waiting = help.filter((h) => h.status === "waiting");
  const sel = help.find((h) => h.id === focus) ?? waiting[0] ?? help[0];
  if (!sel) return null;
  const first = sel.student.split(" ")[0];
  const isJaiden = sel.student === "Jaiden Miller";

  const reply = (text: string) => {
    resolveHelp(sel.id, text, `Mr. West: “${text}”`);
    toast(`Sent to ${first}: “${text}”`);
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="t-h1">Help requests</h1>
        <div className="t-body text-muted mt-0.5">{waiting.length} waiting</div>
      </div>
      <div className="flex gap-5 items-start">
        <div className="w-[400px] flex flex-col gap-3">
          {help.map((r) => {
            const on = r.id === sel.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setNav({ helpFocus: r.id })}
                aria-current={on}
                className={`press text-left flex items-center gap-3 rounded-card px-4 py-4 cursor-pointer ${on ? "bg-white border-2 border-green" : r.status === "waiting" ? "bg-white border-2 border-transparent" : "border-2 border-transparent hover:bg-white/60"}`}
              >
                <BuddyAvatar id={r.buddy} size={44} />
                <div className="flex-1 min-w-0">
                  <div className="t-body font-semibold text-ink">{r.student}</div>
                  <div className="t-small text-muted truncate">{r.reason}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="t-small text-muted">{relTime(r, now)}</span>
                  <Chip className={r.status === "waiting" ? "bg-[var(--amber-soft)] text-amber" : "bg-mint text-ink"}>{r.status === "waiting" ? "Waiting" : "Resolved"}</Chip>
                </div>
              </button>
            );
          })}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={sel.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="flex-1 rounded-panel bg-white p-6 min-h-[746px] flex flex-col"
          >
            <div className="flex items-start gap-4">
              <BuddyAvatar id={sel.buddy} size={56} />
              <div className="flex-1">
                <h2 className="t-h1 text-[28px]">{sel.student}</h2>
                <div className="t-body text-muted">Lesson 2 · {sel.q} · {sel.status === "waiting" ? `${relTime(sel, now)} ago`.replace("Just now ago", "just now") : `resolved ${sel.resolvedLabel}`}</div>
              </div>
              <Chip className={sel.status === "waiting" ? "bg-[var(--amber-soft)] text-amber" : "bg-mint text-ink"}>{sel.status === "waiting" ? "Waiting" : "Resolved"}</Chip>
            </div>
            <div className="mt-5 self-start inline-flex items-center gap-3 rounded-card bg-[var(--amber-soft)] px-5 py-3.5 t-h3 text-[19px]">
              <Hand size={20} className="text-amber" aria-hidden /> “{sel.reason}”
            </div>
            {sel.note && <p className="mt-2 t-body text-ink">Note: “{sel.note}”</p>}
            <div className="flex gap-5 mt-5">
              <div className="w-[440px] rounded-card bg-sage p-4">
                <div className="t-eyebrow text-[12px] text-muted mb-3">What {first} sees</div>
                <div className="rounded-xl bg-white p-4 flex gap-4">
                  {sel.q === "Q3" ? (
                    <>
                      <img src="/images/photos/saturn.jpg" width={140} height={120} alt="" className="w-[140px] h-[120px] object-cover rounded-lg" />
                      <div className="flex-1">
                        <div className="t-small font-semibold text-ink">{QTEXT.Q3}</div>
                        {["Jupiter", "Saturn", "Mars"].map((o, i) => {
                          const picked = isJaiden && ((lesson.q3Status === "wrong" && lesson.q3Choice === "ABC"[i]) || (lesson.q3Status === "idle" && i === 0));
                          return (
                            <div key={o} className={`mt-1.5 rounded-md px-3 py-1.5 text-[13px] text-ink ${picked ? "bg-[var(--amber-soft)] border border-amberline" : "bg-sage"}`}>{"ABC"[i]}  {o}</div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="t-body font-semibold text-ink py-6">{QTEXT[sel.q] ?? QTEXT.Q3}</div>
                  )}
                </div>
              </div>
              <div className="flex-1">
                <div className="t-small font-semibold text-muted mb-2">So far</div>
                {isJaiden ? (
                  <>
                    <Fact icon={<RotateCcw size={17} />}>Tried Jupiter {lesson.jupiterTries === 1 ? "once" : lesson.jupiterTries === 2 ? "twice" : `${lesson.jupiterTries} times`}</Fact>
                    <Fact icon={<Lightbulb size={17} />}>Opened {lesson.hintsOpened} hint{lesson.hintsOpened === 1 ? "" : "s"}</Fact>
                    <Fact icon={<Clock size={17} />}>3 min on {sel.q}</Fact>
                  </>
                ) : (
                  <Fact icon={<Clock size={17} />}>{sel.status === "waiting" ? relTime(sel, now) : "—"} on {sel.q}</Fact>
                )}
              </div>
            </div>
            {sel.status === "waiting" ? (
              <>
                <div className="t-small font-semibold text-muted mt-6 mb-3">Quick replies</div>
                <div className="flex flex-wrap gap-2.5">
                  {["I'm on my way!", "Try the hint first", "Ask your partner", "Read it with me at the carpet"].map((t) => (
                    <button key={t} type="button" onClick={() => reply(t)} className="press min-h-11 px-4 rounded-full border border-line t-body text-ink hover:bg-sage cursor-pointer">{t}</button>
                  ))}
                </div>
                <div className="mt-auto flex justify-end items-center gap-3 pt-6">
                  <Btn variant="ghost" onClick={() => { resolveHelp(sel.id, undefined); toast(`${first}'s request marked resolved.`); }}>Mark resolved</Btn>
                  <Btn
                    variant="secondary"
                    onClick={() => {
                      if (isJaiden) {
                        patchSettings({ readAloud: true });
                        setState((s) => ({ ...s, studentNotices: [...s.studentNotices, { id: uid(), text: "Mr. West turned on read-aloud for you — tap Listen." }] }));
                      }
                      toast(`Read-aloud is on for ${first}.`);
                    }}
                  >
                    Turn on read-aloud for {first}
                  </Btn>
                  <Btn onClick={() => onMyWay(sel, "Walking over")}>I'm walking over</Btn>
                </div>
              </>
            ) : (
              <div className="mt-6 rounded-card bg-mint px-5 py-4 t-body text-ink inline-flex items-center gap-3 self-start">
                <Check size={18} className="text-success" aria-hidden /> Resolved {sel.resolvedLabel}{sel.reply ? ` · ${sel.reply}` : ""}
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>
    </>
  );
}

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <div className="flex items-center gap-2.5 t-body text-ink py-1"><span className="text-muted">{icon}</span>{children}</div>;
}

/* ---------------- t05 Messages ---------------- */

const THREADS: { id: ThreadId; name: string; child: string; initials: string; bg: string }[] = [
  { id: "milly", name: "Milly Miller", child: "Jaiden", initials: "MM", bg: "var(--amber-soft)" },
  { id: "carlos", name: "Carlos Weems", child: "Charlie", initials: "CW", bg: "var(--amber-soft)" },
  { id: "priya", name: "Priya Khan", child: "Ayesha", initials: "PK", bg: "var(--amber-soft)" },
  { id: "all", name: "Class update", child: "24 families", initials: "ALL", bg: "var(--space-soft)" },
];

function Messages() {
  const threads = useStore((s) => s.threads);
  const unread = useStore((s) => s.unread);
  const cur = useStore((s) => s.nav.thread);
  const auto = useStore((s) => s.autoTranslate);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const t = THREADS.find((x) => x.id === cur)!;
  const msgs = threads[cur];

  useEffect(() => {
    if (unread[cur]) setState((s) => ({ ...s, unread: { ...s.unread, [cur]: 0 } }));
  }, [cur, unread]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [msgs.length, cur]);

  const text = (m: (typeof msgs)[number]) => (m.original === "es" && !auto ? m.es! : m.en);
  const send = () => {
    const v = draft.trim();
    if (!v) return;
    sendMessage(cur, "teacher", v);
    setDraft("");
  };
  const list = THREADS.filter((x) => `${x.name} ${x.child}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="flex gap-5 h-[836px]">
      <section className="w-[380px] rounded-panel bg-white p-5 flex flex-col">
        <div className="flex items-center justify-between">
          <h1 className="t-h1 text-[28px]">Messages</h1>
          <Btn variant="soft" size="sm" onClick={() => { setNav({ thread: "all" }); window.setTimeout(() => inputRef.current?.focus(), 250); toast("New message goes to all 24 families."); }}>New</Btn>
        </div>
        <div className="mt-4 flex items-center gap-2 h-11 rounded-xl bg-sage px-3">
          <Search size={17} className="text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search families" aria-label="Search families" className="flex-1 bg-transparent t-body outline-none" />
        </div>
        <div className="mt-3 flex flex-col gap-1.5 scroll-y">
          {list.map((x) => {
            const last = threads[x.id][threads[x.id].length - 1];
            const on = x.id === cur;
            return (
              <button key={x.id} type="button" onClick={() => setNav({ thread: x.id })} aria-current={on} className={`press text-left flex gap-3 rounded-card px-3.5 py-3.5 cursor-pointer ${on ? "bg-[var(--success-soft)]" : "hover:bg-sage"}`}>
                <Initials text={x.initials} size={44} bg={x.bg} fg="var(--forest)" />
                <div className="flex-1 min-w-0">
                  <div className="t-body text-ink"><span className="font-semibold">{x.name}</span> <span className="text-muted t-small">· {x.child}</span></div>
                  <div className="t-small text-muted line-clamp-2">{last.original === "es" ? last.es : last.en}</div>
                  {last.original === "es" && <div className="t-small text-life font-medium inline-flex items-center gap-1 mt-0.5"><Globe size={13} aria-hidden /> Translated from Spanish</div>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="t-small text-muted">{last.time}</span>
                  {unread[x.id] > 0 && <span className="size-2.5 rounded-full bg-green" aria-label="unread" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>
      <section className="flex-1 rounded-panel bg-white flex flex-col overflow-hidden">
        <div className="flex items-center gap-3 px-6 h-[84px] border-b border-line shrink-0">
          <Initials text={t.initials} size={48} bg={t.bg} fg="var(--forest)" />
          <div className="flex-1">
            <div className="t-h3">{t.name}</div>
            <div className="t-small text-muted">{t.id === "milly" ? "Jaiden's mom" : t.id === "carlos" ? "Charlie's dad · writes in Spanish" : t.id === "priya" ? "Ayesha's mom" : "Everyone in Room 112"}</div>
          </div>
          <label className="flex items-center gap-3 rounded-xl bg-sage px-3 py-2 t-small font-medium text-ink cursor-pointer">
            <Globe size={16} aria-hidden /> Auto-translate
            <Toggle checked={auto} label="Auto-translate" onChange={(v) => setState((s) => ({ ...s, autoTranslate: v }))} />
          </label>
        </div>
        <div className="flex-1 scroll-y px-6 py-5 flex flex-col gap-4">
          <div className="text-center t-small text-muted">Today</div>
          <AnimatePresence initial={false}>
            {msgs.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
                className={`max-w-[460px] rounded-card px-5 py-4 ${m.from === "teacher" ? "self-end bg-forest text-white" : "self-start bg-sage text-ink"}`}
              >
                <p className="t-body">{text(m)}</p>
                {m.original === "es" && auto && <p className="t-small mt-1 text-life inline-flex items-center gap-1"><Globe size={12} aria-hidden /> Translated from Spanish</p>}
                {m.attachment && <Attachment name={m.attachment} />}
                <div className={`text-[12px] mt-2 ${m.from === "teacher" ? "text-white/70" : "text-muted"}`}>{m.from === "teacher" ? "Mr. West" : t.name.split(" ")[0]} · {m.time}</div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={endRef} />
        </div>
        {cur === "milly" && (
          <button
            type="button"
            onClick={() => { setDraft("This week's highlight: Jaiden explained what Saturn's rings are made of! Tonight's experiment: the paper-plate ring model — 10 minutes."); inputRef.current?.focus(); }}
            className="press mx-6 mb-3 self-start inline-flex items-center gap-2 min-h-10 t-small font-semibold text-green cursor-pointer"
          >
            <Sparkles size={15} aria-hidden /> Suggested: share this week's highlight · send tonight's experiment
          </button>
        )}
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-3 px-6 h-[84px] border-t border-line shrink-0">
          <IconBtn label="Attach a photo" className="border-0" onClick={() => toast("Attachments are demo-only in this prototype.")}><Paperclip size={20} /></IconBtn>
          <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message…" aria-label="Write a message" className="flex-1 h-12 rounded-xl bg-sage px-4 t-body outline-none" />
          <Btn type="submit" disabled={!draft.trim()}>Send</Btn>
        </form>
      </section>
    </div>
  );
}

export function Attachment({ name }: { name: string }) {
  return (
    <div className="mt-3 w-[240px] h-[150px] rounded-xl bg-[var(--matter-soft)] grid place-items-center">
      <span className="inline-flex items-center gap-2 t-small font-medium text-matter"><Camera size={18} aria-hidden /> {name}</span>
    </div>
  );
}

/* ---------------- t06 Class board (projector) ---------------- */

function ClassBoard() {
  const cue = useStore((s) => s.cue);
  const hl = useStore((s) => s.nav.boardHighlight);
  const journal = useStore((s) => s.journal);
  const buddy = "sprout";
  const calm = useCalm("other");
  const [now, setNow] = useState(Date.now());

  // The timer is real: start it the first time the board opens, then tick every 250 ms.
  useEffect(() => {
    if (cue.endsAt === null) setState((s) => ({ ...s, cue: { ...s.cue, endsAt: Date.now() + s.cue.remaining * 1000 } }));
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [cue.endsAt]);

  const left = cue.endsAt ? Math.max(0, Math.ceil((cue.endsAt - now) / 1000)) : cue.remaining;
  const over = left === 0;
  const c = CUES[cue.id];
  const wall = useMemo(() => {
    const base = ["Why is Mars red?", "Could people live on the Moon?", "Do rings ever disappear?", "How far away is Saturn?"];
    const extra = journal.share ? journal.wonders.slice(2) : [];
    return [...base, ...extra].slice(0, 6);
  }, [journal]);
  const bars = [
    { k: "Saturn", n: 15, c: "var(--leaf)" },
    { k: "Jupiter", n: 6, c: "var(--amber-line)" },
    { k: "Mars", n: 1, c: "var(--line)" },
  ];
  const notes = ["var(--sun)", "var(--mint)", "var(--matter-soft)", "var(--space-soft)", "var(--life-soft)", "var(--amber-soft)"];

  return (
    <div className="absolute inset-0 bg-forest flex flex-col">
      <div className="flex-1 px-12 pt-8">
        <div className="flex items-center gap-4">
          <Logo h={40} />
          <Chip className="bg-white/10 text-white"><span className="size-2 rounded-full bg-sun" /> Class board · Grade 5 · Room 112</Chip>
          <button type="button" onClick={() => { setNav({ boardHighlight: false }); goTeacher("t01", -1); }} className="press ml-auto inline-flex items-center gap-2 min-h-11 px-4 rounded-full bg-white/10 text-white t-small font-semibold hover:bg-white/20 cursor-pointer">
            <ArrowLeft size={16} aria-hidden /> Back to Today
          </button>
        </div>
        <div className="t-eyebrow text-leaf mt-6">Today's mission</div>
        <h1 className="font-head font-semibold text-white text-[60px] leading-tight">Why does Saturn have rings?</h1>
        <div className="flex gap-6 mt-5 h-[480px]">
          <section className={`flex-1 rounded-[24px] bg-white p-7 ${hl ? "ring-4 ring-sun" : ""}`}>
            <div className="flex items-center justify-between">
              <h2 className="t-h2 text-[28px]">Question 3 · how our class answered</h2>
              <Chip className="bg-mint text-green font-semibold"><ShieldCheck size={15} aria-hidden /> No names shown</Chip>
            </div>
            <div className="flex gap-8 mt-6">
              <img src="/images/photos/saturn.jpg" width={260} height={250} alt="Saturn" className="w-[260px] h-[250px] object-cover rounded-card" />
              <div className="flex-1 flex flex-col justify-end gap-5">
                {bars.map((b, i) => (
                  <div key={b.k} className={hl && b.k === "Jupiter" ? "rounded-xl bg-[var(--amber-soft)] -mx-3 px-3 py-2" : ""}>
                    <div className="flex justify-between items-baseline">
                      <span className="t-h2">{b.k}</span>
                      <span className="t-body text-muted">{b.n} {b.n === 1 ? "student" : "students"}</span>
                    </div>
                    <div className="mt-2 h-6 rounded-full bg-sage overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: b.c, originX: 0 }}
                        initial={{ width: calm ? `${(b.n / 22) * 100}%` : "2%" }}
                        animate={{ width: `${Math.max(4, (b.n / 22) * 100)}%` }}
                        transition={{ duration: calm ? 0 : 0.6, delay: calm ? 0 : 0.15 * i, ease: EASE }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {hl && (
              <div className="mt-6 rounded-card bg-[var(--amber-soft)] px-5 py-4 flex items-center gap-3 t-lg text-ink">
                <Lightbulb size={22} className="text-amber shrink-0" aria-hidden />
                Common mix-up: Jupiter has rings too — they're thin and faint. Saturn's are the wide, bright ones.
              </div>
            )}
          </section>
          <section className="w-[470px] rounded-[24px] bg-white/10 p-7">
            <h2 className="font-head font-semibold text-white text-[28px]">Wonder Wall</h2>
            <div className="grid grid-cols-2 gap-4 mt-5">
              {wall.map((w, i) => (
                <div key={w + i} className="h-[124px] rounded-md p-4 font-medium text-[18px] text-ink shadow-md" style={{ background: notes[i], transform: `rotate(${[-1.5, 1, 1.2, -1, 0.8, -1.2][i]}deg)` }}>
                  {w}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
      <motion.div
        key={cue.id + String(cue.endsAt)}
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 1 }}
        transition={{ duration: calm ? 0 : 0.3 }}
        className={`shrink-0 h-[124px] px-12 flex items-center gap-6 transition-colors duration-500 ${over ? "bg-amber" : "bg-sun"}`}
        role="timer"
        aria-live="polite"
      >
        <span className={`grid place-items-center size-[72px] rounded-full font-head font-semibold text-[22px] ${over ? "bg-white text-amber" : "bg-forest text-white"}`}>
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
        <div className="flex-1">
          <div className={`font-head font-semibold text-[34px] leading-tight ${over ? "text-white" : "text-forest"}`}>{over ? `Time's up — ${c.title.toLowerCase()}` : c.title}</div>
          <div className={`text-[18px] ${over ? "text-white/90" : "text-forest"}`}>{c.text}</div>
        </div>
        <BuddyCoin id={buddy} size={84} bob />
      </motion.div>
    </div>
  );
}

