import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FlaskConical,
  Hammer,
  Maximize2,
  MessageSquare,
  Monitor,
  PencilLine,
  Rocket,
  RotateCcw,
  RotateCw,
  Smartphone,
  Tablet,
  TerminalSquare,
  Trash2,
  X,
} from 'lucide-react';
import { PiCaretDownBold, PiCheckBold, PiFileCodeDuotone, PiFileCssDuotone, PiFileHtmlDuotone, PiFileTsxDuotone, PiFolderOpenDuotone } from 'react-icons/pi';
import { SiGithub } from 'react-icons/si';
import DevPilotLogo from './DevPilotLogo';
import PromptComposer from './PromptComposer';

/* ------------------------------------------------------------------ */
/*  Timeline (plays once, then holds so people can click around)      */
/*  0 prompt · 1 thinking · 2 plan · 3-4 App.tsx · 5-6 HabitCard.tsx   */
/*  7 WeekChart.tsx · 8 npm install · 9 npm run dev · 10 ready         */
/* ------------------------------------------------------------------ */
const TICK = 750;
const HOLD = 11;

function useTimeline(ref) {
  const inView = useInView(ref, { margin: '-120px' });
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return undefined;
    const id = setInterval(() => setT((v) => (v >= HOLD ? v : v + 1)), TICK);
    return () => clearInterval(id);
  }, [inView, reduce, run]);
  const replay = () => {
    setT(0);
    setRun((r) => r + 1);
  };
  return [reduce ? HOLD : t, replay];
}

const FILES = {
  'App.tsx': {
    path: 'src/App.tsx',
    start: 3,
    done: 5,
    add: 42,
    code: [
      [['import ', '#C792EA'], ['{ HabitCard }', '#ffffffd9'], [' from ', '#C792EA'], ["'./components/HabitCard'", '#C3E88D']],
      [['import ', '#C792EA'], ['{ useHabits }', '#ffffffd9'], [' from ', '#C792EA'], ["'./hooks/useHabits'", '#C3E88D']],
      [['', '#fff']],
      [['export default function ', '#C792EA'], ['App', '#82AAFF'], ['() {', '#ffffffb3']],
      [['  const ', '#C792EA'], ['{ habits, toggle }', '#ffffffd9'], [' = ', '#ffffff80'], ['useHabits', '#82AAFF'], ['();', '#ffffffb3']],
      [['  return (', '#ffffffb3']],
      [['    <main ', '#F07178'], ['className', '#FFCB6B'], ['="mx-auto max-w-md p-6">', '#C3E88D']],
      [['      {habits.', '#ffffffd9'], ['map', '#82AAFF'], ['((h) => <HabitCard ', '#ffffffb3'], ['key', '#FFCB6B'], ['={h.id} ', '#ffffffb3'], ['habit', '#FFCB6B'], ['={h} />)}', '#ffffffb3']],
      [['    </main>', '#F07178']],
      [['  );', '#ffffffb3']],
      [['}', '#ffffffb3']],
    ],
  },
  'HabitCard.tsx': {
    path: 'src/components/HabitCard.tsx',
    start: 5,
    done: 7,
    add: 58,
    code: [
      [['export function ', '#C792EA'], ['HabitCard', '#82AAFF'], ['({ habit }) {', '#ffffffb3']],
      [['  const ', '#C792EA'], ['streak', '#ffffffd9'], [' = ', '#ffffff80'], ['useStreak', '#82AAFF'], ['(habit.log);', '#ffffffb3']],
      [['  return (', '#ffffffb3']],
      [['    <article ', '#F07178'], ['className', '#FFCB6B'], ['="rounded-2xl bg-white p-5">', '#C3E88D']],
      [['      <header ', '#F07178'], ['className', '#FFCB6B'], ['="flex justify-between">', '#C3E88D']],
      [['        <h3>', '#F07178'], ['{habit.name}', '#ffffffd9'], ['</h3>', '#F07178']],
      [['        <Streak ', '#F07178'], ['days', '#FFCB6B'], ['={streak} />', '#ffffffb3']],
      [['      </header>', '#F07178']],
      [['      <WeekChart ', '#F07178'], ['log', '#FFCB6B'], ['={habit.log} />', '#ffffffb3']],
      [['    </article>', '#F07178']],
      [['  );', '#ffffffb3']],
      [['}', '#ffffffb3']],
    ],
  },
  'WeekChart.tsx': {
    path: 'src/components/WeekChart.tsx',
    start: 7,
    done: 8,
    add: 36,
    code: [
      [['export function ', '#C792EA'], ['WeekChart', '#82AAFF'], ['({ log }) {', '#ffffffb3']],
      [['  return (', '#ffffffb3']],
      [['    <div ', '#F07178'], ['className', '#FFCB6B'], ['="flex items-end gap-2 h-24">', '#C3E88D']],
      [['      {log.', '#ffffffd9'], ['map', '#82AAFF'], ['((v, i) => (', '#ffffffb3']],
      [['        <span ', '#F07178'], ['style', '#FFCB6B'], ['={{ height: v + ', '#ffffffb3'], ["'%'", '#C3E88D'], [' }} />', '#ffffffb3']],
      [['      ))}', '#ffffffb3']],
      [['    </div>', '#F07178']],
      [['  );', '#ffffffb3']],
      [['}', '#ffffffb3']],
    ],
  },
  'index.css': {
    path: 'src/index.css',
    start: 3,
    done: 3,
    add: 3,
    code: [
      [['@import ', '#C792EA'], ['"tailwindcss"', '#C3E88D'], [';', '#ffffffb3']],
      [['', '#fff']],
      [['body ', '#FFCB6B'], ['{ ', '#ffffffb3'], ['background', '#82AAFF'], [': ', '#ffffffb3'], ['#F7F6F2', '#F78C6C'], ['; }', '#ffffffb3']],
    ],
  },
};
const FILE_ORDER = ['App.tsx', 'HabitCard.tsx', 'WeekChart.tsx'];

const TODOS = [
  { label: 'Scaffold Vite + React + Tailwind', done: 5 },
  { label: 'Build HabitCard with streak logic', done: 7 },
  { label: 'Add the weekly chart', done: 8 },
  { label: 'Install and start the dev server', done: 10 },
];

const FOLLOW_UPS = ['Add daily reminders', 'Switch to a dark theme', 'Sync habits to a database'];

/* ------------------------------ transcript ------------------------------ */
/* Mirrors components/builder/Transcript.jsx so the demo looks like the product. */

const STEPS = [
  { id: 'plan', label: 'Plan', icon: ClipboardList, start: 1, done: 3 },
  { id: 'build', label: 'Build', icon: Hammer, start: 3, done: 8 },
  { id: 'test', label: 'Test', icon: FlaskConical, start: 8, done: 10 },
];

function Steps({ t }) {
  return (
    <ol className="flex flex-wrap items-center gap-1" aria-label="Agent steps">
      {STEPS.map((step, i) => {
        const state = t >= step.done ? 'done' : t >= step.start ? 'start' : 'pending';
        const Icon = step.icon;
        const tone =
          state === 'done'
            ? 'bg-[#E7F6EE] text-[#17784F] ring-[#22A06B]/20'
            : state === 'start'
              ? 'bg-white text-[#16130F] ring-[#16130F]/15 shadow-[0_1px_2px_rgba(22,19,15,.08)]'
              : 'bg-transparent text-[#16130F]/35 ring-[#16130F]/10';
        return (
          <li key={step.id} className="flex items-center gap-1">
            {i > 0 && <span className="w-2.5 h-px bg-[#16130F]/15" aria-hidden />}
            <span className={`inline-flex items-center gap-1 h-6 pl-1.5 pr-2 rounded-full ring-1 text-[11.5px] font-medium ${tone}`}>
              {state === 'start' ? (
                <span className="w-3 h-3 rounded-full border-[1.5px] border-current/20 border-t-current animate-spin" />
              ) : state === 'done' ? (
                <Check className="w-3 h-3" strokeWidth={3} />
              ) : (
                <Icon className="w-3 h-3" strokeWidth={2.2} />
              )}
              {step.label}
              {state === 'done' && step.id === 'test' && <span className="opacity-70">· All checks passed</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function ToolCall({ name, arg, state, result }) {
  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="font-mono text-[12px] leading-[1.6]">
      <div className="flex items-start gap-2">
        <span className={`mt-[6px] w-[7px] h-[7px] rounded-full shrink-0 ${state === 'done' ? 'bg-[#22A06B]' : 'bg-[#E8A200] animate-pulse'}`} />
        <span className="text-[#16130F] min-w-0 truncate">
          <span className="font-semibold">{name}</span>
          <span className="text-[#16130F]/55">({arg})</span>
        </span>
      </div>
      {result && (
        <div className="flex gap-2 pl-[3px] text-[#16130F]/50">
          <span className="select-none">⎿</span>
          <span className="truncate">{result}</span>
        </div>
      )}
    </motion.div>
  );
}

function Transcript({ t, onSubmit, onOpenFile, activeFile }) {
  const ready = t >= 10;
  const calls = [];
  FILE_ORDER.forEach((f) => {
    const meta = FILES[f];
    if (t >= meta.start) {
      calls.push({
        key: f,
        file: f,
        name: 'Write',
        arg: meta.path,
        state: t >= meta.done ? 'done' : 'run',
        result: t >= meta.done ? <span><span className="text-[#22A06B]">+{meta.add}</span> lines</span> : 'writing…',
      });
    }
  });
  if (t >= 8) calls.push({ key: 'i', name: 'Bash', arg: 'npm install', state: t >= 9 ? 'done' : 'run', result: t >= 9 ? 'added 214 packages in 6s' : 'installing…' });
  if (t >= 9) calls.push({ key: 'd', name: 'Bash', arg: 'npm run dev', state: ready ? 'done' : 'run', result: ready ? 'ready on localhost:5173' : 'starting…' });

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pt-4 pb-2 flex flex-col gap-3 [scrollbar-width:none]">
        <div className="mt-auto flex justify-end">
          <div className="max-w-[88%] rounded-2xl rounded-br-md bg-[#16130F] px-3.5 py-2.5 text-[13px] leading-[1.5] text-white">
            Build a habit tracker with streaks and a weekly chart
          </div>
        </div>

        {t >= 1 && (
          <div className="flex items-center gap-2 text-[12.5px]">
            <DevPilotLogo className="w-4 h-4 rounded-[4px]" alt="" />
            {t < 3 ? <span className="shimmer-text font-medium">Planning the build…</span> : <span className="text-[#16130F]/45">Thought for 2s</span>}
          </div>
        )}
        {t >= 1 && <Steps t={t} />}

        {t >= 2 && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-white ring-1 ring-black/[0.08] shadow-[0_1px_2px_rgba(22,19,15,.05)] overflow-hidden">
            <div className="flex items-center gap-2 px-3.5 h-9 border-b border-black/[0.06]">
              <ClipboardList className="w-4 h-4 text-[#2B5BFF]" />
              <span className="text-[12.5px] font-semibold text-[#16130F]">Plan</span>
              <ChevronRight className="ml-auto w-3.5 h-3.5 text-[#16130F]/40 rotate-90" />
            </div>
            <ul className="px-3.5 py-2.5 space-y-1">
              {TODOS.map((todo) => {
                const done = t >= todo.done;
                return (
                  <li key={todo.label} className="flex items-center gap-2 text-[12.5px]">
                    <span className={`grid place-items-center w-3.5 h-3.5 rounded-[4px] shrink-0 transition-colors ${done ? 'bg-[#16130F] text-white' : 'ring-1 ring-black/25'}`}>
                      {done && <Check className="w-2.5 h-2.5" strokeWidth={3.5} />}
                    </span>
                    <span className={done ? 'text-[#16130F]/40 line-through' : 'text-[#16130F]/80'}>{todo.label}</span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}

        <div className="space-y-1.5">
          {calls.map((c) =>
            c.file ? (
              <button
                key={c.key}
                type="button"
                onClick={() => onOpenFile(c.file)}
                className={`block w-full text-left rounded-lg -mx-1.5 px-1.5 py-0.5 transition-colors cursor-pointer hover:bg-[#16130F]/[0.05] ${activeFile === c.file ? 'bg-[#16130F]/[0.05]' : ''}`}
                title={`Open ${c.arg}`}
              >
                <ToolCall {...c} />
              </button>
            ) : (
              <div key={c.key} className="-mx-1.5 px-1.5 py-0.5">
                <ToolCall {...c} />
              </div>
            ),
          )}
        </div>

        <AnimatePresence>
          {ready && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-2">
              <p className="text-[13px] leading-[1.55] text-[#16130F]/85">Your habit tracker is running, with streaks, a weekly chart and today's checklist.</p>
              <p className="flex items-center gap-1.5 text-[12.5px] text-[#17784F]">
                <FlaskConical className="w-3.5 h-3.5" /> Checks passed: imports, packages, icons and entry files look right.
              </p>
              <p className="flex items-center gap-1.5 text-[12px] text-[#16130F]/45">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#22A06B]" /> Done in 9s · 3 files
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-3 pt-1">
        <PromptComposer variant="compact" placeholder="Ask for a change, attach a screenshot…" onSubmit={(d) => onSubmit?.(d)} />
      </div>
    </div>
  );
}

/* --------------------------------- code --------------------------------- */
/* Mirrors the editor's Explorer, CodePane and Terminal. */

function useStreamedLines(file, t) {
  const [lines, setLines] = useState(0);
  const meta = FILES[file];
  const writing = t >= meta.start && t < meta.done;
  const finished = t >= meta.done;
  useEffect(() => {
    if (!writing) return undefined;
    setLines(0);
    const id = setInterval(() => setLines((n) => Math.min(n + 1, meta.code.length)), 110);
    return () => clearInterval(id);
  }, [writing, meta]);
  if (finished) return meta.code.length;
  if (!writing) return 0;
  return lines;
}

const fileIcon = (name) => (name.endsWith('.css') ? PiFileCssDuotone : PiFileTsxDuotone);

function CodeView({ t, selected, onSelect }) {
  const auto = [...FILE_ORDER].reverse().find((f) => t >= FILES[f].start) ?? 'App.tsx';
  const active = selected && t >= FILES[selected].start ? selected : auto;
  const shown = useStreamedLines(active, t);
  const meta = FILES[active];
  const writing = t >= meta.start && t < meta.done;
  const opened = FILE_ORDER.filter((f) => t >= FILES[f].start);
  if (active === 'index.css' && !opened.includes('index.css')) opened.push('index.css');

  const tree = [
    { d: 0, icon: PiFolderOpenDuotone, name: 'src', folder: true, show: true },
    { d: 1, icon: PiFolderOpenDuotone, name: 'components', folder: true, show: t >= 5 },
    { d: 2, icon: PiFileTsxDuotone, name: 'HabitCard.tsx', show: t >= 5 },
    { d: 2, icon: PiFileTsxDuotone, name: 'WeekChart.tsx', show: t >= 7 },
    { d: 1, icon: PiFileTsxDuotone, name: 'App.tsx', show: t >= 3 },
    { d: 1, icon: PiFileCssDuotone, name: 'index.css', show: t >= 3 },
    { d: 0, icon: PiFileHtmlDuotone, name: 'index.html', show: t >= 3, inert: true },
    { d: 0, icon: PiFileCodeDuotone, name: 'package.json', show: t >= 3, inert: true },
  ];
  const fileCount = tree.filter((f) => f.show && !f.folder).length;

  const term = [
    t >= 8 && { k: 'cmd', s: 'npm install' },
    t >= 9 && { k: 'out', s: 'added 214 packages in 6s' },
    t >= 9 && { k: 'cmd', s: 'npm run dev' },
    t >= 10 && { k: 'ok', s: 'VITE v5.4.21  ready in 412 ms  ➜  Local: localhost:5173' },
  ].filter(Boolean);

  return (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#16171B]">
      <div className="flex-1 min-h-0 flex">
        <div className="hidden md:block w-[200px] shrink-0 border-r border-white/[0.06] bg-[#16171B] font-mono text-[12px]">
          <div className="h-10 px-3.5 flex items-center justify-between text-[10.5px] uppercase tracking-[0.16em] text-white/35 border-b border-white/[0.06]">
            Explorer <span className="normal-case tracking-normal text-white/30">{fileCount} files</span>
          </div>
          <div className="py-2">
            {tree
              .filter((f) => f.show)
              .map((f) => {
                const Icon = f.icon;
                const isActive = f.name === active;
                const row = (
                  <>
                    {f.folder && <PiCaretDownBold className="w-2.5 h-2.5 text-white/35 -ml-0.5" />}
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${f.folder ? 'text-[#E3B341]' : f.name.endsWith('.css') ? 'text-[#7AA2F7]' : f.name.endsWith('.json') ? 'text-[#C3E88D]' : f.name.endsWith('.html') ? 'text-[#F78C6C]' : 'text-[#82AAFF]'}`} />
                    <span className="truncate">{f.name}</span>
                  </>
                );
                return (
                  <motion.div key={f.name} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}>
                    {f.folder || f.inert ? (
                      <div style={{ paddingLeft: 12 + f.d * 14 }} className="flex items-center gap-1.5 h-7 pr-2 text-white/60">{row}</div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelect(f.name)}
                        style={{ paddingLeft: 12 + f.d * 14 }}
                        className={`w-full flex items-center gap-1.5 h-7 pr-2 text-left transition-colors cursor-pointer ${isActive ? 'bg-white/[0.07] text-white' : 'text-white/60 hover:bg-white/[0.04] hover:text-white/85'}`}
                      >
                        {row}
                      </button>
                    )}
                  </motion.div>
                );
              })}
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col bg-[#1A1B1F]">
          <div className="h-10 shrink-0 flex items-stretch bg-[#141518] border-b border-white/[0.06]">
            <div className="flex-1 min-w-0 flex items-stretch overflow-x-auto [scrollbar-width:none]">
              {(opened.length ? opened : ['App.tsx']).map((f) => {
                const Icon = fileIcon(f);
                const on = f === active;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onSelect(f)}
                    className={`flex items-center gap-1.5 pl-3 pr-3 text-[12px] shrink-0 border-r border-white/[0.04] cursor-pointer ${on ? 'bg-[#1A1B1F] text-white/90 shadow-[inset_0_2px_0_#F5333F]' : 'text-white/40 hover:text-white/70'
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-[#82AAFF]" /> {f}
                    {on && writing && <span className="w-1.5 h-1.5 rounded-full bg-[#E8A200] animate-pulse" />}
                  </button>
                );
              })}
            </div>
            <div className="hidden sm:flex items-center pr-1.5">
              <span className="grid place-items-center w-8 h-8 rounded-full text-white/45"><Maximize2 className="w-4 h-4" strokeWidth={2.2} /></span>
            </div>
          </div>
          <div className="h-7 shrink-0 px-4 flex items-center justify-between font-mono text-[11px] text-white/35 border-b border-white/[0.04]">
            <span className="truncate">{meta.path.split('/').join('  ›  ')}</span>
            <span className="flex items-center gap-2 shrink-0">
              {writing ? (
                <span className="text-[#E8A200]">writing…</span>
              ) : (
                t >= 3 && (
                  <span className="hidden sm:flex items-center gap-1 text-[#7FD8A8]/80">
                    <PencilLine className="w-3 h-3" /> editable · saves live
                  </span>
                )
              )}
              <span>{active.endsWith('.css') ? 'css' : 'typescript'}</span>
            </span>
          </div>
          <pre className="flex-1 min-h-0 py-3.5 font-mono text-[12.5px] leading-[1.75] overflow-auto [scrollbar-width:thin]">
            {t < 3 ? (
              <span className="px-4 text-white/25">Waiting for the plan…</span>
            ) : (
              meta.code.slice(0, shown).map((line, i) => (
                <div key={`${active}-${i}`} className={`flex pr-4 ${writing && i === shown - 1 ? 'bg-white/[0.04]' : ''}`}>
                  <span className="w-12 pr-4 shrink-0 text-right text-white/25 select-none">{i + 1}</span>
                  <span className="whitespace-pre">
                    {line.map(([str, c], j) => <span key={j} style={{ color: c }}>{str}</span>)}
                    {writing && i === shown - 1 && <span className="type-caret inline-block w-[2px] h-[14px] -mb-[2px] ml-0.5 bg-white/80" />}
                  </span>
                </div>
              ))
            )}
          </pre>
        </div>
      </div>

      <div className="hidden sm:block h-[128px] shrink-0 border-t border-white/[0.06] bg-[#16171B] font-mono">
        <div className="h-9 px-4 flex items-center justify-between text-[10.5px] uppercase tracking-[0.16em] text-white/35">
          <span className="flex items-center gap-2"><TerminalSquare className="w-3.5 h-3.5" /> Terminal</span>
          <span className="flex items-center gap-3 normal-case text-white/30">
            <Trash2 className="w-3.5 h-3.5" />
            <X className="w-3.5 h-3.5" />
          </span>
        </div>
        <div className="px-4 text-[11.5px] leading-[1.7] space-y-0.5 overflow-hidden">
          {term.length === 0 && <div className="text-white/30">Commands run here once the files are written.</div>}
          {term.slice(-4).map((l) => (
            <motion.div key={l.s} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="truncate">
              {l.k === 'cmd' ? (
                <span className="text-white/85"><span className="text-[#F5333F]">❯ </span>{l.s}</span>
              ) : (
                <span className={l.k === 'ok' ? 'text-[#7FD8A6]' : 'text-white/55'}>{l.s}</span>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- preview -------------------------------- */

const WEEK = [60, 85, 40, 100, 70, 90, 30];

function AppPreview() {
  const [day, setDay] = useState(3);
  const [todos, setTodos] = useState([
    { label: 'Morning run', done: true },
    { label: 'Read 20 pages', done: true },
    { label: 'Drink 2L water', done: false },
  ]);
  const doneCount = todos.filter((x) => x.done).length;
  const streak = 11 + (doneCount === todos.length ? 1 : 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="h-full bg-[#FBFAF7] p-5 sm:p-7 overflow-y-auto [scrollbar-width:none]"
    >
      <div className="max-w-[560px] mx-auto">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] text-[#16130F]/50">Today</div>
            <div className="font-display text-[22px] leading-tight text-[#16130F]">My habits</div>
          </div>
          <motion.span
            key={streak}
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="rounded-full bg-[#FFF1E6] px-2.5 py-1 text-[12px] font-semibold text-[#E8590C] tabular-nums whitespace-nowrap"
          >
            {streak}-day streak
          </motion.span>
        </div>

        <div className="mt-4 flex items-end gap-2 h-24">
          {WEEK.map((h, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setDay(i)}
              aria-label={`Show ${'Mon Tue Wed Thu Fri Sat Sun'.split(' ')[i]}`}
              className="group flex-1 h-full flex flex-col justify-end items-center gap-1.5"
            >
              <motion.span
                initial={{ height: 0 }}
                animate={{ height: Math.round(h * 0.68) }}
                transition={{ delay: 0.15 + i * 0.05, type: 'spring', stiffness: 180, damping: 20 }}
                className={`w-full rounded-md transition-colors ${i === day ? 'bg-[#E8590C]' : 'bg-[#E8590C]/20 group-hover:bg-[#E8590C]/40'}`}
              />
              <span className={`text-[9.5px] ${i === day ? 'text-[#16130F] font-semibold' : 'text-[#16130F]/40'}`}>{'MTWTFSS'[i]}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            ['Completed', `${Math.round(WEEK[day] / 10) * 10}%`],
            ['Today', `${doneCount}/${todos.length}`],
            ['Best', '21'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-[#F7F6F2] px-2.5 py-2">
              <div className="text-[10px] text-[#16130F]/45 truncate">{k}</div>
              <div className="text-[15px] font-semibold text-[#16130F] tabular-nums">{v}</div>
            </div>
          ))}
        </div>

        <ul className="mt-3 space-y-1.5">
          {todos.map((todo, idx) => (
            <li key={todo.label}>
              <button
                type="button"
                onClick={() => setTodos((list) => list.map((x, j) => (j === idx ? { ...x, done: !x.done } : x)))}
                className="w-full flex items-center gap-2.5 rounded-lg ring-1 ring-black/[0.06] px-3 py-2 text-left text-[12.5px] text-[#16130F]/80 hover:bg-[#FBFAF7] transition-colors"
              >
                <span className={`grid place-items-center w-4 h-4 rounded-[5px] transition-colors ${todo.done ? 'bg-[#E8590C] text-white' : 'ring-1 ring-black/20'}`}>
                  {todo.done && <PiCheckBold className="w-2.5 h-2.5" />}
                </span>
                <span className={todo.done ? 'line-through text-[#16130F]/40' : ''}>{todo.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

const BOOT_STAGES = [
  { label: 'Writing files', done: 8, active: 3 },
  { label: 'Installing packages', done: 9, active: 8 },
  { label: 'Starting the dev server', done: 10, active: 9 },
];

/** Same loading card the editor shows before the preview is live. */
function BootScreen({ t }) {
  return (
    <div className="h-full preview-stage grid place-items-center p-6">
      <div className="w-full max-w-[320px] rounded-[22px] bg-white p-6 ring-1 ring-black/[0.06] shadow-[0_24px_50px_-28px_rgba(7,17,56,.45)]">
        <div className="space-y-3 mb-6">
          <div className="skeleton h-3 w-1/3 rounded-full" />
          <div className="skeleton h-6 w-2/3 rounded-lg" />
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="skeleton h-14 rounded-xl" />
            <div className="skeleton h-14 rounded-xl" />
            <div className="skeleton h-14 rounded-xl" />
          </div>
        </div>
        <ul className="space-y-2.5">
          {BOOT_STAGES.map((st) => {
            const done = t >= st.done;
            const active = !done && t >= st.active;
            return (
              <li key={st.label} className="flex items-center gap-2.5 text-[13px]">
                {done ? (
                  <span className="grid place-items-center w-4 h-4 rounded-full bg-[#22A06B] text-white"><Check className="w-2.5 h-2.5" strokeWidth={3.5} /></span>
                ) : active ? (
                  <span className="w-4 h-4 rounded-full border-2 border-[#16130F]/15 border-t-[#16130F] animate-spin" />
                ) : (
                  <span className="w-4 h-4 rounded-full ring-1 ring-black/15" />
                )}
                <span className={active ? 'text-[#16130F] font-semibold' : 'text-[#16130F]/45'}>{st.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const DEVICES = [
  { id: 'desktop', label: 'Desktop', icon: Monitor, width: null },
  { id: 'tablet', label: 'Tablet', icon: Tablet, width: 560 },
  { id: 'mobile', label: 'Mobile', icon: Smartphone, width: 340 },
];

function PreviewView({ t }) {
  const ready = t >= 10;
  const [device, setDevice] = useState('desktop');
  const [reloads, setReloads] = useState(0);
  const [reloading, setReloading] = useState(false);
  const frameWidth = DEVICES.find((d) => d.id === device).width;
  const reload = () => {
    if (!ready || reloading) return;
    setReloading(true);
    setTimeout(() => {
      setReloads((n) => n + 1);
      setReloading(false);
    }, 600);
  };
  const live = ready && !reloading;

  return (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-white">
      <div className="h-12 shrink-0 px-2.5 flex items-center gap-2 border-b border-black/[0.06]">
        <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-full bg-[#F3F1EC]" role="radiogroup" aria-label="Device size">
          {DEVICES.map((d) => {
            const Icon = d.icon;
            const on = device === d.id;
            return (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={d.label}
                onClick={() => setDevice(d.id)}
                className={`grid place-items-center w-8 h-7 rounded-full transition cursor-pointer ${on ? 'bg-white text-[#16130F] shadow-[0_1px_2px_rgba(22,19,15,.15)]' : 'text-[#16130F]/45 hover:text-[#16130F]'}`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={2.2} />
              </button>
            );
          })}
        </div>
        <div className="flex-1 min-w-0 max-w-[420px] mx-auto h-8 rounded-full bg-[#F7F6F2] ring-1 ring-black/[0.06] pl-3 pr-1 flex items-center gap-1.5 font-mono text-[12px] text-[#16130F]/50">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${live ? 'bg-[#22A06B]' : 'bg-[#16130F]/25'}`} />
          <span className="shrink-0">{live ? 'preview' : 'not running'}</span>
          <span className="flex-1 text-[#16130F]">/</span>
          <button type="button" onClick={reload} aria-label="Reload preview" className="grid place-items-center w-6 h-6 rounded-full text-[#16130F]/55 hover:bg-white hover:text-[#16130F] cursor-pointer">
            <RotateCw className={`w-3.5 h-3.5 ${reloading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <span className={`hidden lg:inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[12.5px] font-semibold text-[#16130F]/70 ring-1 ring-black/[0.08] ${ready ? '' : 'opacity-35'}`}>
          <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.2} /> New tab
        </span>
        <span className="hidden sm:grid place-items-center w-8 h-8 rounded-full text-[#16130F]/55"><Maximize2 className="w-4 h-4" strokeWidth={2.2} /></span>
      </div>

      <div className={`flex-1 min-h-0 overflow-hidden ${live && frameWidth ? 'preview-stage p-4' : ''}`}>
        {!live ? (
          <BootScreen t={reloading ? 9.6 : t} />
        ) : (
          <div className="h-full mx-auto transition-[max-width] duration-300 ease-out" style={{ maxWidth: frameWidth ?? '100%' }}>
            <div className={`h-full overflow-hidden ${frameWidth ? 'rounded-[24px] ring-[6px] ring-[#16130F] shadow-[0_30px_60px_-24px_rgba(7,17,56,.55)]' : ''}`}>
              <AppPreview key={reloads} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------- shell --------------------------------- */
/* Mirrors pages/Builder.jsx: light canvas, chat panel, Preview/Code pill, ship buttons. */

const VIEWS = [
  { id: 'preview', label: 'Preview', icon: Eye },
  { id: 'code', label: 'Code', icon: Code2 },
];

function statusFor(t) {
  if (t >= 10) return { tone: 'text-[#17784F]', dot: 'bg-[#22A06B]', label: 'Running' };
  if (t >= 9) return { tone: 'text-[#9A6B00]', dot: 'bg-[#E8A200] animate-pulse', label: 'Starting server' };
  if (t >= 8) return { tone: 'text-[#9A6B00]', dot: 'bg-[#E8A200] animate-pulse', label: 'Installing packages' };
  const writing = [...FILE_ORDER].reverse().find((f) => t >= FILES[f].start && t < FILES[f].done);
  if (writing) return { tone: 'text-[#9A6B00]', dot: 'bg-[#E8A200] animate-pulse', label: `Writing ${writing}` };
  if (t >= 1) return { tone: 'text-[#9A6B00]', dot: 'bg-[#E8A200] animate-pulse', label: 'Thinking' };
  return { tone: 'text-[#16130F]/55', dot: 'bg-[#16130F]/30', label: 'Ready' };
}

export function Harness({ onPromptSubmit, wide = false }) {
  const ref = useRef(null);
  const [t, replay] = useTimeline(ref);
  const [chosen, setChosen] = useState(null); // null: follow the build, like the editor does
  const [panel, setPanel] = useState(null); // phones: chat | preview | code
  const [selected, setSelected] = useState(null);
  const ready = t >= 10;
  const view = chosen ?? (ready ? 'preview' : 'code');
  const mobilePanel = panel ?? (ready ? 'preview' : 'chat');
  const status = statusFor(t);

  const openFile = (f) => {
    setSelected(f);
    setChosen('code');
    setPanel('code');
  };
  const restart = () => {
    setSelected(null);
    setChosen(null);
    setPanel(null);
    replay();
  };

  return (
    <div
      ref={ref}
      className={`relative mx-auto ${wide ? 'max-w-none' : 'max-w-[1160px]'} rounded-[26px] p-1.5 sm:p-2 bg-white/30 ring-1 ring-white/50 backdrop-blur-md shadow-[0_40px_100px_-30px_rgba(7,17,56,.55)] text-left`}
    >
      <div className="editor-canvas rounded-[20px] overflow-hidden ring-1 ring-black/[0.06] text-[#16130F]">
        {/* Header, as in the editor */}
        <div className="h-14 flex items-center gap-2 px-3 sm:px-4">
          <span className="hidden sm:grid place-items-center w-9 h-9 rounded-full bg-white/70 ring-1 ring-black/[0.06] text-[#16130F]/65">
            <ChevronLeft className="w-4 h-4" strokeWidth={2.4} />
          </span>
          <DevPilotLogo className="w-8 h-8 shrink-0 rounded-[9px] shadow-[0_4px_12px_-4px_rgba(7,17,56,.5)]" alt="" />
          <div className="min-w-0 flex flex-col leading-tight">
            <span className="truncate text-[14px] font-semibold max-w-[160px] sm:max-w-[240px]">Habit Tracker with Streaks</span>
            <span className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium ${status.tone}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
          </div>

          <div role="tablist" aria-label="Workspace view" className="hidden lg:flex mx-auto lg:-translate-x-8 xl:-translate-x-10 items-center gap-0.5 p-1 rounded-full bg-white/70 backdrop-blur-md ring-1 ring-black/[0.06] shadow-[0_6px_20px_-10px_rgba(7,17,56,.35)]">
            {VIEWS.map((v) => {
              const Icon = v.icon;
              const on = view === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setChosen(v.id)}
                  className={`relative flex items-center gap-1.5 h-8 px-4 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${on ? 'text-white' : 'text-[#16130F]/60 hover:text-[#16130F]'}`}
                >
                  {on && <motion.span layoutId="demo-view-pill" className="absolute inset-0 rounded-full bg-[#16130F] shadow-[inset_0_1px_0_rgba(255,255,255,.18)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <Icon className="relative w-4 h-4" strokeWidth={2.2} />
                  <span className="relative">{v.label}</span>
                </button>
              );
            })}
          </div>

          <div className="ml-auto lg:ml-0 flex items-center gap-1.5 sm:gap-2">
            <button type="button" onClick={restart} title="Replay the build" aria-label="Replay the build" className="pill-white h-9 w-9 sm:w-auto sm:px-3.5 text-[13px] font-semibold">
              <RotateCcw className="w-4 h-4" strokeWidth={2.2} />
              <span className="hidden xl:inline">Replay</span>
            </button>
            <span className="hidden md:inline-flex pill-white h-9 px-3.5 text-[13px] font-semibold cursor-default">
              <Download className="w-4 h-4" strokeWidth={2.2} /> <span className="hidden xl:inline">Export ZIP</span>
            </span>
            <span className="hidden md:inline-flex pill-white h-9 px-3.5 text-[13px] font-semibold cursor-default">
              <SiGithub className="w-4 h-4" /> <span className="hidden xl:inline">GitHub</span>
            </span>
            <span className="btn-hot h-9 px-4 gap-2 text-[13px] font-semibold rounded-full cursor-default">
              <Rocket className="w-4 h-4" strokeWidth={2.2} /> Publish
            </span>
          </div>
        </div>

        {/* Phone panel switcher, as in the editor */}
        <div className="lg:hidden px-3 pb-2">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/75 ring-1 ring-black/[0.06]">
            {[{ id: 'chat', label: 'Chat', icon: MessageSquare }, ...VIEWS].map((p) => {
              const Icon = p.icon;
              const on = mobilePanel === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPanel(p.id);
                    if (p.id !== 'chat') setChosen(p.id);
                  }}
                  className={`flex items-center justify-center gap-1.5 h-8 rounded-full text-[12.5px] font-semibold cursor-pointer ${on ? 'bg-[#16130F] text-white' : 'text-[#16130F]/60'}`}
                >
                  <Icon className="w-3.5 h-3.5" /> {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-3 px-2 sm:px-3 pb-2 sm:pb-3 h-[520px] sm:h-[580px]">
          <section
            aria-label="DevPilot conversation"
            data-empty="false"
            className={`${mobilePanel === 'chat' ? 'flex' : 'hidden'} lg:flex w-full lg:w-[330px] xl:w-[350px] shrink-0 flex-col min-h-0 rounded-[18px] overflow-hidden chat-cloud ring-1 ring-black/[0.07] shadow-[0_20px_50px_-30px_rgba(22,19,15,.35)]`}
          >
            <Transcript t={t} onSubmit={onPromptSubmit} onOpenFile={openFile} activeFile={view === 'code' ? selected : null} />
          </section>

          <main
            aria-label="Code and preview"
            className={`${mobilePanel === 'chat' ? 'hidden' : 'flex'} lg:flex flex-1 min-w-0 min-h-0 flex-col rounded-[18px] overflow-hidden ring-1 shadow-[0_24px_60px_-32px_rgba(22,19,15,.45)] ${view === 'code' ? 'bg-[#16171B] ring-black/40' : 'bg-white ring-black/[0.07]'
              }`}
          >
            {view === 'code' ? <CodeView t={t} selected={selected} onSelect={openFile} /> : <PreviewView t={t} />}
          </main>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- section -------------------------------- */

const POINTS = [
  ['Plans first', 'Breaks your prompt into a checklist before writing a line.'],
  ['Writes real files', 'React, Vite and Tailwind you can open, read and edit.'],
  ['Runs it for you', 'Installs packages and boots the dev server in your tab.'],
];

export default function BuildDemo({ onPromptSubmit }) {
  return (
    <section id="how-it-works" className="scroll-mt-20 px-3 sm:px-6 pt-8 sm:pt-12 pb-4 bg-[#F7F6F2]">
      <div className="max-w-[1240px] mx-auto">
        <div className="max-w-[1160px] mx-auto px-2 sm:px-0 grid lg:grid-cols-[1.1fr_1fr] gap-6 lg:gap-16 items-end mb-10 sm:mb-12">
          <h2 className="font-display text-[38px] sm:text-[56px] leading-[1.02] text-[#16130F]">
            Watch one prompt become a running app.
          </h2>
          <div className="lg:pb-2">
            <p className="text-[16.5px] sm:text-[17.5px] leading-[1.55] text-[#16130F]/60">
              This is the real flow, replayed. Switch between code and preview, open any file, tick off a habit in the finished app, or type your own idea below.
            </p>
          </div>
        </div>

        <div className="sky-panel relative rounded-[28px] overflow-hidden px-2.5 py-6 sm:px-10 sm:py-12">
          <Harness onPromptSubmit={onPromptSubmit} />
        </div>

        <div className="max-w-[1160px] mx-auto mt-8 sm:mt-10 grid sm:grid-cols-3 gap-6 sm:gap-10 px-2 sm:px-0">
          {POINTS.map(([title, body], i) => (
            <div key={title} className="flex gap-3.5">
              <span className="font-mono text-[12px] text-[#16130F]/35 pt-[3px]">0{i + 1}</span>
              <p className="text-[15px] leading-[1.55] text-[#16130F]/55">
                <strong className="font-semibold text-[#16130F]">{title}.</strong> {body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
