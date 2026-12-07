import { ArrowRight, ArrowUp, ChevronRight, Paperclip } from 'lucide-react';
import { useRef, useState } from 'react';

const EXAMPLE_PROMPTS = [
  {
    category: 'SaaS Website',
    title: 'SaaS Product Landing Page',
    prompt: 'Build a clean SaaS product landing page with hero, feature grid, pricing toggle, and FAQ',
  },
  {
    category: 'Web App',
    title: 'Kanban Task Board',
    prompt: 'Create a Kanban task board app with To Do, In Progress, and Done columns plus search',
  },
  {
    category: 'Dashboard',
    title: 'Personal Expense Tracker',
    prompt: 'Build a personal finance & expense tracker dashboard with category breakdown and charts',
  },
  {
    category: 'Portfolio',
    title: 'Minimal Developer Portfolio',
    prompt: 'Design a minimal developer portfolio website with selected projects and contact section',
  },
];

const TRUSTED_COMPANIES = ['Linear', 'Vercel', 'Stripe', 'GitHub', 'Replicate', 'Primer'];

export default function Hero({ onPromptSubmit }) {
  const [prompt, setPrompt] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e?.preventDefault();
    onPromptSubmit(prompt.trim());
  };

  const handleSelectExample = (examplePrompt) => {
    setPrompt(examplePrompt);
    textareaRef.current?.focus();
  };

  return (
    <section className="relative pt-28 pb-16 px-6 indigo-sky-hero">
      <div className="max-w-5xl mx-auto text-center">
        {/* Glass Announcement Pill */}
        <a
          href="#examples"
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white mb-7 backdrop-blur-md transition-colors"
        >
          <span className="text-[#E0F2FE]">DevPilot 2.0 • AI Website Builder</span>
          <span className="h-3 w-px bg-white/25" />
          <span className="inline-flex items-center gap-0.5 font-semibold text-white">
            Explore examples
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </a>

        {/* Two-tone Vellum-style Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.1] mb-5">
          <span className="block text-white">Build Websites with</span>
          <span className="block text-[#E0F2FE]/85">AI, Instantly.</span>
        </h1>

        {/* Supporting Text */}
        <p className="text-base sm:text-lg text-[#E0F2FE]/90 max-w-xl mx-auto mb-10 leading-relaxed font-normal">
          Turn your ideas into fully functional websites using the power of AI.
        </p>

        {/* Elevated White Prompt Input Card */}
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto text-left">
          <div className="bg-[#FFFFFF] rounded-2xl p-4 sm:p-5 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] border border-[#E2E8F0] focus-within:border-[#4F46E5] transition-colors">
            <label htmlFor="hero-prompt" className="sr-only">
              Describe the website you want to build
            </label>
            <textarea
              ref={textareaRef}
              id="hero-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              rows={3}
              placeholder="What do you build, who is it for, and what should visitors do on your site?"
              className="w-full bg-transparent text-[#0F172A] placeholder:text-[#64748B] resize-none focus:outline-none text-sm sm:text-base leading-relaxed"
            />

            <div className="mt-3 pt-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectExample(EXAMPLE_PROMPTS[0].prompt)}
                  aria-label="Insert sample prompt"
                  title="Insert sample prompt"
                  className="p-2 rounded-lg text-[#64748B] hover:text-[#1E40AF] hover:bg-[#E0F2FE] transition-colors cursor-pointer"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-medium">
                  Live Code + Preview
                </span>
              </div>

              <button
                type="submit"
                aria-label="Generate Website"
                className="px-4 py-2 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-xs sm:text-sm transition-colors inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Generate Website</span>
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>
        </form>

        {/* Trusted-by Row (sits over the light horizon bottom) */}
        <div className="mt-14 pt-6 flex flex-col md:flex-row items-center justify-between gap-6 text-left">
          <p className="text-xs font-medium text-[#64748B] max-w-[190px] leading-relaxed text-center md:text-left">
            Trusted by builders and teams all over the world
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {TRUSTED_COMPANIES.map((brand) => (
              <span
                key={brand}
                className="text-sm sm:text-base font-bold tracking-tight text-[#64748B] hover:text-[#4F46E5] transition-colors cursor-default"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>

        {/* Example Prompt Cards */}
        <div className="mt-12 text-left">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Try an example prompt
            </span>
            <a
              href="#examples"
              className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] transition-colors"
            >
              View all templates
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXAMPLE_PROMPTS.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => handleSelectExample(item.prompt)}
                className="group text-left p-4 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#818CF8] shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-medium mb-2.5">
                    {item.category}
                  </span>
                  <h2 className="text-sm font-semibold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors mb-1">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                    {item.prompt}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5]">
                  Use prompt
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
