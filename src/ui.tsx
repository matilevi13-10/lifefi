import { motion, useReducedMotion } from "framer-motion";
import { Volume2 } from "lucide-react";
import { useSyncExternalStore, type CSSProperties, type ReactNode, type Ref, type ButtonHTMLAttributes } from "react";
import { getState, useStore, type BuddyId } from "./store";

/* ---------------- tiny ephemeral stores (not persisted) ---------------- */

function mini<T>(initial: T) {
  let v = initial;
  const ls = new Set<() => void>();
  return {
    get: () => v,
    set: (n: T) => {
      v = n;
      ls.forEach((l) => l());
    },
    use: () =>
      useSyncExternalStore(
        (l) => {
          ls.add(l);
          return () => ls.delete(l);
        },
        () => v,
      ),
  };
}

/* ---------------- toasts ---------------- */

export interface Toast {
  id: number;
  text: string;
  title?: string;
  action?: { label: string; run: () => void };
  tone?: "default" | "success";
}
const toasts = mini<Toast[]>([]);
let tid = 0;
export function toast(text: string, opts: Partial<Omit<Toast, "id" | "text">> = {}) {
  const t: Toast = { id: ++tid, text, ...opts };
  toasts.set([...toasts.get().slice(-2), t]);
  window.setTimeout(() => dismissToast(t.id), opts.action ? 6000 : 3600);
}
export function dismissToast(id: number) {
  toasts.set(toasts.get().filter((t) => t.id !== id));
}
export const useToasts = toasts.use;

/* ---------------- read aloud (speechSynthesis) ---------------- */

const speaking = mini<string | null>(null);
export const useSpeaking = speaking.use;

export function speak(id: string, text: string, opts: { force?: boolean } = {}) {
  const s = getState().settings;
  if (!opts.force && !s.readAloud) {
    toast("Read aloud is off — turn it on in Settings.");
    return;
  }
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    toast("Read-aloud isn't available on this device");
    return;
  }
  const synth = window.speechSynthesis;
  if (speaking.get() === id) {
    synth.cancel();
    speaking.set(null);
    return;
  }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = s.speed === "slow" ? 0.75 : s.speed === "fast" ? 1.25 : 1;
  u.lang = "en-US";
  u.onend = () => speaking.get() === id && speaking.set(null);
  u.onerror = () => speaking.get() === id && speaking.set(null);
  speaking.set(id);
  synth.speak(u);
  // Some browsers never fire onend if no voice is installed — clear the state anyway.
  window.setTimeout(() => {
    if (speaking.get() === id && !synth.speaking && !synth.pending) speaking.set(null);
  }, 1500);
}
export function stopSpeaking() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  speaking.set(null);
}

/* ---------------- soft pop (Sound effects setting) ---------------- */

let ctx: AudioContext | null = null;
export function pop(kind: "pop" | "good" = "pop") {
  if (!getState().settings.sound) return;
  try {
    ctx ??= new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    const t = ctx.currentTime;
    o.frequency.setValueAtTime(kind === "good" ? 660 : 520, t);
    o.frequency.exponentialRampToValueAtTime(kind === "good" ? 990 : 380, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.18);
  } catch {
    /* audio blocked — silent is fine for a sound effect */
  }
}

/* ---------------- motion ---------------- */

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Calm mode (student setting) or OS reduced motion. */
export function useCalm(scope: "student" | "other" = "student") {
  const calm = useStore((s) => s.settings.calm);
  const sys = useReducedMotion();
  return !!sys || (scope === "student" && calm);
}

export function Page({ k, dir, children, className = "", calm }: { k: string; dir: 1 | -1; children: ReactNode; className?: string; calm?: boolean }) {
  return (
    <motion.div
      key={k}
      className={className}
      initial={{ opacity: 0, y: calm ? 0 : 8 * dir }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: calm ? 0 : -8 * dir }}
      transition={{ duration: calm ? 0 : 0.22, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------- buttons & controls ---------------- */

type Variant = "primary" | "secondary" | "soft" | "amber" | "ghost" | "dark";
const VAR: Record<Variant, string> = {
  primary: "bg-green text-white shadow-[inset_0_-4px_0_var(--forest)] hover:brightness-110",
  secondary: "bg-white text-ink border border-line shadow-[inset_0_-4px_0_var(--line)] hover:bg-sage",
  soft: "bg-mint text-ink hover:brightness-95",
  amber: "bg-[var(--amber-soft)] text-amber hover:brightness-97",
  ghost: "bg-transparent text-green hover:bg-sage",
  dark: "bg-forest text-white hover:brightness-125",
};
const SIZE = {
  sm: "min-h-11 px-4 text-[15px] rounded-xl",
  md: "min-h-12 px-6 text-[17px] rounded-xl",
  lg: "min-h-14 px-7 text-[20px] rounded-xl",
};

export function Btn({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof SIZE; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      type="button"
      {...rest}
      className={`press t-button inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer select-none disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none ${VAR[variant]} ${SIZE[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function IconBtn({ label, children, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={`press grid place-items-center size-11 rounded-full border border-line bg-white text-ink hover:bg-sage cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

export function Listen({ id, text, className = "", label = "Listen" }: { id: string; text: string; className?: string; label?: string }) {
  const active = useSpeaking() === id;
  return (
    <button
      type="button"
      onClick={() => speak(id, text)}
      aria-pressed={active}
      aria-label={active ? "Stop reading" : `${label} — read this aloud`}
      className={`press inline-flex items-center gap-2 min-h-11 px-4 rounded-full bg-[var(--amber-soft)] text-amber font-semibold t-small cursor-pointer hover:brightness-97 ${active ? "ring-2 ring-amberline" : ""} ${className}`}
    >
      <Volume2 size={17} className={active ? "reading" : ""} aria-hidden />
      {active ? "Reading…" : label}
    </button>
  );
}

export function Toggle({ checked, onChange, label, className = "" }: { checked: boolean; onChange: (v: boolean) => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative shrink-0 w-[52px] h-[30px] rounded-full cursor-pointer transition-colors duration-200 ${checked ? "bg-green" : "bg-line"} ${className}`}
    >
      <span
        className="absolute top-[3px] left-[3px] size-6 rounded-full bg-white shadow transition-transform duration-200"
        style={{ transform: checked ? "translateX(22px)" : "none" }}
      />
    </button>
  );
}

export function Chip({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span style={style} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 t-small font-medium ${className}`}>{children}</span>;
}

/* ---------------- buddies, avatars, logo ---------------- */

export const BUDDIES: { id: BuddyId; name: string }[] = [
  { id: "sprout", name: "Sprout" },
  { id: "nova", name: "Nova" },
  { id: "pebble", name: "Pebble" },
  { id: "bubbles", name: "Bubbles" },
  { id: "zap", name: "Zap" },
  { id: "drop", name: "Drop" },
];

/** Square buddy tile (512×512 white-background PNG) — never stretched or recoloured. */
export function Buddy({ id, size, bob = false, wave = false, className = "", alt }: { id: BuddyId; size: number; bob?: boolean; wave?: boolean; className?: string; alt?: string }) {
  const name = BUDDIES.find((b) => b.id === id)?.name ?? id;
  return (
    <div className={`mix-blend-multiply ${bob ? "bob" : ""} ${className}`} style={{ width: size, height: size }}>
      <img
        src={`/images/buddies/${id}.png`}
        width={size}
        height={size}
        alt={alt ?? `${name}, explorer buddy`}
        draggable={false}
        className={`block size-full rounded-[14%] overflow-hidden ${wave ? "wave" : ""}`}
      />
    </div>
  );
}

/** A buddy on a dark surface: white circle, tile corners clipped. */
export function BuddyCoin({ id, size, bob = false, wave = false, className = "" }: { id: BuddyId; size: number; bob?: boolean; wave?: boolean; className?: string }) {
  const name = BUDDIES.find((b) => b.id === id)?.name ?? id;
  return (
    <div className={`${bob ? "bob" : ""} shrink-0 rounded-full bg-white overflow-hidden ${className}`} style={{ width: size, height: size }}>
      <img src={`/images/buddies/${id}.png`} width={size} height={size} alt={`${name}, explorer buddy`} draggable={false} className={`block size-full scale-[1.12] ${wave ? "wave" : ""}`} />
    </div>
  );
}

// Face focal points (x, y as 0–1) — avatars centre on the face, not the whole tile.
const FACE: Record<BuddyId, [number, number]> = {
  sprout: [0.47, 0.42],
  nova: [0.48, 0.42],
  pebble: [0.4, 0.42],
  bubbles: [0.46, 0.45],
  zap: [0.5, 0.4],
  drop: [0.42, 0.38],
};

export function BuddyAvatar({ id, size = 40, className = "" }: { id: BuddyId; size?: number; className?: string }) {
  const z = 1.75;
  const [fx, fy] = FACE[id];
  const px = Math.min(100, Math.max(0, ((fx * z - 0.5) / (z - 1)) * 100));
  const py = Math.min(100, Math.max(0, ((fy * z - 0.5) / (z - 1)) * 100));
  return (
    <span
      role="img"
      aria-label={`${id} avatar`}
      className={`inline-block shrink-0 rounded-full bg-white border border-line ${className}`}
      style={{
        width: size,
        height: size,
        backgroundImage: `url(/images/buddies/${id}.png)`,
        backgroundSize: `${z * 100}%`,
        backgroundPosition: `${px}% ${py}%`,
      }}
    />
  );
}

export function Initials({ text, size = 40, bg = "var(--forest)", fg = "white", className = "" }: { text: string; size?: number; bg?: string; fg?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-grid place-items-center shrink-0 rounded-full font-head font-semibold ${className}`}
      style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.36 }}
    >
      {text}
    </span>
  );
}

export function Logo({ h = 44, className = "" }: { h?: number; className?: string }) {
  return (
    <img
      src="/images/logo.png"
      alt="Life-Fi"
      height={h}
      width={Math.round((h * 140) / 35)}
      className={`block rounded-[6px] ${className}`}
      style={{ height: h, width: Math.round((h * 140) / 35) }}
      draggable={false}
    />
  );
}

export function ProgressBar({ value, color = "var(--green)", track = "var(--line)", h = 8, className = "", label }: { value: number; color?: string; track?: string; h?: number; className?: string; label?: string }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`w-full rounded-full overflow-hidden ${className}`}
      style={{ height: h, background: track }}
    >
      <div className="h-full rounded-full" style={{ width: `${Math.max(2, value * 100)}%`, background: color, transition: "width 400ms ease-out" }} />
    </div>
  );
}
