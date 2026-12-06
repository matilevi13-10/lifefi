import { ArrowLeft, CalendarCheck, ChevronDown, ChevronRight, Eye, EyeOff, FlaskConical, Globe, Hand, House, Monitor, ShieldCheck, Volume2 } from "lucide-react";
import { useRef, useState } from "react";
import { ToastLayer } from "../App";
import { go, goParent, goStudent, goTeacher } from "../store";
import { Btn, Buddy, BuddyCoin, Logo, speak, toast, useSpeaking } from "../ui";

/* o01 — Who's learning today? */
export function RoleSelect() {
  const roles = [
    { label: "I'm a student", icon: <Buddy id="sprout" size={40} />, bg: "bg-mint", run: () => goStudent("o02") },
    { label: "I'm a parent or guardian", icon: <House size={22} className="text-amber" />, bg: "bg-[var(--sun-soft)]", run: () => goParent("p01") },
    { label: "I'm a teacher", icon: <Monitor size={22} className="text-space" />, bg: "bg-[var(--space-soft)]", run: () => goTeacher("o03") },
  ];
  return (
    <div className="absolute inset-0 flex">
      <div className="w-[540px] bg-forest relative p-14 flex flex-col">
        <Logo h={56} />
        <div className="relative flex-1">
          {/* buddies floating on the brand panel (white circles keep the tiles crisp on forest) */}
          <Float id="zap" x={110} y={110} s={56} />
          <Float id="nova" x={180} y={130} s={64} />
          <Float id="bubbles" x={340} y={120} s={70} />
          <Float id="sprout" x={60} y={230} s={92} />
          <Float id="pebble" x={250} y={250} s={74} />
        </div>
        <p className="font-head font-semibold text-white text-[40px] leading-[1.15]">
          Science you can touch, talk about, and take home.
        </p>
      </div>
      <div className="flex-1 grid place-items-center">
        <div className="w-[540px]">
          <h1 className="t-h1 mb-8">Who's learning today?</h1>
          <div className="flex flex-col gap-4">
            {roles.map((r) => (
              <button
                key={r.label}
                type="button"
                onClick={r.run}
                className="press lift flex items-center gap-4 rounded-card bg-white border border-line px-5 py-4 text-left cursor-pointer shadow-[0_2px_0_var(--line)]"
              >
                <span className={`grid place-items-center size-14 rounded-xl ${r.bg} overflow-hidden`}>{r.icon}</span>
                <span className="flex-1 t-h3 text-[20px]">{r.label}</span>
                <ChevronRight className="text-muted" aria-hidden />
              </button>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-4">
            <button
              type="button"
              onClick={() => toast("English only in this prototype — families can read messages in Español.")}
              className="press inline-flex items-center gap-2 min-h-11 px-4 rounded-full bg-white border border-line t-small font-medium cursor-pointer"
            >
              <Globe size={16} aria-hidden /> English <ChevronDown size={14} aria-hidden />
            </button>
            <span className="inline-flex items-center gap-1.5 t-small text-muted">
              <ShieldCheck size={16} className="text-green" aria-hidden /> No ads · No rankings
            </span>
          </div>
        </div>
      </div>
      <ToastLayer className="top-6 left-1/2 -translate-x-1/2" />
    </div>
  );
}

function Float({ id, x, y, s }: { id: Parameters<typeof Buddy>[0]["id"]; x: number; y: number; s: number }) {
  return (
    <div className="absolute" style={{ left: x, top: y }}>
      <BuddyCoin id={id} size={s} bob />
    </div>
  );
}

export function ChangeRole() {
  return (
    <button
      type="button"
      onClick={() => go("start")}
      className="press absolute top-6 right-8 inline-flex items-center gap-2 min-h-11 px-4 rounded-full bg-white border border-line t-small font-medium cursor-pointer"
    >
      <ArrowLeft size={16} aria-hidden /> Change role
    </button>
  );
}

/* o02 — Hi, explorer! Enter your class code */
export function ClassCode() {
  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const reading = useSpeaking() === "o02";
  const full = code.every((c) => c);
  const text = code.join("");

  const set = (i: number, v: string) => {
    const ch = v.replace(/[^a-z0-9]/gi, "").toUpperCase();
    if (ch.length > 1) {
      // pasted code — spread it over the boxes
      const next = [...code];
      ch.slice(0, 6 - i).split("").forEach((c, j) => (next[i + j] = c));
      setCode(next);
      refs.current[Math.min(5, i + ch.length)]?.focus();
      return;
    }
    const next = [...code];
    next[i] = ch;
    setCode(next);
    if (ch && i < 5) refs.current[i + 1]?.focus();
  };

  const submit = () => {
    if (!full) return;
    if (text !== "MRW5IK") toast("That's not Mr. West's demo code (MRW5IK), but any 6 characters work here — welcome in!");
    goStudent("s01");
  };

  return (
    <div className="absolute inset-0">
      <div className="absolute top-6 left-8">
        <Logo h={44} />
      </div>
      <ChangeRole />
      <div className="absolute left-[262px] top-[440px] bob"><Buddy id="nova" size={80} /></div>
      <div className="absolute left-[880px] top-[150px] bob" style={{ animationDelay: ".6s" }}><Buddy id="bubbles" size={70} /></div>
      <div className="absolute left-1/2 top-[110px] -translate-x-1/2 w-[520px] rounded-panel bg-white shadow-[0_20px_50px_-20px_rgb(35_61_0/0.25)] px-12 pt-8 pb-10 text-center">
        <Buddy id="sprout" size={84} bob className="mx-auto" />
        <h1 className="t-h1 mt-3">Hi, explorer!</h1>
        <p className="t-body text-muted mt-1" id="code-label">Enter your class code</p>
        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="flex justify-center gap-3" role="group" aria-labelledby="code-label">
            {code.map((c, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                value={c}
                aria-label={`Code character ${i + 1}`}
                autoFocus={i === 0}
                onChange={(e) => set(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !c && i > 0) refs.current[i - 1]?.focus();
                }}
                className="size-[60px] rounded-xl bg-sage border-2 border-line text-center font-head font-semibold text-[26px] text-ink uppercase focus:border-green focus:bg-white outline-none"
                inputMode="text"
                autoComplete="off"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => speak("o02", "Type the six letters and numbers from your class code. Then tap Next.")}
            className={`press mt-5 inline-flex items-center gap-2 min-h-11 px-4 rounded-full bg-[var(--amber-soft)] text-amber t-small font-semibold cursor-pointer`}
          >
            <Volume2 size={16} className={reading ? "reading" : ""} aria-hidden /> {reading ? "Reading…" : "Hear the steps"}
          </button>
          <p className="t-small text-muted mt-2">Demo: any 6 letters or numbers work.</p>
          <Btn type="submit" size="lg" className="w-full mt-5" disabled={!full}>
            Next
          </Btn>
        </form>
        <div className="flex items-center gap-3 my-5 t-small text-muted">
          <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
        </div>
        <Btn
          variant="secondary"
          className="w-full"
          onClick={() => {
            toast("Demo sign-in — you're in as Jaiden");
            goStudent("s01");
          }}
        >
          Sign in with my school Google account
        </Btn>
      </div>
      <ToastLayer className="top-6 left-1/2 -translate-x-1/2" />
    </div>
  );
}

/* o03 — Welcome back, teacher */
export function TeacherSignIn() {
  const [email, setEmail] = useState("b.west@pgcps.org");
  const [pw, setPw] = useState("planets2026");
  const [show, setShow] = useState(false);
  const [stay, setStay] = useState(true);
  const enter = () => {
    toast("Demo sign-in — you're in as Mr. West");
    goTeacher("t01");
  };
  return (
    <div className="absolute inset-0 flex bg-white">
      <div className="flex-1 relative">
        <div className="absolute top-10 left-16">
          <Logo h={48} />
        </div>
        <div className="absolute left-16 top-[180px] w-[480px]">
          <h1 className="t-h1">Welcome back, teacher</h1>
          <Btn size="lg" className="w-full mt-6" onClick={enter}>
            Continue with district Google
          </Btn>
          <div className="flex items-center gap-3 my-5 t-small text-muted">
            <span className="h-px flex-1 bg-line" /> or use email <span className="h-px flex-1 bg-line" />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enter();
            }}
          >
            <label className="block t-small font-semibold text-ink" htmlFor="t-email">School email</label>
            <input id="t-email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full h-12 rounded-xl border-2 border-green px-4 t-body outline-none" />
            <label className="block t-small font-semibold text-ink mt-4" htmlFor="t-pw">Password</label>
            <div className="relative mt-1.5">
              <input id="t-pw" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} className="w-full h-12 rounded-xl border border-line px-4 pr-12 t-body outline-none focus:border-green" />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-1 top-1/2 -translate-y-1/2 grid place-items-center size-11 text-muted cursor-pointer">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className="flex items-center justify-between mt-3">
              <label className="inline-flex items-center gap-2 t-small cursor-pointer min-h-11">
                <input type="checkbox" checked={stay} onChange={(e) => setStay(e.target.checked)} className="size-5 accent-[var(--green)]" />
                Stay signed in
              </label>
              <button type="button" onClick={() => toast("Password reset isn't part of this prototype — any password works.")} className="t-small font-semibold text-green min-h-11 cursor-pointer">
                Forgot password?
              </button>
            </div>
            <Btn type="submit" variant="secondary" className="w-full mt-3">Sign in</Btn>
          </form>
        </div>
      </div>
      <div className="w-[560px] bg-[var(--space-soft)] relative">
        <ChangeRole />
        <div className="absolute left-12 right-12 top-[200px]">
          <h2 className="t-h2 mb-5">Your morning, at a glance</h2>
          {[
            { icon: <CalendarCheck size={20} />, bg: "bg-mint text-green", t: "22 of 24 here" },
            { icon: <Hand size={20} />, bg: "bg-[var(--amber-soft)] text-amber", t: "Jaiden needs a hand" },
            { icon: <FlaskConical size={20} />, bg: "bg-[var(--matter-soft)] text-matter", t: "2 catch-up kits sent" },
          ].map((r) => (
            <div key={r.t} className="flex items-center gap-4 rounded-card bg-white px-5 py-5 mb-4 shadow-sm">
              <span className={`grid place-items-center size-11 rounded-xl ${r.bg}`}>{r.icon}</span>
              <span className="font-head font-semibold text-[18px] text-ink">{r.t}</span>
            </div>
          ))}
        </div>
      </div>
      <ToastLayer className="top-6 left-1/2 -translate-x-1/2" />
    </div>
  );
}
