import { useEffect, useRef, useState } from 'react';
import {
  PiArrowRightBold,
  PiAtomDuotone,
  PiBrowserDuotone,
  PiChartLineUpDuotone,
  PiMicrophone,
  PiMicrophoneFill,
  PiTerminalWindowDuotone,
} from 'react-icons/pi';
import { SiGooglegemini } from 'react-icons/si';

const MODES = [
  {
    id: 'react',
    label: 'Web app',
    icon: PiAtomDuotone,
    placeholders: [
      'Build a Kanban board with drag columns and search',
      'Make a habit tracker with streaks and a weekly chart',
      'Create a recipe app with filters and a shopping list',
    ],
    chips: [
      { label: 'Kanban task board', prompt: 'Create a Kanban task board app with To Do, In Progress and Done columns, task modal and search' },
      { label: 'Notes app with tags', prompt: 'Build a Notion-style notes app with sidebar folders, tags and instant search' },
      { label: 'Expense tracker', prompt: 'Build a personal expense tracker with categories, monthly totals and a breakdown chart' },
    ],
  },
  {
    id: 'site',
    label: 'Website',
    icon: PiBrowserDuotone,
    placeholders: [
      'Design a landing page for my coffee roastery',
      'Make a minimal developer portfolio with case studies',
      'Build a SaaS homepage with pricing toggle and FAQ',
    ],
    chips: [
      { label: 'SaaS landing page', prompt: 'Build a clean SaaS landing page with hero, feature grid, pricing toggle and FAQ' },
      { label: 'Developer portfolio', prompt: 'Design a minimal developer portfolio with selected projects, about and contact sections' },
      { label: 'Restaurant site', prompt: 'Create a restaurant website with menu sections, opening hours and a reservation form' },
    ],
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: PiChartLineUpDuotone,
    placeholders: [
      'Create a revenue dashboard with KPI cards and charts',
      'Build an API status page with uptime bars',
      'Make an admin panel to manage users and roles',
    ],
    chips: [
      { label: 'SaaS analytics', prompt: 'Build a SaaS revenue analytics dashboard with KPI cards, line chart and recent transactions table' },
      { label: 'API status page', prompt: 'Build an API status page showing service health bars and an incident timeline' },
      { label: 'Admin user table', prompt: 'Create an admin panel with a sortable users table, role badges and an edit drawer' },
    ],
  },
  {
    id: 'node',
    label: 'Node API',
    icon: PiTerminalWindowDuotone,
    placeholders: [
      'Build an Express REST API for a todo list',
      'Create a URL shortener service with stats',
      'Make a webhook receiver that logs events',
    ],
    chips: [
      { label: 'Todo REST API', prompt: 'Build a Node.js Express REST API for todos with CRUD routes and input validation' },
      { label: 'URL shortener', prompt: 'Create a Node.js URL shortener API with redirect route and click statistics' },
      { label: 'Webhook logger', prompt: 'Build a Node.js webhook receiver that validates JSON payloads and logs events' },
    ],
  },
];

/** Types and deletes placeholder phrases in a loop while the field is empty. */
function useTypewriter(phrases, active) {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!active) return undefined;
    let phrase = 0;
    let char = 0;
    let deleting = false;
    let timer;

    const tick = () => {
      const current = phrases[phrase];
      if (!deleting) {
        char += 1;
        setText(current.slice(0, char));
        if (char === current.length) {
          deleting = true;
          timer = setTimeout(tick, 1800);
          return;
        }
        timer = setTimeout(tick, 38);
      } else {
        char -= 1;
        setText(current.slice(0, char));
        if (char === 0) {
          deleting = false;
          phrase = (phrase + 1) % phrases.length;
          timer = setTimeout(tick, 350);
          return;
        }
        timer = setTimeout(tick, 18);
      }
    };

    setText('');
    timer = setTimeout(tick, 300);
    return () => clearTimeout(timer);
  }, [phrases, active]);

  return text;
}

/** Browser speech-to-text (Chrome / Edge / Safari). Returns null when unsupported. */
function useSpeechInput(onResult) {
  const recRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [supported] = useState(
    () => typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );

  const toggle = () => {
    if (!supported) return;
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Rec();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (e) => onResult(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  useEffect(() => () => recRef.current?.abort(), []);

  return { supported, listening, toggle };
}

export default function Hero({ onPromptSubmit }) {
  const [modeId, setModeId] = useState(MODES[0].id);
  const [prompt, setPrompt] = useState('');
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef(null);

  const mode = MODES.find((m) => m.id === modeId);
  const typed = useTypewriter(mode.placeholders, !prompt && !focused);
  const speech = useSpeechInput((text) =>
    setPrompt((prev) => (prev ? `${prev.trimEnd()} ${text}` : text))
  );

  const submit = (value) => {
    const text = (value ?? prompt).trim();
    if (!text) {
      textareaRef.current?.focus();
      return;
    }
    onPromptSubmit(text);
  };

  return (
    <section id="top" className="sky-hero relative overflow-hidden">
      <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-6 pt-[148px] sm:pt-[176px] pb-24 sm:pb-36 text-center">
        {/* Announcement pill */}
        <a
          href="#pricing"
          className="group inline-flex items-center gap-3 mb-8 h-9 pl-1.5 pr-3.5 rounded-full bg-[#071138]/35 backdrop-blur-md ring-1 ring-inset ring-white/25 text-[13px] text-white/90 hover:bg-[#071138]/50 transition-colors"
        >
          <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-white text-[12px] font-semibold text-[#16130F]">
            <svg viewBox="0 0 30 20" className="w-4 h-[11px] rounded-[2px]" aria-hidden="true">
              <rect width="30" height="20" fill="#fff" />
              <rect width="30" height="6.67" fill="#FF9933" />
              <rect y="13.33" width="30" height="6.67" fill="#138808" />
              <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth=".8" />
            </svg>
            Made in India
          </span>
          <span className="hidden sm:inline">Free to start, priced in ₹ for builders</span>
          <span className="sm:hidden">Free to start</span>
          <PiArrowRightBold className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
        </a>

        <h1 className="font-display text-white text-[38px] leading-[1.04] sm:text-[60px] lg:text-[76px] lg:leading-[1.02] [text-shadow:0_2px_24px_rgba(7,17,56,.35)]">
          Build full-stack apps.
          <br />
          <span className="text-[#CFE2FF]">Just describe them.</span>
        </h1>

        <p className="mt-5 text-[16px] sm:text-[19px] leading-[1.5] text-white/90 max-w-[560px] mx-auto [text-shadow:0_1px_12px_rgba(7,17,56,.4)]">
          DevPilot turns one prompt into a working React or Node project, with live code, a running preview and chat to refine it.
        </p>

        {/* Mode tabs */}
        <div className="mt-8 sm:mt-10 max-w-[640px] mx-auto">
          <div
            role="tablist"
            aria-label="What do you want to build?"
            className="grid grid-cols-4 sm:flex sm:justify-center gap-1.5 mb-3"
          >
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = m.id === modeId;
              return (
                <button
                  key={m.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setModeId(m.id)}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 h-[54px] sm:h-9 px-1 sm:px-3.5 rounded-[10px] text-[12px] sm:text-[13.5px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#16130F] shadow-[0_1px_3px_rgba(7,17,56,.25)]'
                      : 'bg-white/12 text-white/90 hover:bg-white/20 backdrop-blur-md ring-1 ring-inset ring-white/20'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#0B2E9E]' : ''}`} />
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Prompt card */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="prompt-card relative text-left"
          >
            <label htmlFor="hero-prompt" className="sr-only">
              Describe the app you want to build
            </label>
            <div className="relative">
              <textarea
                ref={textareaRef}
                id="hero-prompt"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    submit();
                  }
                }}
                placeholder={focused ? mode.placeholders[0] : ''}
                className="block w-full resize-none bg-transparent px-5 sm:px-6 pt-5 pb-1 text-[16px] sm:text-[17px] leading-[1.55] text-[#16130F] placeholder:text-[#16130F]/40 focus:outline-none min-h-[104px]"
              />
              {!prompt && !focused && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-5 sm:left-6 top-5 right-5 sm:right-16 text-[16px] sm:text-[17px] leading-[1.55] text-[#16130F]/55 text-left"
                >
                  {typed}
                  <span className="type-caret inline-block w-[2px] h-[1.1em] -mb-[3px] ml-0.5 bg-[#16130F]/50" />
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-1">
              <span className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-[#F3F1EC] text-[12.5px] font-medium text-[#16130F]/70">
                <SiGooglegemini className="w-3.5 h-3.5 text-[#4285F4]" />
                Gemini 2.5 Flash
              </span>

              <div className="flex items-center gap-2">
                {speech.supported && (
                  <button
                    type="button"
                    onClick={speech.toggle}
                    aria-label={speech.listening ? 'Stop voice input' : 'Start voice input'}
                    aria-pressed={speech.listening}
                    className={`grid place-items-center w-10 h-10 rounded-[11px] transition-colors cursor-pointer ${
                      speech.listening
                        ? 'bg-[#FFE9EA] text-[#E3202D]'
                        : 'text-[#16130F]/55 hover:text-[#16130F] hover:bg-[#F3F1EC]'
                    }`}
                  >
                    {speech.listening ? (
                      <PiMicrophoneFill className="w-[19px] h-[19px] animate-pulse" />
                    ) : (
                      <PiMicrophone className="w-[19px] h-[19px]" />
                    )}
                  </button>
                )}
                <button type="submit" aria-label="Build it" className="btn-hot w-[42px] h-[42px]">
                  <PiArrowRightBold className="w-[18px] h-[18px]" />
                </button>
              </div>
            </div>
          </form>

          {/* Suggestion chips */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {mode.chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="prompt-chip shrink-0"
                onClick={() => {
                  setPrompt(chip.prompt);
                  textareaRef.current?.focus();
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Horizon fade into page */}
      <div className="sky-hero-fade absolute inset-x-0 bottom-0 h-[38%] pointer-events-none" />

      <div aria-hidden className="h-10 sm:h-14" />
    </section>
  );
}
