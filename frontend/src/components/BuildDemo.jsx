import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import {
  PiArrowClockwiseBold,
  PiArrowCounterClockwiseBold,
  PiArrowUpBold,
  PiCaretDownBold,
  PiCheckBold,
  PiCodeBold,
  PiColumnsBold,
  PiFileCssDuotone,
  PiFileTsxDuotone,
  PiFolderOpenDuotone,
  PiFolderSimpleDuotone,
  PiGitBranchBold,
  PiLockSimpleBold,
  PiMonitorPlayBold,
  PiPaperclipBold,
  PiTerminalWindowBold,
} from 'react-icons/pi';
import DevPilotLogo from './DevPilotLogo';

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

function ToolCall({ name, arg, state, result }) {
  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="font-mono text-[11.5px] leading-[1.55]">
      <div className="flex items-start gap-2">
        <span className={`mt-[5px] w-[7px] h-[7px] rounded-full shrink-0 ${state === 'done' ? 'bg-[#22A06B]' : 'bg-[#E8A200] animate-pulse'}`} />
        <span className="text-[#16130F] min-w-0 truncate">
          <span className="font-semibold">{name}</span>
          <span className="text-[#16130F]/55">({arg})</span>
        </span>
      </div>
      {result && (
        <div className="flex gap-2 pl-[3px] text-[#16130F]/50">
          <span className="select-none">⎿</span>
          <span>{result}</span>
        </div>
      )}
    </motion.div>
  );
}

function Composer({ onSubmit }) {
  const [value, setValue] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(value.trim());
      }}
      className="rounded-xl bg-white ring-1 ring-black/10 shadow-[0_1px_2px_rgba(22,19,15,.05)] p-2.5 focus-within:ring-[#16130F]/30 transition-shadow"
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ask for a change…"
        aria-label="Describe a change or a new app"
        className="w-full bg-transparent px-0.5 pb-2 text-[12.5px] text-[#16130F] placeholder:text-[#16130F]/40 outline-none"
      />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[#16130F]/45">
          <PiPaperclipBold className="w-3.5 h-3.5" />
          <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded-md bg-[#F3F1EC]">Gemini 2.5 Flash</span>
        </div>
        <button type="submit" aria-label="Send" className="btn-hot w-7 h-7 rounded-[8px]">
          <PiArrowUpBold className="w-3.5 h-3.5" />
        </button>
      </div>
    </form>
  );
}

function Transcript({ t, onSubmit, onOpenFile }) {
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
  if (t >= 8) calls.push({ key: 'i', name: 'Bash', arg: 'npm install', state: t >= 9 ? 'done' : 'run', result: t >= 9 ? 'added 214 packages in 6.1s' : 'installing…' });
  if (t >= 9) calls.push({ key: 'd', name: 'Bash', arg: 'npm run dev', state: ready ? 'done' : 'run', result: ready ? 'ready on localhost:5173' : 'starting…' });

  return (
    <div className="flex flex-col h-full bg-[#FBFAF7]">
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pt-4 pb-2 flex flex-col gap-3 [scrollbar-width:none]">
        <div className="mt-auto ml-auto w-fit max-w-[92%] rounded-2xl rounded-br-md bg-[#16130F] px-3.5 py-2.5 text-[12.5px] leading-snug text-white">
          Build a habit tracker with streaks and a weekly chart
        </div>

        {t >= 1 && (
          <div className="flex items-center gap-2 text-[12px]">
            <DevPilotLogo className="w-4 h-4" alt="" />
            {t < 3 ? <span className="shimmer-text font-medium">Thinking…</span> : <span className="text-[#16130F]/45">Thought for 2s</span>}
          </div>
        )}

        {t >= 2 && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-white ring-1 ring-black/[0.07] px-3 py-2.5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#16130F]/40 mb-1.5">Plan</div>
            <ul className="space-y-1">
              {TODOS.map((todo) => {
                const done = t >= todo.done;
                return (
                  <li key={todo.label} className="flex items-center gap-2 text-[12px]">
                    <span className={`grid place-items-center w-3.5 h-3.5 rounded-[4px] shrink-0 transition-colors ${done ? 'bg-[#16130F] text-white' : 'ring-1 ring-black/25'}`}>
                      {done && <PiCheckBold className="w-2.5 h-2.5" />}
                    </span>
                    <span className={done ? 'text-[#16130F]/40 line-through' : 'text-[#16130F]/80'}>{todo.label}</span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}

        <div className="space-y-2">
          {calls.map((c) =>
            c.file ? (
              <button
                key={c.key}
                type="button"
                onClick={() => onOpenFile(c.file)}
                className="block w-full text-left rounded-md -mx-1 px-1 hover:bg-black/[0.04] transition-colors"
                title={`Open ${c.arg}`}
              >
                <ToolCall {...c} />
              </button>
            ) : (
              <ToolCall key={c.key} {...c} />
            )
          )}
        </div>

        <AnimatePresence>
          {ready && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p className="text-[12.5px] leading-snug text-[#16130F]/80">Your habit tracker is running. What should we add next?</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {FOLLOW_UPS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onSubmit?.(`Build a habit tracker with streaks and a weekly chart. ${f}.`)}
                    className="h-7 px-2.5 rounded-lg bg-white ring-1 ring-black/10 text-[11.5px] font-medium text-[#16130F]/75 hover:ring-[#16130F]/30 hover:text-[#16130F] transition"
                  >
                    {f}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-3 pt-1">
        <Composer onSubmit={onSubmit} />
      </div>
    </div>
  );
}

/* -------------------------------- editor -------------------------------- */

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

function Editor({ t, selected, onSelect, wide }) {
  const auto = [...FILE_ORDER].reverse().find((f) => t >= FILES[f].start) ?? 'App.tsx';
  const active = selected && t >= FILES[selected].start ? selected : auto;
  const shown = useStreamedLines(active, t);
  const meta = FILES[active];
  const writing = t >= meta.start && t < meta.done;
  const opened = [...FILE_ORDER.filter((f) => t >= FILES[f].start)];
  if (active === 'index.css') opened.push('index.css');

  const tree = [
    { d: 0, icon: PiFolderOpenDuotone, name: 'src', folder: true, show: true },
    { d: 1, icon: PiFolderSimpleDuotone, name: 'components', folder: true, show: t >= 5 },
    { d: 2, icon: PiFileTsxDuotone, name: 'HabitCard.tsx', show: t >= 5 },
    { d: 2, icon: PiFileTsxDuotone, name: 'WeekChart.tsx', show: t >= 7 },
    { d: 1, icon: PiFileTsxDuotone, name: 'App.tsx', show: t >= 3 },
    { d: 1, icon: PiFileCssDuotone, name: 'index.css', show: t >= 3 },
  ];

  const term = [
    t >= 8 && { c: 'text-white/80', s: '$ npm install' },
    t >= 9 && { c: 'text-white/40', s: 'added 214 packages in 6.1s' },
    t >= 9 && { c: 'text-white/80', s: '$ npm run dev' },
    t >= 10 && { c: 'text-[#7FD8A6]', s: 'VITE v6.4  ready in 412 ms  ➜  localhost:5173' },
  ]
    .filter(Boolean)
    .slice(-3);

  return (
    <div className="flex flex-1 min-w-0 bg-[#1A1B1F]">
      <div className={`hidden ${wide ? 'md:block' : 'xl:block'} w-[160px] shrink-0 border-r border-white/[0.06] bg-[#141518] py-3 text-[11.5px] font-mono`}>
        <div className="px-3 pb-2 text-[10px] tracking-[0.14em] uppercase text-white/30">Explorer</div>
        {tree.filter((f) => f.show).map((f) => {
          const Icon = f.icon;
          const isActive = f.name === active;
          const row = (
            <>
              <Icon className={`w-3.5 h-3.5 shrink-0 ${f.folder ? 'text-[#FFCB6B]' : 'text-[#82AAFF]'}`} />
              <span className="truncate">{f.name}</span>
              {!f.folder && <span className="ml-auto text-[9px] text-[#7FD8A6]">A</span>}
            </>
          );
          return (
            <motion.div key={f.name} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}>
              {f.folder ? (
                <div style={{ paddingLeft: 12 + f.d * 12 }} className="flex items-center gap-1.5 py-1 pr-2 text-white/55">{row}</div>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect(f.name)}
                  style={{ paddingLeft: 12 + f.d * 12 }}
                  className={`w-full flex items-center gap-1.5 py-1 pr-2 text-left transition-colors ${isActive ? 'bg-white/[0.08] text-white' : 'text-white/55 hover:bg-white/[0.04] hover:text-white/80'}`}
                >
                  {row}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center h-9 bg-[#141518] border-b border-white/5 text-[11.5px] overflow-x-auto [scrollbar-width:none]">
          {(opened.length ? opened : ['App.tsx']).map((f) => {
            const Icon = fileIcon(f);
            return (
              <button
                key={f}
                type="button"
                onClick={() => onSelect(f)}
                className={`flex items-center gap-1.5 h-full px-3 shrink-0 transition-colors ${
                  f === active ? 'bg-[#1A1B1F] text-white/85 border-t-2 border-[#F5333F]' : 'text-white/35 hover:text-white/65'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#82AAFF]" /> {f}
                {f === active && writing && <span className="w-1.5 h-1.5 rounded-full bg-white/60" />}
              </button>
            );
          })}
        </div>
        <pre className="flex-1 min-h-0 p-4 font-mono text-[11.5px] leading-[1.8] overflow-auto [scrollbar-width:thin]">
          {t < 3 ? (
            <span className="text-white/25">Waiting for the plan…</span>
          ) : (
            meta.code.slice(0, shown).map((line, i) => (
              <div key={`${active}-${i}`} className="flex">
                <span className="w-1 mr-2 shrink-0 rounded-sm bg-[#22A06B]/70" />
                <span className="w-5 shrink-0 text-white/20 select-none">{i + 1}</span>
                <span className="whitespace-pre">
                  {line.map(([s, c], j) => <span key={j} style={{ color: c }}>{s}</span>)}
                  {writing && i === shown - 1 && <span className="type-caret inline-block w-[6px] h-[13px] -mb-[2px] ml-0.5 bg-[#F5333F]" />}
                </span>
              </div>
            ))
          )}
        </pre>
        <div className="h-[92px] shrink-0 border-t border-white/[0.06] bg-[#141518] px-4 py-2 font-mono text-[11px] leading-[1.7]">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-white/30 mb-1">
            <PiTerminalWindowBold className="w-3 h-3" /> Terminal
          </div>
          {term.map((l) => (
            <motion.div key={l.s} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`${l.c} truncate`}>{l.s}</motion.div>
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
      className="h-full rounded-xl bg-white ring-1 ring-black/[0.06] p-4 sm:p-5 shadow-[0_12px_30px_-18px_rgba(22,19,15,.4)] overflow-y-auto [scrollbar-width:none]"
    >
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
    </motion.div>
  );
}

function BootScreen({ t }) {
  const stages = [
    { label: 'Writing files', done: t >= 8, active: t >= 3 },
    { label: 'Installing packages', done: t >= 9, active: t >= 8 },
    { label: 'Starting Vite', done: t >= 10, active: t >= 9 },
  ];
  const progress = Math.min(1, t / 10);
  return (
    <div className="h-full rounded-xl bg-white ring-1 ring-black/[0.06] p-5 flex flex-col">
      <div className="space-y-3">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-6 w-1/2 rounded" />
        <div className="flex items-end gap-2 h-20 pt-2">
          {[50, 70, 40, 90, 60, 80, 35].map((h, i) => (
            <div key={i} className="skeleton flex-1 rounded-md" style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="skeleton h-10 rounded-lg" />
          <div className="skeleton h-10 rounded-lg" />
          <div className="skeleton h-10 rounded-lg" />
        </div>
      </div>
      <div className="mt-auto pt-5">
        <div className="h-1 rounded-full bg-[#EFEDE7] overflow-hidden">
          <motion.div className="h-full bg-[#16130F] rounded-full" animate={{ width: `${progress * 100}%` }} transition={{ duration: 0.5 }} />
        </div>
        <ul className="mt-3 space-y-1.5">
          {stages.map((s) => (
            <li key={s.label} className="flex items-center gap-2 text-[11.5px]">
              {s.done ? (
                <PiCheckBold className="w-3 h-3 text-[#22A06B]" />
              ) : s.active ? (
                <span className="w-3 h-3 rounded-full border-[1.5px] border-[#16130F]/20 border-t-[#16130F] animate-spin" />
              ) : (
                <span className="w-3 h-3 rounded-full ring-1 ring-black/15" />
              )}
              <span className={s.done ? 'text-[#16130F]/45' : 'text-[#16130F]/80'}>{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Preview({ t }) {
  const ready = t >= 10;
  const [reloads, setReloads] = useState(0);
  const [reloading, setReloading] = useState(false);
  const reload = () => {
    if (!ready || reloading) return;
    setReloading(true);
    setTimeout(() => {
      setReloads((n) => n + 1);
      setReloading(false);
    }, 600);
  };
  return (
    <div className="w-full bg-[#EFEDE7] p-3 sm:p-4 flex flex-col">
      <div className="flex items-center gap-2 mb-3 text-[11px] text-[#16130F]/55">
        <span className="flex-1 h-7 rounded-lg bg-white ring-1 ring-black/[0.06] px-2.5 flex items-center gap-1.5 font-mono">
          <PiLockSimpleBold className="w-3 h-3 opacity-50" /> localhost:5173
        </span>
        <button
          type="button"
          onClick={reload}
          aria-label="Reload preview"
          className="grid place-items-center w-7 h-7 rounded-lg hover:bg-white/70 transition-colors"
        >
          <PiArrowClockwiseBold className={`w-3.5 h-3.5 ${!ready || reloading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      <div className="flex-1 min-h-0">
        {!ready ? <BootScreen t={t} /> : reloading ? <BootScreen t={9.6} /> : <AppPreview key={reloads} />}
      </div>
    </div>
  );
}

/* --------------------------------- shell --------------------------------- */

const VIEWS = [
  { id: 'split', label: 'Split', icon: PiColumnsBold },
  { id: 'code', label: 'Code', icon: PiCodeBold },
  { id: 'preview', label: 'Preview', icon: PiMonitorPlayBold },
];

export function Harness({ onPromptSubmit }) {
  const ref = useRef(null);
  const [t, replay] = useTimeline(ref);
  const [view, setView] = useState('split');
  const [selected, setSelected] = useState(null);
  const ready = t >= 10;

  const openFile = (f) => {
    setSelected(f);
    if (view === 'preview') setView('code');
  };
  const restart = () => {
    setSelected(null);
    setView('split');
    replay();
  };

  // What the single column shows on phones.
  const mobilePanel = view === 'split' ? (ready ? 'preview' : 'chat') : view;

  const chatCls = `${mobilePanel === 'chat' ? 'block' : 'hidden'} sm:block w-full ${view === 'split' ? 'sm:w-[54%]' : 'sm:w-[42%]'} lg:w-[300px] shrink-0 border-r border-black/[0.06]`;
  const editorCls =
    view === 'preview'
      ? 'hidden'
      : view === 'code'
        ? `${mobilePanel === 'code' ? 'flex' : 'hidden'} sm:flex flex-1 min-w-0`
        : 'hidden lg:flex flex-1 min-w-0';
  const previewCls =
    view === 'code'
      ? 'hidden'
      : view === 'preview'
        ? 'flex flex-1 min-w-0'
        : `${mobilePanel === 'preview' ? 'flex' : 'hidden'} sm:flex flex-1 min-w-0 lg:flex-none lg:w-[34%]`;

  return (
    <div
      ref={ref}
      className="relative mx-auto max-w-[1160px] rounded-[22px] p-1.5 sm:p-2 bg-white/25 ring-1 ring-white/40 backdrop-blur-md shadow-[0_40px_100px_-30px_rgba(7,17,56,.55)] text-left"
    >
      <div className="rounded-[16px] overflow-hidden bg-white ring-1 ring-black/[0.06]">
        <div className="h-12 flex items-center gap-2.5 px-3 sm:px-4 border-b border-black/[0.06] bg-white">
          <div className="hidden sm:flex items-center gap-1.5 mr-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
          </div>
          <DevPilotLogo className="w-6 h-6 shrink-0" alt="" />
          <span className="hidden min-[420px]:flex items-center gap-1.5 text-[13px] font-medium text-[#16130F]">
            habit-tracker <PiCaretDownBold className="w-3 h-3 opacity-40" />
          </span>
          <span className="hidden md:flex items-center gap-1 h-6 px-2 rounded-md bg-[#F3F1EC] text-[11px] font-mono text-[#16130F]/60">
            <PiGitBranchBold className="w-3 h-3" /> main
          </span>

          <div role="tablist" aria-label="View" className="ml-auto lg:mx-auto flex items-center gap-1 p-1 rounded-lg bg-[#F3F1EC] text-[12px] font-medium">
            {VIEWS.map((v) => {
              const Icon = v.icon;
              const on = view === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setView(v.id)}
                  className="relative flex items-center gap-1.5 h-7 px-2.5 rounded-md"
                >
                  {on && (
                    <motion.span
                      layoutId="demo-view"
                      className="absolute inset-0 rounded-md bg-white shadow-[0_1px_2px_rgba(22,19,15,.12)]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className={`relative flex items-center gap-1.5 transition-colors ${on ? 'text-[#16130F]' : 'text-[#16130F]/55 hover:text-[#16130F]'}`}>
                    <Icon className="w-3.5 h-3.5" /> <span className="hidden sm:inline">{v.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <span className={`hidden md:flex items-center gap-1.5 text-[12px] font-medium ${ready ? 'text-[#17784F]' : 'text-[#9A6B00]'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${ready ? 'bg-[#22A06B]' : 'bg-[#E8A200] animate-pulse'}`} />
            {ready ? 'Running' : 'Building'}
          </span>
          <button
            type="button"
            onClick={restart}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg ring-1 ring-black/10 text-[12px] font-medium text-[#16130F]/70 hover:text-[#16130F] hover:ring-black/20 transition"
          >
            <PiArrowCounterClockwiseBold className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Replay</span>
          </button>
        </div>

        <div className="flex h-[460px] sm:h-[500px]">
          <div className={chatCls}>
            <Transcript t={t} onSubmit={onPromptSubmit} onOpenFile={openFile} />
          </div>
          <div className={editorCls}>
            <Editor t={t} selected={selected} onSelect={openFile} wide={view === 'code'} />
          </div>
          <div className={previewCls}>
            <Preview t={t} />
          </div>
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
