import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import {
  PiCheckBold,
  PiFileTsxDuotone,
  PiSpinnerGapBold,
  PiCircleFill,
} from 'react-icons/pi';
import { RefreshCw, RotateCcw, Sparkles } from 'lucide-react';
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

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const SERIES = [
  { label: 'This week', delta: '+18%', values: [40, 62, 34, 78, 52, 90, 66] },
  { label: 'Last week', delta: '+9%', values: [55, 38, 70, 45, 82, 60, 74] },
  { label: 'All time', delta: '+32%', values: [30, 70, 55, 62, 48, 84, 94] },
];

function PreviewMock() {
  const ref = useRef(null);
  const autoStep = useTicker(ref, SERIES.length, 2400);
  const [manualSeries, setManualSeries] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [hmrFlash, setHmrFlash] = useState(false);

  const seriesIdx = manualSeries !== null ? manualSeries : autoStep;
  const active = SERIES[seriesIdx];
  const data = active.values;
  const peak = data.indexOf(Math.max(...data));
  const focusIdx = hoveredBar !== null ? hoveredBar : peak;

  const triggerHmr = () => {
    setManualSeries((prev) => ((prev !== null ? prev : autoStep) + 1) % SERIES.length);
    setHmrFlash(true);
    setTimeout(() => setHmrFlash(false), 650);
  };

  return (
    <div ref={ref} className="rounded-xl bg-white ring-1 ring-black/[0.06] overflow-hidden shadow-[0_18px_40px_-24px_rgba(22,19,15,.45)]">
      <div className="flex items-center gap-1.5 px-3 h-7 bg-[#F3F1EC] border-b border-black/5">
        <span className="w-2 h-2 rounded-full bg-[#FF5F57]" />
        <span className="w-2 h-2 rounded-full bg-[#FEBC2E]" />
        <span className="w-2 h-2 rounded-full bg-[#28C840]" />
        <span className="ml-2 text-[10px] font-mono text-black/45">localhost:5173</span>
        <div className="ml-auto flex items-center gap-2">
          <AnimatePresence>
            {hmrFlash && (
              <motion.span
                initial={{ opacity: 0, x: 4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-[9.5px] font-mono text-[#0B2E9E] bg-[#0B2E9E]/10 px-1.5 py-0.5 rounded"
              >
                HMR 14ms
              </motion.span>
            )}
          </AnimatePresence>
          <span className="flex items-center gap-1 text-[10px] font-medium text-[#22A06B]">
            <PiCircleFill className="w-1.5 h-1.5 animate-pulse" /> live
          </span>
          <button
            type="button"
            onClick={triggerHmr}
            aria-label="Reload preview data"
            className="p-0.5 rounded text-black/40 hover:text-[#16130F] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${hmrFlash ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-[#F3F1EC] p-0.5 rounded-md">
            {SERIES.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setManualSeries(idx)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer ${
                  seriesIdx === idx ? 'bg-white text-[#16130F] shadow-xs' : 'text-[#16130F]/50 hover:text-[#16130F]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[10px] font-mono font-medium text-[#17784F] bg-[#E7F6EE] px-1.5 py-0.5 rounded">
              {active.delta}
            </span>
            <AnimatePresence mode="wait">
              <motion.span key={seriesIdx} {...fade} className="font-display text-[22px] leading-none text-[#16130F] tabular-nums">
                {data.reduce((a, b) => a + b, 0)}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="relative mt-3.5 pt-2">
          <div className="pointer-events-none absolute inset-x-0 top-2 bottom-4 flex flex-col justify-between">
            {[0, 1, 2].map((g) => (
              <div key={g} className="border-t border-dashed border-black/[0.06]" />
            ))}
          </div>
          <div className="relative flex items-end gap-1.5 h-20">
            {data.map((h, i) => {
              const isFocus = i === focusIdx;
              return (
                <button
                  key={i}
                  type="button"
                  onMouseEnter={() => setHoveredBar(i)}
                  onMouseLeave={() => setHoveredBar(null)}
                  onClick={() => setHoveredBar((cur) => (cur === i ? null : i))}
                  aria-label={`${DAYS[i]} value ${h}`}
                  className="group/bar relative flex-1 h-full flex flex-col justify-end items-center cursor-pointer focus:outline-none"
                >
                  {isFocus && (
                    <motion.span
                      layoutId="preview-tip"
                      className="mb-1 px-1 py-[1px] rounded bg-[#16130F] text-white text-[9px] font-mono leading-tight shadow-xs"
                    >
                      {h}
                    </motion.span>
                  )}
                  <motion.span
                    className="w-full rounded-[4px]"
                    animate={{
                      height: `${Math.max(h - 10, 18)}%`,
                      backgroundColor: isFocus ? '#0B2E9E' : 'rgba(11,46,158,.18)',
                    }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                  />
                </button>
              );
            })}
          </div>
          <div className="mt-1 flex gap-1.5">
            {DAYS.map((day, idx) => (
              <span
                key={idx}
                className={`flex-1 text-center text-[9.5px] font-mono transition-colors ${
                  idx === focusIdx ? 'text-[#0B2E9E] font-semibold' : 'text-[#16130F]/35'
                }`}
              >
                {day}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Chat -------------------------------- */

const CHAT_SCENARIOS = [
  {
    id: 'dark',
    chip: 'Dark mode',
    prompt: 'Add dark mode and a weekly summary email',
    reply: 'Done. Updated 3 files:',
    files: [
      { name: 'ThemeToggle.tsx', diff: '+42' },
      { name: 'App.tsx', diff: '+9' },
      { name: 'mailer.ts', diff: '+28' },
    ],
  },
  {
    id: 'stripe',
    chip: 'Stripe pay',
    prompt: 'Wire up Stripe checkout for Pro plans',
    reply: 'Ready. Added billing routes:',
    files: [
      { name: 'checkout.ts', diff: '+54' },
      { name: 'Pricing.tsx', diff: '+18' },
    ],
  },
  {
    id: 'csv',
    chip: 'CSV export',
    prompt: 'Let users export filtered rows as CSV',
    reply: 'Added one-click export:',
    files: [
      { name: 'exportCsv.ts', diff: '+31' },
      { name: 'DataTable.tsx', diff: '+12' },
    ],
  },
];

function ChatMock() {
  const ref = useRef(null);
  const autoStep = useTicker(ref, 12, 750);
  const [selectedId, setSelectedId] = useState(null);
  const [manualTick, setManualTick] = useState(0);

  const scenarioIdx =
    selectedId !== null
      ? CHAT_SCENARIOS.findIndex((s) => s.id === selectedId)
      : Math.floor(autoStep / 4) % CHAT_SCENARIOS.length;
  const scenario = CHAT_SCENARIOS[scenarioIdx] || CHAT_SCENARIOS[0];
  const localPhase = selectedId !== null ? manualTick : autoStep % 4;

  useEffect(() => {
    if (selectedId === null) return undefined;
    setManualTick(0);
    const t1 = setTimeout(() => setManualTick(1), 420);
    const t2 = setTimeout(() => setManualTick(2), 900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [selectedId]);

  const showTyping = localPhase === 1;
  const showReply = selectedId !== null ? manualTick >= 2 : localPhase >= 2;

  return (
    <div ref={ref} className="flex flex-col justify-between min-h-[168px] gap-2.5">
      <div className="space-y-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario.id}
            {...fade}
            className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-[#16130F] px-3.5 py-2 text-[13px] leading-snug text-white shadow-xs"
          >
            {scenario.prompt}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {showTyping ? (
            <motion.div key={`typing-${scenario.id}`} {...fade} className="w-fit rounded-2xl rounded-bl-md bg-white ring-1 ring-black/5 px-3.5 py-2.5 flex items-center gap-1.5">
              {[0, 1, 2].map((d) => (
                <motion.span
                  key={d}
                  className="w-1.5 h-1.5 rounded-full bg-[#0B2E9E]/55"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 0.65, repeat: Infinity, delay: d * 0.12 }}
                />
              ))}
            </motion.div>
          ) : showReply ? (
            <motion.div key={`reply-${scenario.id}`} {...fade} className="w-fit max-w-[96%] rounded-2xl rounded-bl-md bg-white ring-1 ring-black/5 px-3.5 py-2.5 text-[13px] text-[#16130F]/80">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#16130F] mb-1">
                <DevPilotLogo className="w-3.5 h-3.5" alt="" /> DevPilot
                <span className="ml-1 text-[10px] font-normal text-[#17784F] bg-[#E7F6EE] px-1.5 py-0.2 rounded-full">
                  applied
                </span>
              </div>
              <span>{scenario.reply}</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {scenario.files.map((f, i) => (
                  <motion.span
                    key={f.name}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.06 }}
                    className="inline-flex items-center gap-1 font-mono text-[11px] bg-[#EFEDE7] px-1.5 py-0.5 rounded text-[#16130F]"
                  >
                    {f.name}
                    <span className="text-[10px] text-[#17784F] font-semibold">{f.diff}</span>
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-1.5 pt-1 border-t border-black/[0.05]">
        <Sparkles className="w-3 h-3 text-[#0B2E9E]/70 shrink-0" />
        <div className="flex flex-wrap gap-1">
          {CHAT_SCENARIOS.map((item) => {
            const isActive = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0B2E9E] text-white shadow-xs'
                    : 'bg-[#EFEDE7] text-[#16130F]/65 hover:text-[#16130F] hover:bg-[#E7E4DC]'
                }`}
              >
                {item.chip}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Sign-in ------------------------------ */

const CODE_DIGITS = ['4', '8', '2', '9', '1', '6'];

function SignInMock() {
  const ref = useRef(null);
  const step = useTicker(ref, 10, 420);
  const [provider, setProvider] = useState('email');
  const [otpSeed, setOtpSeed] = useState(0);

  const filled = provider === 'email' ? Math.min(otpSeed > 0 ? 6 : step, 6) : 0;
  const verified = provider === 'email' ? (otpSeed > 0 || step >= 7) : true;

  const providers = [
    { id: 'google', icon: SiGoogle, label: 'Google', handle: 'alex.chen@gmail.com', note: 'Google OAuth verified' },
    { id: 'github', icon: SiGithub, label: 'GitHub', handle: '@alexchen-dev', note: 'GitHub SSO connected' },
    { id: 'email', icon: SiGmail, label: 'Email code', handle: 'Sent to alex@gmail.com', note: '6-digit code verified' },
  ];
  const current = providers.find((p) => p.id === provider) || providers[2];

  const handleSelect = (id) => {
    setProvider(id);
    if (id === 'email') setOtpSeed((s) => s + 1);
  };

  return (
    <div ref={ref} className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {providers.map((p) => {
          const Icon = p.icon;
          const active = provider === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelect(p.id)}
              aria-pressed={active}
              className={`rounded-xl py-3 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-white ring-[1.5px] ring-[#0B2E9E] shadow-[0_6px_16px_-8px_rgba(11,46,158,.35)] -translate-y-0.5'
                  : 'bg-white/80 ring-1 ring-black/5 hover:bg-white hover:ring-black/15'
              }`}
            >
              <Icon className="w-4.5 h-4.5 text-[#16130F]" />
              <span className={`text-[12px] font-medium ${active ? 'text-[#16130F]' : 'text-[#16130F]/65'}`}>
                {p.label}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {provider === 'email' ? (
          <motion.div key={`email-${otpSeed}`} {...fade} className="space-y-2">
            <div className="flex items-center justify-center gap-1.5">
              {CODE_DIGITS.map((d, i) => (
                <span
                  key={i}
                  className={`w-8 h-10 sm:w-9 sm:h-11 rounded-lg grid place-items-center font-mono text-[16px] text-[#16130F] transition-all duration-200 ${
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
                className="ml-1 grid place-items-center w-6.5 h-6.5 rounded-full bg-[#22A06B] text-white"
              >
                <PiCheckBold className="w-3.5 h-3.5" />
              </motion.span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#16130F]/50 px-1">
              <span>{verified ? 'One-time code verified' : 'Entering code from Gmail…'}</span>
              <button
                type="button"
                onClick={() => setOtpSeed(0)}
                className="inline-flex items-center gap-1 text-[#0B2E9E] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Replay
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={provider}
            {...fade}
            className="h-[68px] rounded-xl bg-[#F7F6F2] ring-1 ring-black/[0.06] px-3.5 flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-white ring-1 ring-black/10 grid place-items-center text-[#16130F]">
                <current.icon className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[12.5px] font-semibold text-[#16130F]">{current.handle}</div>
                <div className="text-[11px] text-[#17784F] font-medium">{current.note}</div>
              </div>
            </div>
            <span className="grid place-items-center w-6.5 h-6.5 rounded-full bg-[#22A06B] text-white">
              <PiCheckBold className="w-3.5 h-3.5" />
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* --------------------------- Small animated --------------------------- */

const ROUTES = [
  { prompt: 'Build a Kanban board', target: 'react', kind: 'SPA · Vite + Tailwind', files: ['Board.tsx', 'Column.tsx'] },
  { prompt: 'Make a REST API for todos', target: 'node', kind: 'API · Express + Zod', files: ['server.ts', 'todos.ts'] },
  { prompt: 'Design a portfolio site', target: 'react', kind: 'Web · React + Motion', files: ['Hero.tsx', 'Projects.tsx'] },
  { prompt: 'Create a webhook logger', target: 'node', kind: 'Service · Node HTTP', files: ['index.js', 'store.js'] },
];

function RouterMock() {
  const ref = useRef(null);
  const autoStep = useTicker(ref, ROUTES.length, 2100);
  const [manualIdx, setManualIdx] = useState(null);

  const idx = manualIdx !== null ? manualIdx : autoStep;
  const r = ROUTES[idx];

  const selectTarget = (targetId) => {
    const match = ROUTES.findIndex((item) => item.target === targetId && item.prompt !== r.prompt);
    const fallback = ROUTES.findIndex((item) => item.target === targetId);
    setManualIdx(match >= 0 ? match : fallback);
  };

  return (
    <div ref={ref} className="space-y-2.5">
      <button
        type="button"
        onClick={() => setManualIdx((idx + 1) % ROUTES.length)}
        title="Click to test another prompt"
        className="w-full h-9 rounded-lg bg-white ring-1 ring-black/[0.06] hover:ring-[#0B2E9E]/30 px-3 flex items-center justify-between text-[12.5px] text-[#16130F]/80 overflow-hidden transition-colors cursor-pointer"
      >
        <AnimatePresence mode="wait">
          <motion.span key={r.prompt} {...fade} className="truncate">
            “{r.prompt}”
          </motion.span>
        </AnimatePresence>
        <span className="ml-2 shrink-0 text-[10px] font-mono text-[#0B2E9E] bg-[#0B2E9E]/8 px-1.5 py-0.5 rounded">
          auto
        </span>
      </button>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFEDE7]">
        {[
          { id: 'react', label: 'React', icon: SiReact },
          { id: 'node', label: 'Node', icon: SiNodedotjs },
        ].map((o) => {
          const Icon = o.icon;
          const active = r.target === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => selectTarget(o.id)}
              className="relative h-9 grid place-items-center cursor-pointer"
            >
              {active && (
                <motion.span
                  layoutId="route-pill"
                  className="absolute inset-0 rounded-[9px] bg-white shadow-[0_1px_2px_rgba(22,19,15,.15)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className={`relative flex items-center gap-1.5 text-[13px] font-medium ${active ? 'text-[#16130F]' : 'text-[#16130F]/45'}`}>
                <Icon className="w-3.5 h-3.5" /> {o.label}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${r.target}-${r.kind}`}
          {...fade}
          className="flex items-center justify-between text-[11px] px-1 text-[#16130F]/55"
        >
          <span>{r.kind}</span>
          <div className="flex gap-1 font-mono">
            {r.files.map((f) => (
              <span key={f} className="bg-[#EFEDE7] px-1.5 py-0.5 rounded text-[#16130F]/75">
                {f}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function PersistMock() {
  const ref = useRef(null);
  const step = useTicker(ref, 1000, 1000);
  const [manualTab, setManualTab] = useState(null);

  const tab = manualTab !== null ? manualTab : Math.floor(step / 3) % 2 === 0 ? 'code' : 'preview';
  const secs = 42 + step;
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  return (
    <div ref={ref} className="space-y-2.5">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFEDE7]">
        {['code', 'preview'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setManualTab(t)}
            className="relative h-8.5 grid place-items-center cursor-pointer"
          >
            {tab === t && (
              <motion.span
                layoutId="persist-tab"
                className="absolute inset-0 rounded-[9px] bg-white shadow-[0_1px_2px_rgba(22,19,15,.15)]"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className={`relative text-[12.5px] font-medium capitalize ${tab === t ? 'text-[#16130F]' : 'text-[#16130F]/45'}`}>
              {t}
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'code' ? (
          <motion.div
            key="tab-code"
            {...fade}
            className="rounded-lg bg-[#16130F] px-3 py-2 font-mono text-[11px] leading-[1.45] text-white/80"
          >
            <div className="flex items-center justify-between text-[10px] text-white/40 mb-0.5">
              <span>src/App.tsx</span>
              <span className="text-[#8AD8B5]">saved</span>
            </div>
            <div>
              <span className="text-[#8FB0FF]">return</span> &lt;Dashboard /&gt;;
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="tab-preview"
            {...fade}
            className="rounded-lg bg-[#F7F6F2] ring-1 ring-black/[0.06] px-3 py-2 flex items-center justify-between text-[11.5px]"
          >
            <span className="font-medium text-[#16130F]">App mounted in browser</span>
            <span className="text-[10px] font-mono text-[#0B2E9E] bg-[#0B2E9E]/10 px-1.5 py-0.5 rounded">
              0 restarts
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-8.5 rounded-lg bg-white ring-1 ring-black/[0.06] px-3 flex items-center justify-between text-[12px]">
        <span className="flex items-center gap-1.5 text-[#17784F] font-medium">
          <PiCircleFill className="w-2 h-2 animate-pulse" /> dev server running
        </span>
        <span className="font-mono text-[#16130F]/65 tabular-nums">{mm}:{ss}</span>
      </div>
    </div>
  );
}

const PARTS = [
  { label: 'Part 1', scope: 'Schema & API', files: '6 files' },
  { label: 'Part 2', scope: 'UI & Pages', files: '9 files' },
  { label: 'Part 3', scope: 'Tests & Polish', files: '4 files' },
];

function ContinueMock() {
  const ref = useRef(null);
  const autoStep = useTicker(ref, 8, 600);
  const [selectedPart, setSelectedPart] = useState(null);

  const step = selectedPart !== null ? (selectedPart + 1) * 2 : autoStep;
  const parts = PARTS.map((p, idx) => ({
    ...p,
    fill: Math.min(Math.max((step - idx * 2) / 2, 0), 1),
  }));

  return (
    <div ref={ref} className="space-y-2.5">
      <div className="flex items-center justify-between text-[11px] text-[#16130F]/55">
        <span>Seamless stream handoff</span>
        {selectedPart !== null ? (
          <button
            type="button"
            onClick={() => setSelectedPart(null)}
            className="inline-flex items-center gap-1 text-[#0B2E9E] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" /> Auto
          </button>
        ) : (
          <span className="font-mono text-[10px] text-[#0B2E9E] bg-[#0B2E9E]/8 px-1.5 py-0.5 rounded">
            auto-resuming
          </span>
        )}
      </div>

      <div className="space-y-2">
        {parts.map((p, idx) => {
          const done = p.fill === 1;
          const active = p.fill > 0 && p.fill < 1;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => setSelectedPart(idx)}
              className="w-full text-left group/part cursor-pointer"
            >
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="flex items-center gap-1.5">
                  <span className="font-mono font-medium text-[#16130F]">{p.label}</span>
                  <span className="text-[#16130F]/50">{p.scope}</span>
                </span>
                <span className="font-mono text-[10px] text-[#16130F]/45">
                  {active ? 'resuming…' : done ? p.files : 'queued'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="relative flex-1 h-2 rounded-full bg-[#EFEDE7] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-[#0B2E9E]"
                    animate={{ width: `${p.fill * 100}%` }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  />
                </div>
                <motion.span animate={{ opacity: done ? 1 : 0.18, scale: done ? 1 : 0.9 }} className="text-[#22A06B]">
                  <PiCheckBold className="w-3.5 h-3.5" />
                </motion.span>
              </div>
            </button>
          );
        })}
      </div>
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
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
      className={`group flex flex-col overflow-hidden rounded-[22px] transition-all duration-300 ${
        dark
          ? 'bg-[#0E0F13] ring-1 ring-white/10 hover:ring-white/20 shadow-[0_30px_60px_-30px_rgba(7,17,56,.6)]'
          : 'bg-white ring-1 ring-black/[0.06] hover:ring-black/[0.14] hover:-translate-y-0.5 shadow-[0_1px_2px_rgba(22,19,15,.04),0_16px_40px_-24px_rgba(22,19,15,.18)] hover:shadow-[0_4px_12px_rgba(22,19,15,.06),0_24px_48px_-22px_rgba(22,19,15,.22)]'
      } ${className}`}
    >
      <div
        className={`relative flex-1 flex flex-col justify-end overflow-hidden px-5 sm:px-7 pt-8 sm:pt-10 min-h-[210px] ${visualClass}`}
        style={{ background: MESH[mesh] }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: dark
              ? 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.08), transparent 70%)'
              : 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(11,46,158,0.09), transparent 70%)',
          }}
        />
        <div className="relative transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1">{children}</div>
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
