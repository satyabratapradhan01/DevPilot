import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import {
  PiCheckBold,
  PiFileTsxDuotone,
  PiSpinnerGapBold,
  PiCircleFill,
} from 'react-icons/pi';
import DevPilotLogo from './DevPilotLogo';
import { SiGithub, SiGmail, SiGoogle, SiNodedotjs, SiReact } from 'react-icons/si';

/* Steps 0..steps-1 on a loop while the card is on screen. Reduced motion shows the final frame. */
function useTicker(ref, steps, ms) {
  const inView = useInView(ref, { margin: '-60px' });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return undefined;
    const t = setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => clearInterval(t);
  }, [inView, reduce, steps, ms]);
  return reduce ? steps - 1 : step;
}

const fade = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.28, ease: 'easeOut' },
};

/* ------------------------------ Editor ------------------------------ */

const CODE = [
  [['export default function ', '#C792EA'], ['HabitCard', '#82AAFF'], ['({ habit }) {', '#ffffffb3']],
  [['  const ', '#C792EA'], ['streak', '#ffffffd9'], [' = ', '#ffffff80'], ['useStreak', '#82AAFF'], ['(habit.id);', '#ffffffb3']],
  [['  return (', '#ffffffb3']],
  [['    <div ', '#F07178'], ['className', '#FFCB6B'], ['="rounded-2xl p-5 bg-white">', '#C3E88D']],
  [['      <h3>', '#F07178'], ['{habit.name}', '#ffffffd9'], ['</h3>', '#F07178']],
  [['      <Flame ', '#F07178'], ['count', '#FFCB6B'], ['={streak} />', '#ffffffb3']],
  [['      <WeekChart ', '#F07178'], ['days', '#FFCB6B'], ['={habit.log} />', '#ffffffb3']],
  [['    </div>', '#F07178']],
  [['  );', '#ffffffb3']],
  [['}', '#ffffffb3']],
];

function EditorMock() {
  const ref = useRef(null);
  const step = useTicker(ref, CODE.length + 5, 420);
  const shown = Math.min(step + 1, CODE.length);
  const done = step >= CODE.length;
  return (
    <div ref={ref} className="relative rounded-xl bg-[#1A1B1F] ring-1 ring-black/20 overflow-hidden shadow-[0_24px_50px_-24px_rgba(22,19,15,.6)]">
      <div className="flex items-center h-9 bg-[#141518] border-b border-white/5 text-[12px]">
        <span className="flex items-center gap-1.5 h-full px-3.5 bg-[#1A1B1F] text-white/85 border-t-2 border-[#F5333F]">
          <PiFileTsxDuotone className="w-4 h-4 text-[#82AAFF]" /> HabitCard.tsx
        </span>
        <span className="px-3.5 text-white/35">App.tsx</span>
        <span className="px-3.5 text-white/35 hidden sm:block">useStreak.ts</span>
      </div>
      <pre className="p-4 font-mono text-[11.5px] sm:text-[12.5px] leading-[1.75] overflow-hidden min-h-[245px] lg:min-h-[400px]">
        {CODE.slice(0, shown).map((line, i) => (
          <motion.div key={i} className="flex" initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
            <span className="w-6 shrink-0 text-white/20 select-none">{i + 1}</span>
            <span className="whitespace-pre">
              {line.map(([t, c], j) => <span key={j} style={{ color: c }}>{t}</span>)}
              {i === shown - 1 && !done && <span className="type-caret inline-block w-[7px] h-[14px] -mb-[2px] ml-0.5 bg-[#F5333F]" />}
            </span>
          </motion.div>
        ))}
      </pre>
      <AnimatePresence>
        {done && (
          <motion.div {...fade} className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg bg-[#22A06B] px-2.5 py-1.5 text-[11.5px] font-semibold text-white shadow-lg">
            <PiCheckBold className="w-3 h-3" /> Saved · hot-reloaded
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ----------------------------- Terminal ----------------------------- */

const TERM = [
  { t: '❯ npm install', c: 'text-white/85', prompt: true },
  { t: 'added 214 packages in 6.2s', c: 'text-white/40' },
  { t: '❯ npm run dev', c: 'text-white/85', prompt: true },
  { t: 'VITE v6.4 ready in 412 ms', c: 'text-[#7FD8A6]' },
  { t: '➜ Local: localhost:5173', c: 'text-white/80' },
];

function TerminalMock() {
  const ref = useRef(null);
  const step = useTicker(ref, TERM.length + 4, 650);
  const shown = Math.min(step + 1, TERM.length);
  return (
    <div ref={ref} className="rounded-xl bg-[#16130F] p-4 font-mono text-[12px] leading-[1.85] min-h-[150px] shadow-[0_24px_50px_-24px_rgba(22,19,15,.6)]">
      {TERM.slice(0, shown).map((l, i) => (
        <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={l.c}>
          {l.prompt ? <><span className="text-[#F5333F]">❯</span>{l.t.slice(1)}</> : l.t}
        </motion.div>
      ))}
      {shown < TERM.length && <PiSpinnerGapBold className="w-3.5 h-3.5 text-white/50 animate-spin mt-1" />}
    </div>
  );
}

/* ----------------------------- Preview ------------------------------ */

const SERIES = [
  [40, 62, 30, 78, 52, 90, 66],
  [55, 38, 70, 45, 82, 60, 74],
  [30, 70, 55, 62, 40, 84, 92],
];

function PreviewMock() {
  const ref = useRef(null);
  const step = useTicker(ref, SERIES.length, 1600);
  const data = SERIES[step];
  const peak = data.indexOf(Math.max(...data));
  return (
    <div ref={ref} className="rounded-xl bg-white ring-1 ring-black/[0.06] overflow-hidden shadow-[0_18px_40px_-24px_rgba(22,19,15,.45)]">
      <div className="flex items-center gap-1.5 px-3 h-7 bg-[#F3F1EC] border-b border-black/5">
        <span className="w-2 h-2 rounded-full bg-[#FF5F57]" />
        <span className="w-2 h-2 rounded-full bg-[#FEBC2E]" />
        <span className="w-2 h-2 rounded-full bg-[#28C840]" />
        <span className="ml-2 text-[10px] font-mono text-black/40">localhost:5173</span>
        <span className="ml-auto flex items-center gap-1 text-[10px] font-medium text-[#22A06B]">
          <PiCircleFill className="w-1.5 h-1.5 animate-pulse" /> live
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[13px] font-semibold text-[#16130F]">This week</span>
          <AnimatePresence mode="wait">
            <motion.span key={step} {...fade} className="font-display text-[22px] leading-none text-[#16130F]">
              {data.reduce((a, b) => a + b, 0)}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="mt-3 flex items-end gap-1.5 h-20">
          {data.map((h, i) => (
            <motion.span
              key={i}
              className="flex-1 rounded-[4px]"
              animate={{ height: `${h}%`, backgroundColor: i === peak ? '#0B2E9E' : 'rgba(11,46,158,.16)' }}
              transition={{ type: 'spring', stiffness: 160, damping: 18 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Chat -------------------------------- */

function ChatMock() {
  const ref = useRef(null);
  const step = useTicker(ref, 7, 900);
  return (
    <div ref={ref} className="space-y-2.5 min-h-[150px]">
      <AnimatePresence>
        {step >= 0 && (
          <motion.div key="u" {...fade} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#16130F] px-3.5 py-2.5 text-[13.5px] text-white">
            Add dark mode and a weekly summary email
          </motion.div>
        )}
        {step >= 1 && step < 3 && (
          <motion.div key="typing" {...fade} className="w-fit rounded-2xl rounded-bl-md bg-white ring-1 ring-black/5 px-4 py-3 flex gap-1">
            {[0, 1, 2].map((d) => (
              <motion.span
                key={d}
                className="w-1.5 h-1.5 rounded-full bg-[#16130F]/40"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 0.7, repeat: Infinity, delay: d * 0.12 }}
              />
            ))}
          </motion.div>
        )}
        {step >= 3 && (
          <motion.div key="a" {...fade} className="w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-white ring-1 ring-black/5 px-3.5 py-2.5 text-[13.5px] text-[#16130F]/80">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#16130F] mb-1.5">
              <DevPilotLogo className="w-4 h-4" alt="" /> DevPilot
            </div>
            Done. Updated 3 files:
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['ThemeToggle.tsx', 'App.tsx', 'mailer.ts'].map((f, i) =>
                step >= 4 + Math.min(i, 1) ? (
                  <motion.span key={f} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="font-mono text-[11.5px] bg-[#EFEDE7] px-1.5 py-0.5 rounded">
                    {f}
                  </motion.span>
                ) : null
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------ Sign-in ------------------------------ */

const CODE_DIGITS = ['4', '8', '2', '9', '1', '6'];

function SignInMock() {
  const ref = useRef(null);
  const step = useTicker(ref, 10, 420);
  const filled = Math.min(step, 6);
  const verified = step >= 7;
  return (
    <div ref={ref}>
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { icon: SiGoogle, label: 'Google' },
          { icon: SiGithub, label: 'GitHub' },
          { icon: SiGmail, label: 'Email code', active: true },
        ].map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.label}
              className={`rounded-xl py-3.5 flex flex-col items-center gap-1.5 transition-colors ${
                p.active ? 'bg-white ring-[1.5px] ring-[#0B2E9E]' : 'bg-white ring-1 ring-black/5'
              }`}
            >
              <Icon className="w-5 h-5 text-[#16130F]" />
              <span className="text-[12.5px] font-medium text-[#16130F]/75">{p.label}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-center gap-1.5">
        {CODE_DIGITS.map((d, i) => (
          <span
            key={i}
            className={`w-9 h-11 sm:w-10 sm:h-12 rounded-lg grid place-items-center font-mono text-[17px] text-[#16130F] transition-all duration-200 ${
              verified ? 'bg-[#E7F6EE] ring-1 ring-[#22A06B]/50' : i === filled ? 'bg-white ring-2 ring-[#0B2E9E]' : 'bg-white ring-1 ring-black/10'
            }`}
          >
            <AnimatePresence>
              {i < filled && (
                <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{d}</motion.span>
              )}
            </AnimatePresence>
          </span>
        ))}
        <motion.span
          animate={{ scale: verified ? 1 : 0, opacity: verified ? 1 : 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 16 }}
          className="ml-1.5 grid place-items-center w-7 h-7 rounded-full bg-[#22A06B] text-white"
        >
          <PiCheckBold className="w-3.5 h-3.5" />
        </motion.span>
      </div>
    </div>
  );
}

/* --------------------------- Small animated --------------------------- */

const ROUTES = [
  { prompt: 'Build a Kanban board', target: 'react' },
  { prompt: 'Make a REST API for todos', target: 'node' },
  { prompt: 'Design a portfolio site', target: 'react' },
  { prompt: 'Create a webhook logger', target: 'node' },
];

function RouterMock() {
  const ref = useRef(null);
  const step = useTicker(ref, ROUTES.length, 1800);
  const r = ROUTES[step];
  return (
    <div ref={ref} className="space-y-3">
      <div className="h-9 rounded-lg bg-white ring-1 ring-black/[0.06] px-3 flex items-center text-[13px] text-[#16130F]/75 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.span key={r.prompt} {...fade}>“{r.prompt}”</motion.span>
        </AnimatePresence>
      </div>
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFEDE7]">
        {[
          { id: 'react', label: 'React', icon: SiReact },
          { id: 'node', label: 'Node', icon: SiNodedotjs },
        ].map((o) => {
          const Icon = o.icon;
          const active = r.target === o.id;
          return (
            <div key={o.id} className="relative h-9 grid place-items-center">
              {active && (
                <motion.span layoutId="route-pill" className="absolute inset-0 rounded-[9px] bg-white shadow-[0_1px_2px_rgba(22,19,15,.15)]" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
              )}
              <span className={`relative flex items-center gap-1.5 text-[13px] font-medium ${active ? 'text-[#16130F]' : 'text-[#16130F]/45'}`}>
                <Icon className="w-3.5 h-3.5" /> {o.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PersistMock() {
  const ref = useRef(null);
  const step = useTicker(ref, 1000, 1000);
  const tab = Math.floor(step / 2) % 2 === 0 ? 'code' : 'preview';
  const secs = 42 + step;
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return (
    <div ref={ref} className="space-y-3">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFEDE7]">
        {['code', 'preview'].map((t) => (
          <div key={t} className="relative h-9 grid place-items-center">
            {tab === t && (
              <motion.span layoutId="persist-tab" className="absolute inset-0 rounded-[9px] bg-white shadow-[0_1px_2px_rgba(22,19,15,.15)]" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
            )}
            <span className={`relative text-[13px] font-medium capitalize ${tab === t ? 'text-[#16130F]' : 'text-[#16130F]/45'}`}>{t}</span>
          </div>
        ))}
      </div>
      <div className="h-9 rounded-lg bg-white ring-1 ring-black/[0.06] px-3 flex items-center justify-between text-[12.5px]">
        <span className="flex items-center gap-1.5 text-[#17784F] font-medium">
          <PiCircleFill className="w-2 h-2 animate-pulse" /> dev server running
        </span>
        <span className="font-mono text-[#16130F]/60 tabular-nums">{mm}:{ss}</span>
      </div>
    </div>
  );
}

function ContinueMock() {
  const ref = useRef(null);
  const step = useTicker(ref, 8, 600);
  const parts = [
    { label: 'Part 1', fill: Math.min(step / 2, 1) },
    { label: 'Part 2', fill: Math.min(Math.max((step - 2) / 2, 0), 1) },
    { label: 'Part 3', fill: Math.min(Math.max((step - 4) / 2, 0), 1) },
  ];
  return (
    <div ref={ref} className="space-y-2">
      {parts.map((p) => (
        <div key={p.label} className="flex items-center gap-3">
          <span className="w-11 text-[11.5px] font-mono text-[#16130F]/50">{p.label}</span>
          <div className="flex-1 h-2 rounded-full bg-[#EFEDE7] overflow-hidden">
            <motion.div className="h-full rounded-full bg-[#0B2E9E]" animate={{ width: `${p.fill * 100}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
          </div>
          <motion.span animate={{ opacity: p.fill === 1 ? 1 : 0.15 }} className="text-[#22A06B]">
            <PiCheckBold className="w-3.5 h-3.5" />
          </motion.span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------- Layout ------------------------------- */

const MESH = {
  blue: 'radial-gradient(60% 70% at 15% 0%, #CFDBFF 0%, transparent 60%), radial-gradient(50% 60% at 100% 20%, #FFE1D2 0%, transparent 60%), radial-gradient(60% 60% at 60% 100%, #E9E2FF 0%, transparent 60%), #F5F6FA',
  warm: 'radial-gradient(70% 70% at 0% 100%, #FFE3D6 0%, transparent 60%), radial-gradient(60% 70% at 100% 0%, #FFF1CF 0%, transparent 60%), #FAF7F2',
  mint: 'radial-gradient(70% 70% at 100% 100%, #CFF2E2 0%, transparent 60%), radial-gradient(60% 60% at 0% 0%, #DDE8FF 0%, transparent 60%), #F4F8F6',
  lilac: 'radial-gradient(70% 70% at 0% 0%, #E6DEFF 0%, transparent 60%), radial-gradient(60% 70% at 100% 100%, #D7E6FF 0%, transparent 60%), #F6F5FB',
  dark: 'radial-gradient(60% 60% at 80% 0%, rgba(245,51,63,.35) 0%, transparent 60%), radial-gradient(70% 70% at 0% 100%, rgba(11,46,158,.55) 0%, transparent 60%), #0E0F13',
};

/* Bottom-anchored floating panel: the visual bleeds into the caption edge, Stripe-style. */
function Panel({ children, className = '' }) {
  return (
    <div className={`relative rounded-t-2xl bg-white/95 ring-1 ring-black/[0.06] shadow-[0_-1px_0_rgba(255,255,255,.8)_inset,0_20px_50px_-20px_rgba(22,19,15,.25)] p-4 sm:p-5 ${className}`}>
      {children}
    </div>
  );
}

function Tile({ className = '', title, body, mesh = 'blue', dark = false, visualClass = '', children, delay = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
      className={`group flex flex-col overflow-hidden rounded-[22px] ${
        dark
          ? 'bg-[#0E0F13] ring-1 ring-white/10 shadow-[0_30px_60px_-30px_rgba(7,17,56,.6)]'
          : 'bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(22,19,15,.04),0_16px_40px_-24px_rgba(22,19,15,.18)]'
      } ${className}`}
    >
      <div
        className={`relative flex-1 flex flex-col justify-end overflow-hidden px-5 sm:px-7 pt-8 sm:pt-10 min-h-[210px] ${visualClass}`}
        style={{ background: MESH[mesh] }}
      >
        <div className="transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1">{children}</div>
      </div>
      <p className={`px-6 sm:px-7 py-5 sm:py-6 text-[15px] leading-[1.55] border-t ${dark ? 'border-white/10 text-white/55' : 'border-black/[0.06] text-[#16130F]/55'}`}>
        <strong className={`font-semibold ${dark ? 'text-white' : 'text-[#16130F]'}`}>{title}.</strong> {body}
      </p>
    </motion.article>
  );
}

export default function FeatureGrid() {
  return (
    <section id="features" className="py-20 sm:py-32 px-5 sm:px-6 bg-[#F7F6F2]">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid lg:grid-cols-[1.25fr_1fr] gap-6 lg:gap-16 items-end mb-12 sm:mb-16">
          <h2 className="font-display text-[38px] sm:text-[58px] leading-[1.02] tracking-[-0.01em] text-[#16130F]">
            Everything between the prompt and a running app.
          </h2>
          <p className="text-[16.5px] sm:text-[18px] leading-[1.55] text-[#16130F]/60 lg:pb-2">
            An editor, a terminal, a live preview and a chat that remembers context, all in one browser tab. Nothing to install, no VM to wait for.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
          <Tile
            className="md:col-span-2 lg:col-span-4"
            mesh="blue"
            visualClass="min-h-[320px] sm:min-h-[400px] lg:pl-12 lg:pr-0"
            title="Every generated file is yours"
            body="Open anything in a VS Code-grade editor. Edits hot-reload into the running preview the moment you save."
          >
            <div className="max-h-[330px] lg:-mr-px [&>div]:rounded-b-none [&>div]:lg:rounded-r-none [&_pre]:min-h-[290px]">
              <EditorMock />
            </div>
          </Tile>

          <Tile
            className="md:col-span-2 lg:col-span-2"
            dark
            mesh="dark"
            delay={0.08}
            title="It runs in your tab"
            body="npm install and the Vite dev server boot inside a WebContainer. No cloud machine."
          >
            <div className="[&>div]:rounded-b-none [&>div]:ring-1 [&>div]:ring-white/10 [&>div]:bg-black/60 [&>div]:backdrop-blur [&>div]:min-h-[230px] lg:[&>div]:min-h-[300px]">
              <TerminalMock />
            </div>
          </Tile>

          <Tile className="lg:col-span-2" mesh="mint" title="Watch it come alive" body="The real app renders next to the code, updating as files land.">
            <div className="[&>div]:rounded-b-none">
              <PreviewMock />
            </div>
          </Tile>

          <Tile className="lg:col-span-2" mesh="warm" delay={0.08} title="Keep talking until it's right" body="Ask for a feature, a fix or a new layout. The whole conversation stays in context.">
            <Panel>
              <ChatMock />
            </Panel>
          </Tile>

          <Tile className="md:col-span-2 lg:col-span-2" mesh="lilac" delay={0.16} title="Sign in without a password" body="Google, GitHub, or a six-digit code sent to your Gmail.">
            <Panel>
              <SignInMock />
            </Panel>
          </Tile>

          <Tile className="lg:col-span-2" mesh="lilac" title="The right stack, picked for you" body="Each prompt is classified as a React app or a Node API before a file is written.">
            <Panel>
              <RouterMock />
            </Panel>
          </Tile>

          <Tile className="lg:col-span-2" mesh="mint" delay={0.08} title="Switch tabs, keep running" body="Code and Preview share one dev server, so nothing restarts.">
            <Panel>
              <PersistMock />
            </Panel>
          </Tile>

          <Tile className="md:col-span-2 lg:col-span-2" mesh="blue" delay={0.16} title="Long projects, finished" body="When a big build hits the output limit, generation picks up where it stopped.">
            <Panel>
              <ContinueMock />
            </Panel>
          </Tile>
        </div>
      </div>
    </section>
  );
}
