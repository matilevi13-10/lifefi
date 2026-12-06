import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { go, resetDemo, useStore, type Role } from "./store";
import { dismissToast, EASE, stopSpeaking, toast, useToasts } from "./ui";
import { RoleSelect } from "./screens/Onboarding";
import { StudentApp } from "./screens/Student";
import { TeacherApp } from "./screens/Teacher";
import { ParentApp } from "./screens/Parent";

export const DEVICE: Record<Role, { w: number; h: number; label: string }> = {
  start: { w: 1280, h: 800, label: "Onboarding · web 1280×800" },
  student: { w: 1280, h: 800, label: "Student · Chromebook 1280×800" },
  teacher: { w: 1440, h: 900, label: "Teacher · Desktop 1440×900" },
  parent: { w: 390, h: 844, label: "Parent · Phone 390×844" },
};

/** The current visual scale of the device frame (for pointer maths in drag). */
export const ScaleCtx = createContext(1);
export const useScale = () => useContext(ScaleCtx);

const BAR_H = 56;

export default function App() {
  const role = useStore((s) => s.role);
  const dev = DEVICE[role];
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [fit, setFit] = useState(true);

  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  useEffect(() => { stopSpeaking(); }, [role]);

  const pad = 24;
  const fitScale = Math.min(1, (vp.w - pad * 2) / dev.w, (vp.h - BAR_H - pad * 2) / dev.h);
  const scale = fit ? fitScale : 1;

  return (
    <div className="h-full flex flex-col">
      <ControlBar fit={fit} setFit={setFit} scale={scale} />
      <div className={`flex-1 min-h-0 ${fit ? "overflow-hidden grid place-items-center" : "overflow-auto p-6"}`}>
        <div style={{ width: dev.w * scale, height: dev.h * scale }} className={fit ? "" : "mx-auto"}>
          <div
            className={`relative overflow-hidden bg-sage shadow-2xl ${role === "parent" ? "rounded-[44px] ring-[10px] ring-black" : "rounded-[6px]"}`}
            style={{ width: dev.w, height: dev.h, transform: `scale(${scale})`, transformOrigin: "top left" }}
            data-device={role}
          >
            <ScaleCtx.Provider value={scale}>
              {role === "start" && <RoleSelect />}
              {role === "student" && <StudentApp />}
              {role === "teacher" && <TeacherApp />}
              {role === "parent" && <ParentApp />}
            </ScaleCtx.Provider>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Prototype controls — outside the device, so they never touch the screen layouts. */
function ControlBar({ fit, setFit, scale }: { fit: boolean; setFit: (v: boolean) => void; scale: number }) {
  const role = useStore((s) => s.role);
  const waiting = useStore((s) => s.help.filter((h) => h.status === "waiting").length);
  const tabs: { r: Role; label: string }[] = [
    { r: "start", label: "Start" },
    { r: "student", label: "Student · Jaiden" },
    { r: "teacher", label: "Teacher · Mr. West" },
    { r: "parent", label: "Parent · Milly" },
  ];
  return (
    <div className="shrink-0 flex items-center gap-3 px-4 text-white/90 font-sans text-[13px]" style={{ height: BAR_H }}>
      <span className="font-head font-semibold text-[15px] mr-2">Life-Fi 2.0 · prototype</span>
      <nav aria-label="Switch role" className="flex gap-1 bg-white/10 rounded-full p-1">
        {tabs.map((t) => (
          <button
            key={t.r}
            type="button"
            onClick={() => go(t.r)}
            aria-current={role === t.r ? "page" : undefined}
            className={`press min-h-9 px-3.5 rounded-full cursor-pointer ${role === t.r ? "bg-mint text-forest font-semibold" : "hover:bg-white/10"}`}
          >
            {t.label}
            {t.r === "teacher" && waiting > 0 && (
              <span className="ml-1.5 inline-grid place-items-center min-w-5 h-5 px-1 rounded-full bg-sun text-forest text-[11px] font-bold">{waiting}</span>
            )}
          </button>
        ))}
      </nav>
      <span className="text-white/50 hidden lg:inline">{DEVICE[role].label} · {Math.round(scale * 100)}%</span>
      <div className="ml-auto flex gap-2">
        <button type="button" onClick={() => setFit(!fit)} className="press min-h-9 px-3 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
          {fit ? "View at 100%" : "Fit to window"}
        </button>
        <button
          type="button"
          onClick={() => {
            resetDemo();
            toast("Demo reset — everything is back to the start of class.");
          }}
          className="press min-h-9 px-3 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer inline-flex items-center gap-1.5"
        >
          <RotateCcw size={14} aria-hidden /> Reset demo
        </button>
      </div>
    </div>
  );
}

/* Toasts render inside the device frame. */
export function ToastLayer({ className = "", variant = "light" }: { className?: string; variant?: "light" | "dark" }) {
  const list = useToasts();
  return (
    <div className={`absolute z-50 flex flex-col gap-2 pointer-events-none ${className}`} aria-live="polite" role="status">
      <AnimatePresence initial={false}>
        {list.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE }}
            className={`pointer-events-auto flex items-center gap-3 rounded-2xl pl-4 pr-2 py-2 shadow-xl max-w-[460px] ${variant === "dark" || t.tone === "success" ? "bg-forest text-white" : "bg-forest text-white"}`}
          >
            <div className="flex-1 py-1.5">
              {t.title && <div className="text-[12px] font-semibold opacity-80">{t.title}</div>}
              <div className="text-[14px] font-medium leading-snug">{t.text}</div>
            </div>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.run();
                  dismissToast(t.id);
                }}
                className="press min-h-9 px-3 rounded-lg bg-mint text-forest font-semibold text-[14px] cursor-pointer"
              >
                {t.action.label}
              </button>
            )}
            <button type="button" aria-label="Dismiss" onClick={() => dismissToast(t.id)} className="grid place-items-center size-9 rounded-full hover:bg-white/10 cursor-pointer">
              <X size={16} aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/** Scrolls its child to top whenever `k` changes. */
export function ScrollReset({ k, children, className = "" }: { k: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [k]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
