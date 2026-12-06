/* One shared demo store for all three roles (student / teacher / parent).
   Persisted in localStorage and synced across tabs, so what Jaiden does
   shows up for Mr. West and Milly. No backend. */
import { useSyncExternalStore } from "react";

export type BuddyId = "sprout" | "nova" | "pebble" | "bubbles" | "zap" | "drop";
export type Role = "start" | "student" | "teacher" | "parent";
export type StudentScreen =
  | "o02" | "s01" | "s02" | "s03" | "s04" | "q3" | "sort" | "complete" | "next" | "s11" | "s12";
export type TeacherScreen = "o03" | "t01" | "t02" | "t03" | "t04" | "t05" | "t06";
export type ParentScreen = "p01" | "p02" | "p03" | "p04" | "p05" | "p06" | "p07";
export type Planet =
  | "Mercury" | "Venus" | "Earth" | "Mars" | "Jupiter" | "Saturn" | "Uranus" | "Neptune";
export type Bin = "pool" | "rings" | "none";
export type Att = "present" | "late" | "absent" | null;
export type CueId = "cleanup" | "eyes" | "brain" | "partner" | "quiet" | "lineup";
export type ThreadId = "milly" | "carlos" | "priya" | "all";

export interface HelpReq {
  id: string;
  student: string; // full name
  short: string; // "Jaiden M."
  buddy: BuddyId;
  reason: string;
  q: string; // "Q3"
  note?: string;
  createdAt: number;
  label?: string; // frozen seed label ("2 min")
  status: "waiting" | "resolved";
  resolvedLabel?: string;
  reply?: string;
}

export interface Msg {
  id: string;
  from: "teacher" | "parent";
  en: string;
  es?: string;
  original?: "en" | "es";
  time: string;
  attachment?: string;
}

export interface State {
  v: number;
  role: Role;
  nav: {
    student: StudentScreen;
    teacher: TeacherScreen;
    parent: ParentScreen;
    dir: 1 | -1;
    nextLesson: string;
    experiment: "flashlight" | "ring";
    thread: ThreadId;
    progressTab: number;
    boardHighlight: boolean;
    settingsReturn: StudentScreen;
    helpFocus: string | null;
  };
  profile: { name: string; buddy: BuddyId; color: string };
  lesson: {
    q3Choice: "A" | "B" | "C" | null;
    q3Status: "idle" | "wrong" | "correct";
    hintOpen: boolean;
    hintsOpened: number;
    tries: number; // times Jaiden tried again (wrong answers), across the mission
    jupiterTries: number;
    sort: Record<Planet, Bin>;
    sortStatus: "idle" | "wrong" | "correct";
    sortWrong: Planet[];
    complete: boolean;
    confettiDone: boolean;
    feel: string | null;
    spaceExplored: number;
  };
  settings: {
    readAloud: boolean;
    speed: "slow" | "normal" | "fast";
    textScale: number;
    easyRead: boolean;
    calm: boolean;
    sound: boolean;
    contrast: boolean;
  };
  journal: { wonders: string[]; share: boolean; ringModelDone: boolean };
  help: HelpReq[];
  unseenHelp: string[];
  studentNotices: { id: string; text: string }[];
  attendance: Record<string, Att>;
  attendanceSubmitted: boolean;
  autoKits: boolean;
  kitDone: boolean;
  threads: Record<ThreadId, Msg[]>;
  unread: Record<ThreadId, number>;
  autoTranslate: boolean;
  parentSpanish: boolean;
  cue: { id: CueId; remaining: number; endsAt: number | null };
}

export const PLANETS: Planet[] = [
  "Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune",
];
export const HAS_RINGS: Planet[] = ["Saturn", "Jupiter", "Uranus", "Neptune"];

export const ROSTER: { name: string; buddy: BuddyId }[] = [
  "Jaiden Miller", "Stacy Smith", "Charlie Weems", "Ayesha Khan", "Marcus Lee",
  "Sofia Ramirez", "Daniel Okafor", "Mia Chen", "Elijah Brooks",
  // The board shows 9 rows of a 24-student class; the other 15 names are demo names.
  "Amara Johnson", "Leo Martinez", "Zoe Williams", "Noah Davis", "Isabella Garcia",
  "Caleb Thompson", "Nia Robinson", "Mateo Hernandez", "Grace Kim", "Josiah Carter",
  "Layla Patel", "Ethan Nguyen", "Aaliyah Jones", "Lucas Rivera", "Harper Wilson",
].map((name, i) => ({
  name,
  buddy: (["sprout", "nova", "pebble", "bubbles", "zap", "drop"] as BuddyId[])[i % 6],
}));

export const CUES: Record<CueId, { label: string; title: string; text: string; secs: number }> = {
  cleanup: {
    label: "Clean-up in 2 min",
    title: "Clean-up in 2 minutes",
    text: "Finish your thought, save your work, and close your Chromebook halfway.",
    secs: 120,
  },
  eyes: { label: "Eyes on the board", title: "Eyes on the board", text: "Pause, look up, and listen for the next step.", secs: 30 },
  brain: { label: "Brain break", title: "Brain break", text: "Stand up, stretch, and take three slow breaths.", secs: 120 },
  partner: { label: "Partner talk", title: "Partner talk", text: "Turn to your partner and share one thing you noticed.", secs: 180 },
  quiet: { label: "Quiet work time", title: "Quiet work time", text: "Work on your own — raise your hand if you need help.", secs: 300 },
  lineup: { label: "Line up", title: "Line up", text: "Push in your chair and line up by the door.", secs: 60 },
};

const MIN = 60_000;

function seed(): State {
  const now = Date.now();
  const attendance: Record<string, Att> = {};
  ROSTER.forEach((s) => (attendance[s.name] = "present"));
  attendance["Charlie Weems"] = "absent";
  attendance["Mia Chen"] = "absent";
  attendance["Marcus Lee"] = "late";
  attendance["Elijah Brooks"] = null;
  return {
    v: 1,
    role: "start",
    nav: {
      student: "s02",
      teacher: "t01",
      parent: "p02",
      dir: 1,
      nextLesson: "Shadows on the move",
      experiment: "flashlight",
      thread: "milly",
      progressTab: 2,
      boardHighlight: false,
      settingsReturn: "s02",
      helpFocus: null,
    },
    profile: { name: "Jaiden", buddy: "sprout", color: "#6cb33f" },
    lesson: {
      q3Choice: null,
      q3Status: "idle",
      hintOpen: false,
      hintsOpened: 1,
      tries: 1,
      jupiterTries: 1,
      sort: Object.fromEntries(PLANETS.map((p) => [p, "pool"])) as Record<Planet, Bin>,
      sortStatus: "idle",
      sortWrong: [],
      complete: false,
      confettiDone: false,
      feel: null,
      spaceExplored: 3,
    },
    settings: {
      readAloud: true,
      speed: "normal",
      textScale: 1,
      easyRead: true,
      calm: false,
      sound: true,
      contrast: false,
    },
    journal: {
      wonders: ["Why is Mars red?", "Could people ever live on the Moon?"],
      share: true,
      ringModelDone: false,
    },
    help: [
      { id: "h-jaiden", student: "Jaiden Miller", short: "Jaiden M.", buddy: "sprout", reason: "I don't understand the question", q: "Q3", createdAt: now - 2 * MIN, label: "2 min", status: "waiting" },
      { id: "h-ayesha", student: "Ayesha Khan", short: "Ayesha K.", buddy: "bubbles", reason: "Can someone read it to me?", q: "Q1", createdAt: now - 4 * MIN, label: "4 min", status: "waiting" },
      { id: "h-marcus", student: "Marcus Lee", short: "Marcus L.", buddy: "pebble", reason: "I'm stuck on a word", q: "Q2", createdAt: now - 30 * MIN, status: "resolved", resolvedLabel: "9:12" },
      { id: "h-mia", student: "Mia Chen", short: "Mia C.", buddy: "drop", reason: "Something isn't working", q: "Q1", createdAt: now - 3 * 24 * 60 * MIN, status: "resolved", resolvedLabel: "Fri" },
    ],
    unseenHelp: [],
    studentNotices: [],
    attendance,
    attendanceSubmitted: false,
    autoKits: true,
    kitDone: false,
    threads: {
      milly: [
        {
          id: "m1", from: "teacher", time: "8:41",
          en: "Good morning, Milly! Jaiden asked a great question today: could people ever live on the Moon? It might be a fun one to talk about at dinner.",
          es: "¡Buenos días, Milly! Jaiden hizo una gran pregunta hoy: ¿podrían las personas vivir algún día en la Luna? Podría ser un tema divertido para conversar en la cena.",
        },
        {
          id: "m2", from: "parent", time: "9:20", attachment: "ring-model.jpg",
          en: "He hasn't stopped talking about Saturn! We did the paper-plate ring model last night — here it is.",
          es: "¡No ha parado de hablar de Saturno! Anoche hicimos el modelo de anillos con un plato de papel — aquí está.",
        },
      ],
      carlos: [
        { id: "c1", from: "parent", time: "8:58", original: "es", es: "Gracias por el experimento de hoy. A Charlie le encantó.", en: "Thank you for today's experiment. Charlie loved it." },
      ],
      priya: [
        { id: "pk1", from: "parent", time: "Fri", en: "Can Ayesha get read-aloud at home too?", es: "¿Ayesha puede tener lectura en voz alta en casa también?" },
      ],
      all: [
        { id: "a1", from: "teacher", time: "Thu", en: "This week: our solar system unit.", es: "Esta semana: nuestra unidad del sistema solar." },
      ],
    },
    unread: { milly: 1, carlos: 1, priya: 1, all: 0 },
    autoTranslate: true,
    parentSpanish: false,
    cue: { id: "cleanup", remaining: 102, endsAt: null },
  };
}

const KEY = "lifefi-demo-v1";

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s && s.v === 1) return { ...seed(), ...s, nav: { ...seed().nav, ...s.nav } };
    }
  } catch {
    /* corrupt storage → fresh seed */
  }
  return seed();
}

let state: State = load();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function setState(fn: (s: State) => State) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode — keep going in memory */
  }
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && e.newValue) {
      try {
        state = JSON.parse(e.newValue);
        emit();
      } catch {
        /* ignore */
      }
    }
  });
}

export function getState() {
  return state;
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => sel(state),
  );
}

export function resetDemo() {
  const role = state.role;
  state = seed();
  state.role = role;
  setState((s) => s);
}

/* ---------- helpers ---------- */

export const uid = () => Math.random().toString(36).slice(2, 9);

export function clock(d = new Date()) {
  const h = d.getHours() % 12 || 12;
  return `${h}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function relTime(r: HelpReq, now = Date.now()) {
  if (r.status === "resolved") return r.resolvedLabel ?? "";
  if (r.label) return r.label;
  const m = Math.floor((now - r.createdAt) / MIN);
  return m < 1 ? "Just now" : `${m} min`;
}

/* ---------- navigation ---------- */

export function go(role: Role) {
  setState((s) => ({ ...s, role, nav: { ...s.nav, dir: 1 } }));
}
export function goStudent(screen: StudentScreen, dir: 1 | -1 = 1) {
  setState((s) => ({ ...s, role: "student", nav: { ...s.nav, student: screen, dir } }));
}
export function goTeacher(screen: TeacherScreen, dir: 1 | -1 = 1) {
  setState((s) => ({ ...s, role: "teacher", nav: { ...s.nav, teacher: screen, dir } }));
}
export function goParent(screen: ParentScreen, dir: 1 | -1 = 1) {
  setState((s) => ({ ...s, role: "parent", nav: { ...s.nav, parent: screen, dir } }));
}
export function setNav(patch: Partial<State["nav"]>) {
  setState((s) => ({ ...s, nav: { ...s.nav, ...patch } }));
}
export function patchLesson(patch: Partial<State["lesson"]>) {
  setState((s) => ({ ...s, lesson: { ...s.lesson, ...patch } }));
}
export function patchSettings(patch: Partial<State["settings"]>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

/* ---------- cross-role actions ---------- */

export function sendHelp(reason: string, note: string) {
  const id = uid();
  setState((s) => ({
    ...s,
    help: [
      {
        id,
        student: "Jaiden Miller",
        short: "Jaiden M.",
        buddy: s.profile.buddy,
        reason,
        note: note.trim() || undefined,
        q: s.nav.student === "sort" ? "Q4" : "Q3",
        createdAt: Date.now(),
        status: "waiting",
      },
      ...s.help,
    ],
    unseenHelp: [...s.unseenHelp, id],
  }));
}

export function resolveHelp(id: string, reply: string | undefined, studentText?: string) {
  setState((s) => {
    const req = s.help.find((h) => h.id === id);
    const notices =
      req && req.student === "Jaiden Miller" && studentText
        ? [...s.studentNotices, { id: uid(), text: studentText }]
        : s.studentNotices;
    return {
      ...s,
      help: s.help.map((h) =>
        h.id === id ? { ...h, status: "resolved", resolvedLabel: clock(), reply } : h,
      ),
      unseenHelp: s.unseenHelp.filter((u) => u !== id),
      studentNotices: notices,
    };
  });
}

export function sendMessage(thread: ThreadId, from: "teacher" | "parent", en: string, es?: string) {
  setState((s) => ({
    ...s,
    threads: { ...s.threads, [thread]: [...s.threads[thread], { id: uid(), from, en, es, time: clock() }] },
    unread: from === "parent" ? { ...s.unread, [thread]: s.unread[thread] + 1 } : s.unread,
  }));
}

export function fireCue(id: CueId) {
  setState((s) => ({
    ...s,
    cue: { id, remaining: CUES[id].secs, endsAt: Date.now() + CUES[id].secs * 1000 },
  }));
}
