import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';

const COMMUNITY_APPS = [
  {
    title: 'Pulse Analytics',
    category: 'SaaS',
    author: 'React + Tailwind',
    accent: 'bg-[#4F46E5]',
    prompt: 'Build a SaaS revenue analytics dashboard with KPI cards, chart placeholders, and soft indigo sidebar',
  },
  {
    title: 'FlowBoard Kanban',
    category: 'Productivity',
    author: 'Drag-free Columns',
    accent: 'bg-[#818CF8]',
    prompt: 'Create a Kanban productivity board with To Do, In Progress, and Done columns plus task modal',
  },
  {
    title: 'Atelier Studio',
    category: 'Portfolio',
    author: 'Vite + Motion',
    accent: 'bg-[#1E40AF]',
    prompt: 'Design a minimal creative agency portfolio site with project gallery and services section',
  },
  {
    title: 'CartCraft Storefront',
    category: 'E-Commerce',
    author: 'Full Cart Logic',
    accent: 'bg-[#4F46E5]',
    prompt: 'Build a modern sneaker e-commerce storefront with category filter and slide-over shopping cart',
  },
  {
    title: 'PromptNotes Wiki',
    category: 'Productivity',
    author: 'Sidebar + Search',
    accent: 'bg-[#818CF8]',
    prompt: 'Create a Notion-style notes and docs app with sidebar folders, tags, and instant search',
  },
  {
    title: 'API Status Hub',
    category: 'SaaS',
    author: 'Node + React',
    accent: 'bg-[#16A34A]',
    prompt: 'Build a system uptime and API status page showing service health bars and incident timeline',
  },
];

const CATEGORIES = ['All', 'SaaS', 'Productivity', 'Portfolio', 'E-Commerce'];

export default function ProductShowcase({ onSelectTemplate }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleApps =
    selectedCategory === 'All'
      ? COMMUNITY_APPS
      : COMMUNITY_APPS.filter((app) => app.category === selectedCategory);

  return (
    <section id="examples" className="py-24 px-6 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-mono uppercase tracking-[0.15em] font-semibold mb-3">
              Examples
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[#0F172A]">
              Apps shipped in minutes.
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-sm'
                    : 'bg-[#FFFFFF] text-[#64748B] border border-[#E2E8F0] hover:bg-[#E0F2FE] hover:text-[#1E40AF]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Showcase Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleApps.map((app) => (
            <button
              key={app.title}
              type="button"
              onClick={() => onSelectTemplate?.(app.prompt)}
              className="group text-left rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#818CF8] shadow-sm hover:shadow-md overflow-hidden transition-all cursor-pointer flex flex-col"
            >
              {/* Stylized Light Mini-App Preview */}
              <div className="h-44 p-4 bg-[#E0F2FE]/45 relative overflow-hidden border-b border-[#E2E8F0]">
                <div className="h-full rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] p-3 flex flex-col gap-2.5 shadow-xs transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#E2E8F0]" />
                      <span className="w-2 h-2 rounded-full bg-[#E2E8F0]" />
                      <span className="w-2 h-2 rounded-full bg-[#E2E8F0]" />
                    </div>
                    <span className={`w-8 h-1.5 rounded-full ${app.accent}`} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 flex-1">
                    <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2 space-y-1.5">
                      <div className="h-1.5 w-3/4 rounded bg-[#818CF8]/50" />
                      <div className="h-1.5 w-1/2 rounded bg-[#E2E8F0]" />
                    </div>
                    <div className="col-span-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2 flex flex-col justify-between">
                      <div className="h-2 w-1/2 rounded bg-[#E2E8F0]" />
                      <div className="flex gap-1.5 items-end h-10">
                        <div className="flex-1 h-4 rounded-sm bg-[#E0F2FE]" />
                        <div className="flex-1 h-7 rounded-sm bg-[#818CF8]/40" />
                        <div className="flex-1 h-5 rounded-sm bg-[#E0F2FE]" />
                        <div className={`flex-1 h-9 rounded-sm ${app.accent}`} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Metadata */}
              <div className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors">
                    {app.title}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {app.category} • {app.author}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] group-hover:text-[#4338CA]">
                  Use prompt
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
