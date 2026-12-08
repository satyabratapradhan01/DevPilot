import {
  PiChatCircleTextDuotone,
  PiCheckCircleFill,
  PiCodeDuotone,
  PiFileTsxDuotone,
  PiFolderSimpleDuotone,
  PiPlayCircleDuotone,
  PiSpinnerGapBold,
} from 'react-icons/pi';

function DescribeVisual() {
  return (
    <div className="rounded-xl bg-white/[0.04] ring-1 ring-white/10 p-4 text-left">
      <div className="ml-auto max-w-[85%] rounded-xl rounded-br-sm bg-[#2B5BFF] px-3.5 py-2.5 text-[13px] leading-snug text-white">
        Build a habit tracker with streaks and a weekly chart
      </div>
      <div className="mt-3 flex items-center gap-2 text-[12px] text-white/50">
        <PiSpinnerGapBold className="w-3.5 h-3.5 animate-spin" />
        Detecting template… <span className="text-white/80">react</span>
      </div>
    </div>
  );
}

function GenerateVisual() {
  const files = [
    { name: 'src/App.tsx', done: true },
    { name: 'src/components/HabitCard.tsx', done: true },
    { name: 'src/components/WeekChart.tsx', done: true },
    { name: 'src/hooks/useStreak.ts', done: false },
  ];
  return (
    <div className="rounded-xl bg-white/[0.04] ring-1 ring-white/10 p-4 text-left font-mono text-[12px]">
      <div className="flex items-center gap-2 text-white/45 mb-3">
        <PiFolderSimpleDuotone className="w-4 h-4" /> habit-tracker
      </div>
      <ul className="space-y-2">
        {files.map((f) => (
          <li key={f.name} className="flex items-center gap-2 text-white/80">
            <PiFileTsxDuotone className="w-4 h-4 text-[#6EA8FF] shrink-0" />
            <span className="truncate">{f.name}</span>
            {f.done ? (
              <PiCheckCircleFill className="ml-auto w-3.5 h-3.5 text-[#34D399] shrink-0" />
            ) : (
              <PiSpinnerGapBold className="ml-auto w-3.5 h-3.5 text-white/50 animate-spin shrink-0" />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PreviewVisual() {
  return (
    <div className="rounded-xl bg-white ring-1 ring-white/10 overflow-hidden text-left">
      <div className="flex items-center gap-1.5 px-3 h-7 bg-[#F1F4FA] border-b border-black/5">
        <span className="w-2 h-2 rounded-full bg-[#FF5F57]" />
        <span className="w-2 h-2 rounded-full bg-[#FEBC2E]" />
        <span className="w-2 h-2 rounded-full bg-[#28C840]" />
        <span className="ml-2 text-[10px] font-mono text-black/40">localhost:5173</span>
      </div>
      <div className="p-3.5">
        <div className="text-[13px] font-semibold text-[#0B1220]">This week</div>
        <div className="mt-3 flex items-end gap-1.5 h-14">
          {[40, 65, 30, 80, 55, 92, 70].map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className={`flex-1 rounded-sm ${i === 5 ? 'bg-[#2B5BFF]' : 'bg-[#2B5BFF]/20'}`}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-[#0B1220]/60">
          <span>🔥 12 day streak</span>
          <span className="font-mono">HMR ✓</span>
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  {
    n: '01',
    icon: PiChatCircleTextDuotone,
    title: 'Describe it',
    body: 'Type or say what you want. DevPilot picks a React or Node template for the job.',
    visual: DescribeVisual,
  },
  {
    n: '02',
    icon: PiCodeDuotone,
    title: 'Watch it generate',
    body: 'Gemini writes every file and the shell steps, then mounts them into an in-browser WebContainer.',
    visual: GenerateVisual,
  },
  {
    n: '03',
    icon: PiPlayCircleDuotone,
    title: 'Preview and refine',
    body: 'The dev server boots in your tab. Edit code in Monaco or ask for changes in chat.',
    visual: PreviewVisual,
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="blueprint relative text-white overflow-hidden">
      {/* dashed guide rails */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px]">
        <span className="dash-v absolute inset-y-0 left-0" />
        <span className="dash-v absolute inset-y-0 right-0" />
      </div>

      <div className="relative max-w-[1200px] mx-auto px-5 sm:px-6 py-20 sm:py-32">
        <div className="text-center max-w-[640px] mx-auto">
          <span className="eyebrow text-white/45">How it works</span>
          <h2 className="font-display mt-4 text-[36px] sm:text-[54px] leading-[1.04]">
            From sentence to running app
            <span className="text-white/45"> in under a minute.</span>
          </h2>
        </div>

        <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-px rounded-2xl overflow-hidden bg-white/10 ring-1 ring-white/10">
          {STEPS.map(({ n, title, body, ...step }) => {
            const Icon = step.icon;
            const Visual = step.visual;
            return (
            <article key={n} className="bg-[#16171A] p-6 sm:p-7 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <span className="grid place-items-center w-10 h-10 rounded-xl bg-white/[0.06] ring-1 ring-white/10">
                  <Icon className="w-5 h-5 text-[#9CC0FF]" />
                </span>
                <span className="eyebrow text-white/35">Step {n}</span>
              </div>
              <div>
                <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{title}</h3>
                <p className="mt-2 text-[15px] leading-[1.55] text-white/60">{body}</p>
              </div>
              <div className="mt-auto">
                <Visual />
              </div>
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
