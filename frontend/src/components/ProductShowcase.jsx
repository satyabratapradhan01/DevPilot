import { useState } from 'react';
import { PiArrowUpRightBold } from 'react-icons/pi';

/* ---------- tiny UI previews (pure CSS, no screenshots) ---------- */

const Bar = ({ w, c = 'bg-black/10', h = 'h-1.5' }) => <span className={`block ${h} rounded-full ${c}`} style={{ width: w }} />;

function AnalyticsMock() {
  return (
    <div className="h-full flex gap-2.5">
      <div className="w-12 rounded-lg bg-[#16130F] p-2 space-y-2">
        <span className="block w-4 h-4 rounded bg-[#F5333F]" />
        {[0, 1, 2, 3].map((i) => <Bar key={i} w="100%" c={i === 0 ? 'bg-white/70' : 'bg-white/20'} />)}
      </div>
      <div className="flex-1 flex flex-col gap-2">
        <div className="grid grid-cols-3 gap-2">
          {['$48.2k', '1,204', '3.4%'].map((v) => (
            <div key={v} className="rounded-lg bg-white ring-1 ring-black/5 p-2">
              <Bar w="60%" />
              <div className="mt-1.5 text-[11px] font-semibold text-[#16130F]">{v}</div>
            </div>
          ))}
        </div>
        <div className="flex-1 rounded-lg bg-white ring-1 ring-black/5 p-2 flex items-end">
          <svg viewBox="0 0 120 40" className="w-full h-full" preserveAspectRatio="none">
            <path d="M0 34 L15 28 L30 30 L45 20 L60 23 L75 12 L90 16 L105 6 L120 9" fill="none" stroke="#0B2E9E" strokeWidth="2" />
            <path d="M0 34 L15 28 L30 30 L45 20 L60 23 L75 12 L90 16 L105 6 L120 9 V40 H0Z" fill="#0B2E9E" opacity=".08" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function KanbanMock() {
  const cols = [
    { t: 'To do', n: 3, c: 'bg-[#F5333F]' },
    { t: 'Doing', n: 2, c: 'bg-[#F5A623]' },
    { t: 'Done', n: 2, c: 'bg-[#22A06B]' },
  ];
  return (
    <div className="h-full grid grid-cols-3 gap-2">
      {cols.map((col) => (
        <div key={col.t} className="rounded-lg bg-[#EFEDE7] p-1.5 flex flex-col gap-1.5">
          <div className="flex items-center gap-1 px-0.5 text-[9.5px] font-semibold text-[#16130F]/70">
            <span className={`w-1.5 h-1.5 rounded-full ${col.c}`} />
            {col.t}
          </div>
          {Array.from({ length: col.n }).map((_, i) => (
            <div key={i} className="rounded-md bg-white ring-1 ring-black/5 p-1.5 space-y-1">
              <Bar w={`${70 - i * 15}%`} c="bg-black/15" />
              <Bar w="40%" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function PortfolioMock() {
  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-display text-[15px] text-[#16130F] leading-none">Atelier</span>
        <div className="flex gap-1.5"><Bar w="18px" /><Bar w="18px" /><Bar w="18px" /></div>
      </div>
      <div className="flex-1 grid grid-cols-3 grid-rows-2 gap-1.5">
        <div className="col-span-2 row-span-2 rounded-lg bg-[linear-gradient(135deg,#C9B89A,#8C7A5B)]" />
        <div className="rounded-lg bg-[linear-gradient(135deg,#9DB4D6,#5B7BB0)]" />
        <div className="rounded-lg bg-[linear-gradient(135deg,#E3C5B5,#C08A70)]" />
      </div>
    </div>
  );
}

function StoreMock() {
  const items = ['#E9E4DA', '#DDE6EE', '#EEE1DD', '#E2EBDF'];
  return (
    <div className="h-full grid grid-cols-4 gap-2">
      {items.map((bg, i) => (
        <div key={bg} className="rounded-lg bg-white ring-1 ring-black/5 p-1.5 flex flex-col gap-1.5">
          <div className="flex-1 rounded-md grid place-items-center" style={{ background: bg }}>
            <span className="w-6 h-3 rounded-full bg-[#16130F]/80 -rotate-12" />
          </div>
          <Bar w="80%" c="bg-black/15" />
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-semibold text-[#16130F]">${(i + 1) * 30 + 9}</span>
            <span className="w-3.5 h-3.5 rounded bg-[#0B2E9E]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function NotesMock() {
  return (
    <div className="h-full flex gap-2.5">
      <div className="w-[34%] rounded-lg bg-[#EFEDE7] p-2 space-y-2">
        <div className="rounded-md bg-white h-4 ring-1 ring-black/5" />
        {['72%', '55%', '80%', '48%'].map((w, i) => (
          <div key={w} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-sm ${i === 0 ? 'bg-[#0B2E9E]' : 'bg-black/15'}`} />
            <Bar w={w} c={i === 0 ? 'bg-[#0B2E9E]/50' : 'bg-black/12'} />
          </div>
        ))}
      </div>
      <div className="flex-1 rounded-lg bg-white ring-1 ring-black/5 p-2.5 space-y-2">
        <span className="block font-display text-[14px] text-[#16130F] leading-none">Weekly plan</span>
        <Bar w="90%" /><Bar w="75%" /><Bar w="82%" />
        <div className="flex gap-1 pt-1">
          <span className="px-1.5 py-0.5 rounded bg-[#FDE7E8] text-[8.5px] text-[#C21D2A] font-semibold">#ideas</span>
          <span className="px-1.5 py-0.5 rounded bg-[#E6ECFB] text-[8.5px] text-[#0B2E9E] font-semibold">#work</span>
        </div>
      </div>
    </div>
  );
}

function StatusMock() {
  const services = [
    { n: 'API', down: [] },
    { n: 'Auth', down: [17] },
    { n: 'Webhooks', down: [] },
  ];
  return (
    <div className="h-full flex flex-col gap-2">
      <div className="rounded-lg bg-[#E7F6EE] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#17784F] flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#22A06B]" /> All systems operational
      </div>
      {services.map((s) => (
        <div key={s.n} className="rounded-lg bg-white ring-1 ring-black/5 px-2 py-1.5">
          <div className="text-[9.5px] font-semibold text-[#16130F]/70 mb-1">{s.n}</div>
          <div className="flex gap-[2px]">
            {Array.from({ length: 30 }).map((_, i) => (
              <span key={i} className={`flex-1 h-2.5 rounded-[1px] ${s.down.includes(i) ? 'bg-[#F5A623]' : 'bg-[#22A06B]/75'}`} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const APPS = [
  { title: 'Pulse Analytics', category: 'Dashboard', stack: 'React · Tailwind', Mock: AnalyticsMock, bg: 'bg-[#E3EAF7]',
    prompt: 'Build a SaaS revenue analytics dashboard with KPI cards, a revenue line chart and a dark sidebar' },
  { title: 'FlowBoard', category: 'Web app', stack: 'React · Vite', Mock: KanbanMock, bg: 'bg-[#F3E7E2]',
    prompt: 'Create a Kanban board with To Do, Doing and Done columns, colored status dots and a task modal' },
  { title: 'Atelier Studio', category: 'Website', stack: 'React · Motion', Mock: PortfolioMock, bg: 'bg-[#EDE8DD]',
    prompt: 'Design a minimal creative studio portfolio with a large project gallery and services section' },
  { title: 'CartCraft', category: 'Website', stack: 'React · Cart logic', Mock: StoreMock, bg: 'bg-[#E6EDE4]',
    prompt: 'Build a sneaker storefront with a product grid, category filter and slide-over shopping cart' },
  { title: 'PromptNotes', category: 'Web app', stack: 'React · Search', Mock: NotesMock, bg: 'bg-[#EAE6F2]',
    prompt: 'Create a notes app with sidebar folders, tags and instant search' },
  { title: 'Status Hub', category: 'Dashboard', stack: 'Node · React', Mock: StatusMock, bg: 'bg-[#E2F0EA]',
    prompt: 'Build an API status page with 30-day uptime bars per service and an incident banner' },
];

const CATEGORIES = ['All', 'Web app', 'Website', 'Dashboard'];

export default function ProductShowcase({ onSelectTemplate }) {
  const [selected, setSelected] = useState('All');
  const visible = selected === 'All' ? APPS : APPS.filter((a) => a.category === selected);

  return (
    <section id="examples" className="py-20 sm:py-32 px-5 sm:px-6 bg-[#F7F6F2]">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div className="max-w-[560px]">
            <h2 className="font-display text-[38px] sm:text-[56px] leading-[1.02] text-[#16130F]">
              Apps shipped from a single prompt.
            </h2>
          </div>

          <div className="grid grid-cols-4 md:flex gap-1 p-1 rounded-xl bg-[#EFEDE7] w-full md:w-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelected(cat)}
                className={`h-9 px-1 md:px-4 rounded-[9px] text-[13px] md:text-[14px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selected === cat
                    ? 'bg-white text-[#16130F] shadow-[0_1px_2px_rgba(22,19,15,.12),0_0_0_1px_rgba(22,19,15,.05)]'
                    : 'text-[#16130F]/60 hover:text-[#16130F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((app) => {
            const Mock = app.Mock;
            return (
              <button
                key={app.title}
                type="button"
                onClick={() => onSelectTemplate?.(app.prompt)}
                className="group cream-card text-left overflow-hidden flex flex-col transition-transform hover:-translate-y-1 cursor-pointer"
              >
                <div className={`${app.bg} p-4 sm:p-5 pb-0 sm:pb-0 h-[200px] sm:h-[220px]`}>
                  <div className="h-full rounded-t-xl bg-[#FBFAF7] ring-1 ring-black/[0.06] shadow-[0_12px_30px_-14px_rgba(22,19,15,.35)] overflow-hidden flex flex-col">
                    <div className="flex items-center gap-1.5 px-3 h-6 border-b border-black/5 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-black/15" />
                      <span className="w-1.5 h-1.5 rounded-full bg-black/15" />
                      <span className="w-1.5 h-1.5 rounded-full bg-black/15" />
                    </div>
                    <div className="flex-1 p-3 min-h-0">
                      <Mock />
                    </div>
                  </div>
                </div>
                <div className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-[#16130F]">{app.title}</h3>
                    <p className="mt-1 text-[13.5px] text-[#16130F]/55">{app.category} · {app.stack}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 shrink-0 h-8 px-3 rounded-lg bg-[#EFEDE7] text-[13px] font-medium text-[#16130F] group-hover:bg-[#0B2E9E] group-hover:text-white transition-colors">
                    Remix
                    <PiArrowUpRightBold className="w-3 h-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
