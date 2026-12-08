import { useState } from 'react';
import { PiArrowUpRightBold } from 'react-icons/pi';

/* ---------- realistic website & app UI previews ---------- */

function AnalyticsMock() {
  return (
    <div className="h-full flex gap-2 text-[9px]">
      <div className="w-16 rounded-lg bg-[#16130F] p-2 flex flex-col justify-between text-white/75">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 font-semibold text-white text-[9.5px]">
            <span className="w-2.5 h-2.5 rounded bg-[#F5333F]" />
            Pulse
          </div>
          <div className="px-1.5 py-0.5 rounded bg-white/15 text-white font-medium">Overview</div>
          <div className="px-1.5 py-0.5 text-white/50">Revenue</div>
          <div className="px-1.5 py-0.5 text-white/50">Cohorts</div>
          <div className="px-1.5 py-0.5 text-white/50">Billing</div>
        </div>
        <div className="text-[7.5px] text-white/40">Pro Plan</div>
      </div>

      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <div className="flex items-center justify-between px-0.5">
          <span className="font-semibold text-[#16130F] text-[10px]">Revenue Overview</span>
          <span className="px-1.5 py-0.5 rounded bg-[#0B2E9E] text-white text-[8px] font-medium">Export CSV</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { k: 'MRR', v: '$48.2k', d: '+14%', up: true },
            { k: 'Active', v: '1,204', d: '+8.2%', up: true },
            { k: 'Churn', v: '1.8%', d: '-0.4%', up: false },
          ].map((m) => (
            <div key={m.k} className="rounded-lg bg-white ring-1 ring-black/5 p-1.5">
              <div className="text-[8px] text-[#16130F]/50">{m.k}</div>
              <div className="mt-0.5 flex items-baseline justify-between gap-1">
                <span className="text-[10.5px] font-bold text-[#16130F]">{m.v}</span>
                <span className={`text-[7.5px] font-semibold ${m.up ? 'text-[#17784F]' : 'text-[#0B2E9E]'}`}>{m.d}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex-1 rounded-lg bg-white ring-1 ring-black/5 p-1.5 flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between text-[8px] text-[#16130F]/50">
            <span>Net Growth (Jan – Jun)</span>
            <span className="font-semibold text-[#0B2E9E]">$284k YTD</span>
          </div>
          <svg viewBox="0 0 140 36" className="w-full h-11" preserveAspectRatio="none">
            <path d="M0 30 L20 25 L42 26 L64 17 L88 19 L112 9 L140 5" fill="none" stroke="#0B2E9E" strokeWidth="2" />
            <path d="M0 30 L20 25 L42 26 L64 17 L88 19 L112 9 L140 5 V36 H0Z" fill="#0B2E9E" opacity=".1" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function KanbanMock() {
  const cols = [
    {
      t: 'To do',
      dot: 'bg-[#F5333F]',
      cards: [
        { title: 'OAuth callback UI', tag: 'Auth', tagBg: 'bg-[#E6ECFB] text-[#0B2E9E]' },
        { title: 'Mobile drawer nav', tag: 'UI', tagBg: 'bg-[#F3E7E2] text-[#9A4227]' },
      ],
    },
    {
      t: 'Doing',
      dot: 'bg-[#F5A623]',
      cards: [
        { title: 'Stripe billing sync', tag: 'High', tagBg: 'bg-[#FDE7E8] text-[#C21D2A]' },
        { title: 'Analytics chart', tag: 'Data', tagBg: 'bg-[#E6ECFB] text-[#0B2E9E]' },
      ],
    },
    {
      t: 'Done',
      dot: 'bg-[#22A06B]',
      cards: [
        { title: 'SEO landing tags', tag: 'Done', tagBg: 'bg-[#E7F6EE] text-[#17784F]' },
        { title: 'Deploy pipeline', tag: 'Done', tagBg: 'bg-[#E7F6EE] text-[#17784F]' },
      ],
    },
  ];
  return (
    <div className="h-full flex flex-col gap-1.5 text-[8.5px]">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[#16130F] text-[9.5px]">Sprint 14 · Product Roadmap</span>
        <span className="px-1.5 py-0.5 rounded bg-[#16130F] text-white text-[7.5px] font-medium">+ New task</span>
      </div>
      <div className="flex-1 grid grid-cols-3 gap-1.5 min-h-0">
        {cols.map((col) => (
          <div key={col.t} className="rounded-lg bg-[#EFEDE7] p-1.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-0.5 text-[8.5px] font-semibold text-[#16130F]/75">
              <span className="flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                {col.t}
              </span>
              <span className="text-[#16130F]/40">{col.cards.length}</span>
            </div>
            {col.cards.map((card) => (
              <div key={card.title} className="rounded-md bg-white ring-1 ring-black/5 p-1.5 space-y-1">
                <div className="font-medium text-[#16130F] leading-tight">{card.title}</div>
                <span className={`inline-block px-1 py-[1px] rounded text-[7px] font-semibold ${card.tagBg}`}>
                  {card.tag}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function PortfolioMock() {
  return (
    <div className="h-full flex flex-col gap-2 text-[#16130F]">
      <div className="flex items-center justify-between text-[8px]">
        <span className="font-display text-[13px] font-semibold leading-none">Atelier</span>
        <div className="flex items-center gap-2 text-[#16130F]/60">
          <span>Work</span>
          <span>Studio</span>
          <span className="px-1.5 py-0.5 rounded-full bg-[#16130F] text-white font-medium">Book call</span>
        </div>
      </div>
      <div className="flex-1 grid grid-cols-12 gap-2 min-h-0">
        <div className="col-span-6 flex flex-col justify-between py-0.5">
          <div>
            <span className="text-[7px] uppercase tracking-wider text-[#8C7A5B] font-semibold">Architecture & Interiors</span>
            <h4 className="mt-1 font-display text-[14px] leading-[1.08] font-medium">
              Spaces shaped by natural light.
            </h4>
            <p className="mt-1 text-[7.5px] leading-snug text-[#16130F]/60">
              Residential & gallery commissions in Zurich, Kyoto & Milan.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[7.5px] font-semibold">
            <span className="px-2 py-0.5 rounded bg-[#16130F] text-white">Selected work →</span>
            <span className="text-[#16130F]/55">18 projects</span>
          </div>
        </div>
        <div className="col-span-6 grid grid-rows-2 gap-1.5">
          <div className="row-span-2 rounded-lg overflow-hidden bg-[linear-gradient(135deg,#D8C9B0,#9C8767)] p-2 flex flex-col justify-end relative">
            <svg viewBox="0 0 80 60" className="absolute inset-0 w-full h-full opacity-35">
              <path d="M18 60 V26 A22 22 0 0 1 62 26 V60Z" fill="#FAF7F2" />
            </svg>
            <div className="relative flex items-center justify-between text-[7.5px] text-white font-medium">
              <span>Casa Veranda</span>
              <span>2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StoreMock() {
  const products = [
    { name: 'Aero Runner', cat: 'Road', price: '$139', bg: '#EAE4DA', shoe: '#16130F' },
    { name: 'Cloud Knit V2', cat: 'Trail', price: '$119', bg: '#DDE6EE', shoe: '#0B2E9E' },
    { name: 'Terra Suede', cat: 'Casual', price: '$149', bg: '#E6EDE4', shoe: '#2E5A44' },
  ];
  return (
    <div className="h-full flex flex-col gap-1.5 text-[8px]">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[10px] tracking-tight text-[#16130F]">CARTCRAFT</span>
        <div className="flex items-center gap-2 text-[#16130F]/60">
          <span className="text-[#16130F] font-semibold">New Drop</span>
          <span>Men</span>
          <span>Women</span>
        </div>
        <span className="px-1.5 py-0.5 rounded-full bg-[#16130F] text-white font-semibold">Bag (2)</span>
      </div>
      <div className="rounded-md bg-[#16130F] text-white px-2.5 py-1 flex items-center justify-between text-[7.5px]">
        <span>Autumn Footwear Drop · Free express shipping</span>
        <span className="text-[#93C5FD] font-semibold">Shop →</span>
      </div>
      <div className="flex-1 grid grid-cols-3 gap-1.5 min-h-0">
        {products.map((p) => (
          <div key={p.name} className="rounded-lg bg-white ring-1 ring-black/5 p-1.5 flex flex-col justify-between">
            <div className="flex-1 rounded-md grid place-items-center" style={{ background: p.bg }}>
              <svg viewBox="0 0 48 24" className="w-9 h-5">
                <path d="M6 17 Q14 7 24 11 L38 13 Q43 14 42 18 H6 Z" fill={p.shoe} />
                <rect x="6" y="18" width="36" height="2.2" rx="1" fill="#FFFFFF" />
              </svg>
            </div>
            <div className="mt-1">
              <div className="font-semibold text-[#16130F] truncate">{p.name}</div>
              <div className="flex items-center justify-between text-[7.5px] mt-0.5">
                <span className="text-[#16130F]/50">{p.cat}</span>
                <span className="font-bold text-[#16130F]">{p.price}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotesMock() {
  return (
    <div className="h-full flex gap-2 text-[8.5px]">
      <div className="w-[34%] rounded-lg bg-[#EFEDE7] p-2 flex flex-col gap-1">
        <div className="rounded bg-white px-1.5 py-0.5 text-[7.5px] text-[#16130F]/45 ring-1 ring-black/5">
          Search docs…
        </div>
        {[
          { t: 'Q4 Launch Plan', active: true },
          { t: 'Design System', active: false },
          { t: 'API Changelog', active: false },
          { t: 'Team Sync', active: false },
        ].map((item) => (
          <div
            key={item.t}
            className={`px-1.5 py-0.5 rounded truncate ${
              item.active ? 'bg-white font-semibold text-[#0B2E9E] shadow-2xs' : 'text-[#16130F]/65'
            }`}
          >
            {item.t}
          </div>
        ))}
      </div>
      <div className="flex-1 rounded-lg bg-white ring-1 ring-black/5 p-2.5 flex flex-col justify-between">
        <div>
          <span className="block font-display text-[13px] font-semibold text-[#16130F] leading-none">
            Q4 Product Launch
          </span>
          <div className="mt-2 space-y-1 text-[8px] text-[#16130F]/75">
            <div>✓ Ship live Stripe billing modal</div>
            <div>✓ Publish WebContainer preview tab</div>
            <div className="text-[#16130F]/45">☐ Record walkthrough demo clip</div>
          </div>
        </div>
        <div className="flex gap-1 pt-1">
          <span className="px-1.5 py-0.5 rounded bg-[#FDE7E8] text-[7.5px] text-[#C21D2A] font-semibold">#launch</span>
          <span className="px-1.5 py-0.5 rounded bg-[#E6ECFB] text-[7.5px] text-[#0B2E9E] font-semibold">#product</span>
        </div>
      </div>
    </div>
  );
}

function StatusMock() {
  const services = [
    { n: 'Core API', pct: '100%', down: [] },
    { n: 'Auth & OAuth', pct: '99.94%', down: [17] },
    { n: 'Edge Webhooks', pct: '100%', down: [] },
  ];
  return (
    <div className="h-full flex flex-col gap-1.5 text-[8.5px]">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[#16130F] text-[9.5px]">Platform Health</span>
        <span className="text-[7.5px] text-[#16130F]/55">30-day history</span>
      </div>
      <div className="rounded-lg bg-[#E7F6EE] px-2.5 py-1 text-[9px] font-semibold text-[#17784F] flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22A06B]" /> All systems operational
        </span>
        <span className="text-[7.5px] font-normal">Updated 1m ago</span>
      </div>
      {services.map((s) => (
        <div key={s.n} className="rounded-lg bg-white ring-1 ring-black/5 px-2 py-1">
          <div className="flex items-center justify-between text-[8px] font-semibold text-[#16130F]/75 mb-1">
            <span>{s.n}</span>
            <span className="text-[#17784F]">{s.pct}</span>
          </div>
          <div className="flex gap-[2px]">
            {Array.from({ length: 30 }).map((_, i) => (
              <span key={i} className={`flex-1 h-2 rounded-[1px] ${s.down.includes(i) ? 'bg-[#F5A623]' : 'bg-[#22A06B]/75'}`} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function RestaurantMock() {
  return (
    <div className="h-full flex flex-col gap-1.5 text-[8px]">
      <div className="flex items-center justify-between text-[#16130F]">
        <span className="font-display text-[11px] font-semibold">Osteria Roma</span>
        <div className="flex items-center gap-2 text-[#16130F]/60">
          <span>Menu</span>
          <span>Wine</span>
          <span className="px-1.5 py-0.5 rounded bg-[#9A3412] text-white font-semibold">Reserve</span>
        </div>
      </div>
      <div className="rounded-lg bg-[linear-gradient(120deg,#291D16,#5C3A28)] text-white p-2.5 flex items-center justify-between">
        <div>
          <div className="text-[7px] uppercase tracking-widest text-[#FDE68A]">Est. 1998 · Trastevere</div>
          <div className="font-display text-[12px] leading-tight mt-0.5">Wood-fired Roman classics</div>
        </div>
        <span className="px-2 py-1 rounded bg-[#FDE68A] text-[#291D16] font-bold text-[7.5px] shrink-0">Book Table</span>
      </div>
      <div className="flex-1 grid grid-cols-3 gap-1.5 min-h-0">
        {[
          { dish: 'Cacio e Pepe', sub: 'Hand-rolled tonnarelli', price: '$24' },
          { dish: 'Wood Pizza', sub: 'San Marzano & basil', price: '$21' },
          { dish: 'Tiramisu', sub: 'Espresso mascarpone', price: '$14' },
        ].map((item) => (
          <div key={item.dish} className="rounded-lg bg-white ring-1 ring-black/5 p-1.5 flex flex-col justify-between">
            <div>
              <div className="font-semibold text-[#16130F]">{item.dish}</div>
              <div className="text-[7px] text-[#16130F]/55 leading-tight mt-0.5">{item.sub}</div>
            </div>
            <div className="font-bold text-[#9A3412]">{item.price}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SaasLandingMock() {
  return (
    <div className="h-full flex flex-col justify-between gap-1.5 text-[8px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 font-bold text-[#0F172A] text-[9.5px]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />
          Lumina AI
        </div>
        <div className="flex items-center gap-2 text-[#64748B]">
          <span>Product</span>
          <span>Pricing</span>
          <span className="px-1.5 py-0.5 rounded bg-[#4F46E5] text-white font-semibold">Start free</span>
        </div>
      </div>
      <div className="rounded-lg bg-[#EEF2FF] p-2.5 text-center">
        <div className="inline-block px-2 py-0.5 rounded-full bg-white text-[#4F46E5] text-[7px] font-semibold mb-1">
          Workflow Automation v3
        </div>
        <div className="font-bold text-[12px] leading-tight text-[#0F172A]">
          Automate support tickets in minutes
        </div>
        <div className="mt-1.5 flex justify-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-[#4F46E5] text-white font-semibold">Get started</span>
          <span className="px-2 py-0.5 rounded bg-white text-[#0F172A] ring-1 ring-black/10 font-medium">Live demo</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { stat: '3.2x', label: 'Faster replies' },
          { stat: '99.9%', label: 'Uptime SLA' },
          { stat: '40+', label: 'Integrations' },
        ].map((f) => (
          <div key={f.label} className="rounded-md bg-white ring-1 ring-black/5 px-2 py-1 text-center">
            <div className="font-bold text-[#4F46E5] text-[9.5px]">{f.stat}</div>
            <div className="text-[7px] text-[#64748B]">{f.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FinanceMock() {
  return (
    <div className="h-full flex flex-col gap-1.5 text-[8px]">
      <div className="flex items-center justify-between rounded-lg bg-[#0F172A] text-white px-2.5 py-2">
        <div>
          <div className="text-[7px] text-white/60">Available Treasury</div>
          <div className="text-[12px] font-bold">$124,850.00</div>
        </div>
        <div className="flex gap-1.5 text-[7.5px]">
          <span className="px-2 py-0.5 rounded bg-[#16A34A]/20 text-[#86EFAC] font-semibold">+$32.4k in</span>
          <span className="px-2 py-0.5 rounded bg-white/10 text-white/80 font-semibold">-$11.8k out</span>
        </div>
      </div>
      <div className="flex-1 rounded-lg bg-white ring-1 ring-black/5 p-2 flex flex-col justify-between">
        <div className="flex items-center justify-between text-[8px] font-semibold text-[#0F172A]">
          <span>Recent Transactions</span>
          <span className="text-[#4F46E5]">View all</span>
        </div>
        <div className="space-y-1">
          {[
            { name: 'Stripe Settlement', cat: 'Payout', amt: '+$6,840', pos: true },
            { name: 'AWS Cloud Services', cat: 'Infra', amt: '-$420', pos: false },
            { name: 'Figma Organization', cat: 'Design', amt: '-$180', pos: false },
          ].map((tx) => (
            <div key={tx.name} className="flex items-center justify-between py-0.5 border-t border-black/5">
              <div>
                <span className="font-medium text-[#0F172A]">{tx.name}</span>
                <span className="ml-1.5 text-[7px] text-[#64748B]">{tx.cat}</span>
              </div>
              <span className={`font-semibold ${tx.pos ? 'text-[#16A34A]' : 'text-[#0F172A]'}`}>{tx.amt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const APPS = [
  {
    title: 'Pulse Analytics',
    domain: 'pulsemetrics.io',
    category: 'Dashboard',
    stack: 'React · Tailwind',
    Mock: AnalyticsMock,
    bg: 'bg-[#E3EAF7]',
    prompt: 'Build a SaaS revenue analytics dashboard with KPI cards, a revenue line chart and a dark sidebar',
  },
  {
    title: 'Lumina AI',
    domain: 'lumina.ai',
    category: 'Website',
    stack: 'React · SaaS',
    Mock: SaasLandingMock,
    bg: 'bg-[#E0E7FF]',
    prompt: 'Build a modern AI SaaS product landing page with hero CTA, feature metrics, pricing table and FAQ',
  },
  {
    title: 'Atelier Studio',
    domain: 'atelier.studio',
    category: 'Website',
    stack: 'React · Motion',
    Mock: PortfolioMock,
    bg: 'bg-[#EDE8DD]',
    prompt: 'Design a minimal architecture and creative studio website with editorial hero and project gallery',
  },
  {
    title: 'CartCraft',
    domain: 'cartcraft.store',
    category: 'Website',
    stack: 'React · Cart logic',
    Mock: StoreMock,
    bg: 'bg-[#E6EDE4]',
    prompt: 'Build a sneaker e-commerce storefront with promo banner, product grid, filters and slide-over shopping cart',
  },
  {
    title: 'Osteria Roma',
    domain: 'osteriaroma.com',
    category: 'Website',
    stack: 'React · Booking',
    Mock: RestaurantMock,
    bg: 'bg-[#F5EBE4]',
    prompt: 'Build an Italian restaurant website with hero banner, interactive menu categories, chef specials and table booking modal',
  },
  {
    title: 'FlowBoard',
    domain: 'flowboard.app',
    category: 'Web app',
    stack: 'React · Vite',
    Mock: KanbanMock,
    bg: 'bg-[#F3E7E2]',
    prompt: 'Create a Kanban sprint board with To Do, Doing and Done columns, colored priority tags and task modal',
  },
  {
    title: 'PromptNotes',
    domain: 'promptnotes.so',
    category: 'Web app',
    stack: 'React · Search',
    Mock: NotesMock,
    bg: 'bg-[#EAE6F2]',
    prompt: 'Create a Notion-style docs and notes web app with sidebar folders, checklists, tags and instant search',
  },
  {
    title: 'FinLedger',
    domain: 'finledger.app',
    category: 'Dashboard',
    stack: 'React · Charts',
    Mock: FinanceMock,
    bg: 'bg-[#E4ECF7]',
    prompt: 'Build a fintech treasury and expense tracker dashboard with balance card, cashflow summary and transaction table',
  },
  {
    title: 'Status Hub',
    domain: 'status.devpilot.io',
    category: 'Dashboard',
    stack: 'Node · React',
    Mock: StatusMock,
    bg: 'bg-[#E2F0EA]',
    prompt: 'Build an API status dashboard with 30-day uptime bars per service, percentages and an incident status banner',
  },
];

const CATEGORIES = ['All', 'Website', 'Web app', 'Dashboard'];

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
                <div className={`${app.bg} p-4 sm:p-5 pb-0 sm:pb-0 h-[215px] sm:h-[235px]`}>
                  <div className="h-full rounded-t-xl bg-[#FBFAF7] ring-1 ring-black/[0.06] shadow-[0_12px_30px_-14px_rgba(22,19,15,.35)] overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between px-3 h-6 border-b border-black/5 shrink-0 bg-white/80">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5F56]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FFBD2E]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#27C93F]" />
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#F3F1EC] text-[8px] font-mono text-[#16130F]/55">
                        {app.domain}
                      </span>
                      <span className="w-5" />
                    </div>
                    <div className="flex-1 p-2.5 min-h-0">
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
