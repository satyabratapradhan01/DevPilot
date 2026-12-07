import {
  Sparkles,
  Terminal,
  Code2,
  MessageSquare,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const CAPABILITIES = [
  {
    icon: Sparkles,
    tag: 'AI Engine',
    title: 'Prompt to Full Project',
    description:
      'Describe your idea in plain English and generate clean, multi-file React + Tailwind or Node.js projects.',
  },
  {
    icon: Terminal,
    tag: 'WebContainer',
    title: 'In-Browser Runtime',
    description:
      'Runs npm install, shell commands, and your Vite dev server right inside Chrome or Edge — zero cloud setup.',
  },
  {
    icon: Code2,
    tag: 'Monaco IDE',
    title: 'Live Code Editing',
    description:
      'Inspect every generated file in a full VS Code-grade editor and watch your edits hot-reload immediately.',
  },
  {
    icon: MessageSquare,
    tag: 'Conversational',
    title: 'Iterative Follow-Up Chat',
    description:
      'Ask for new features, layout tweaks, or bug fixes in follow-up messages with full project context.',
  },
  {
    icon: Zap,
    tag: 'Instant Preview',
    title: 'Persistent Preview Tab',
    description:
      'Switch freely between Code and Preview without losing your running dev server or reinstalling packages.',
  },
  {
    icon: ShieldCheck,
    tag: 'Passwordless',
    title: 'Google, GitHub & Gmail OTP',
    description:
      'Fast, secure sign-in with OAuth 2.0 or 6-digit Gmail OTP verification — no passwords to forget.',
  },
];

export default function FeatureGrid() {
  return (
    <section
      id="features"
      className="py-24 px-6 bg-[#FFFFFF] border-y border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-14 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-mono uppercase tracking-[0.15em] font-semibold mb-3">
            Capabilities
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-[#0F172A]">
            Everything you need to build with AI.
          </h2>
          <p className="text-[#64748B] max-w-xl mx-auto">
            Generate full projects from plain English, edit code live in your browser, and preview immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group p-7 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#818CF8] shadow-sm hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-[#E0F2FE] flex items-center justify-center mb-5 text-[#1E40AF] group-hover:bg-[#4F46E5] group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-[#1E40AF] uppercase tracking-[0.16em] mb-1.5 block font-semibold">
                  {feature.tag}
                </span>
                <h3 className="text-lg font-bold mb-2 text-[#0F172A]">{feature.title}</h3>
                <p className="text-[#64748B] text-sm leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
