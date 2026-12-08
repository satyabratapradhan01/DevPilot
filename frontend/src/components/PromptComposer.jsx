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

/**
 * The prompt box used on the landing hero (variant "sky") and the dashboard (variant "light").
 * Same tabs, typewriter placeholder, voice input, model chip, send button and suggestion chips.
 */
export default function PromptComposer({ onSubmit, variant = 'sky', initialValue = '', autoFocus = false, id = 'prompt', busy = false }) {
  const [modeId, setModeId] = useState(MODES[0].id);
  const [prompt, setPrompt] = useState(initialValue);
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef(null);
  const sky = variant === 'sky';

  const mode = MODES.find((m) => m.id === modeId);
  const typed = useTypewriter(mode.placeholders, !prompt && !focused);
  const speech = useSpeechInput((text) => setPrompt((prev) => (prev ? `${prev.trimEnd()} ${text}` : text)));

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    setPrompt(initialValue);
  }, [initialValue]);

  const submit = (value) => {
    const text = (value ?? prompt).trim();
    if (!text || busy) {
      textareaRef.current?.focus();
      return;
    }
    onSubmit(text);
  };

  return (
    <div>
      <div role="tablist" aria-label="What do you want to build?" className={`grid grid-cols-4 sm:flex gap-1.5 mb-3 ${sky ? 'sm:justify-center' : ''}`}>
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = m.id === modeId;
          const cls = sky
            ? active
              ? 'bg-white text-[#16130F] shadow-[0_1px_3px_rgba(7,17,56,.25)]'
              : 'bg-white/12 text-white/90 hover:bg-white/20 backdrop-blur-md ring-1 ring-inset ring-white/20'
            : active
              ? 'bg-white text-[#16130F] ring-1 ring-black/[0.08] shadow-[0_1px_3px_rgba(22,19,15,.12)]'
              : 'text-[#16130F]/60 hover:text-[#16130F] hover:bg-white/70';
          return (
            <button
              key={m.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setModeId(m.id)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 h-[54px] sm:h-9 px-1 sm:px-3.5 rounded-[10px] text-[12px] sm:text-[13.5px] font-medium transition-all cursor-pointer ${cls}`}
            >
              <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#0B2E9E]' : ''}`} />
              {m.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={`prompt-card relative text-left transition-shadow ${sky ? '' : 'shadow-[0_0_0_1px_rgba(22,19,15,.07),0_1px_2px_rgba(22,19,15,.05),0_24px_50px_-24px_rgba(22,19,15,.28)] focus-within:shadow-[0_0_0_1px_rgba(22,19,15,.2),0_1px_2px_rgba(22,19,15,.05),0_24px_50px_-20px_rgba(22,19,15,.32)]'}`}
      >
        <label htmlFor={id} className="sr-only">Describe the app you want to build</label>
        <div className="relative">
          <textarea
            ref={textareaRef}
            id={id}
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={focused ? mode.placeholders[0] : ''}
            className="block w-full resize-none bg-transparent px-5 sm:px-6 pt-5 pb-1 text-[16px] sm:text-[17px] leading-[1.55] text-[#16130F] placeholder:text-[#16130F]/40 focus:outline-none min-h-[104px]"
          />
          {!prompt && !focused && (
            <span aria-hidden="true" className="pointer-events-none absolute left-5 sm:left-6 top-5 right-5 sm:right-16 text-[16px] sm:text-[17px] leading-[1.55] text-[#16130F]/55 text-left">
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
                  speech.listening ? 'bg-[#FFE9EA] text-[#E3202D]' : 'text-[#16130F]/55 hover:text-[#16130F] hover:bg-[#F3F1EC]'
                }`}
              >
                {speech.listening ? <PiMicrophoneFill className="w-[19px] h-[19px] animate-pulse" /> : <PiMicrophone className="w-[19px] h-[19px]" />}
              </button>
            )}
            <button type="submit" aria-label="Build it" disabled={busy} className="btn-hot w-[42px] h-[42px] disabled:opacity-60">
              {busy ? <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : <PiArrowRightBold className="w-[18px] h-[18px]" />}
            </button>
          </div>
        </div>
      </form>

      <div className={`mt-4 flex flex-wrap gap-2 ${sky ? 'justify-center' : ''}`}>
        {mode.chips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            className={sky ? 'prompt-chip shrink-0' : 'shrink-0 h-9 px-3.5 rounded-[10px] bg-white ring-1 ring-black/[0.07] text-[13px] font-medium text-[#16130F]/75 hover:text-[#16130F] hover:ring-black/15 hover:-translate-y-px transition'}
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
  );
}
