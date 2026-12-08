import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  Check,
  ChevronDown,
  FileCode2,
  FileText,
  Hammer,
  ImagePlus,
  Infinity as InfinityIcon,
  ListChecks,
  Mic,
  Plus,
  Square,
  X,
} from 'lucide-react';
import { SiGooglegemini, SiOpenai } from 'react-icons/si';
import DevPilotLogo from './DevPilotLogo';
import { ACCEPT, MAX_FILES, prettySize, readFiles } from '../utils/attachments';
import { MODELS, MODES, loadPrefs, savePrefs } from '../utils/draft';

const MODE_ICON = { auto: InfinityIcon, plan: ListChecks, manual: Hammer };
const MODEL_SHORT = { auto: 'Auto', 'gemini-2.5-pro': '2.5 Pro', 'gemini-2.5-flash': '2.5 Flash', 'gpt-oss-120b': 'GPT-OSS' };

const PLACEHOLDERS = [
  'Build a Kanban board with drag-and-drop columns and search',
  'Recreate this screenshot as a responsive React page',
  'Make a habit tracker with streaks and a weekly chart',
  'Design a landing page for my coffee roastery in Bengaluru',
  'Create a revenue dashboard with KPI cards and charts',
];

const CHIPS = [
  { label: 'Clone a screenshot', icon: ImagePlus, prompt: 'Recreate the attached design exactly as a responsive React page.', attach: true },
  { label: 'Kanban board', prompt: 'Build a Kanban task board with To Do, In Progress and Done columns, drag-and-drop, a task modal and search' },
  { label: 'SaaS landing page', prompt: 'Build a SaaS landing page for an invoicing tool with hero, feature sections, pricing toggle and FAQ' },
  { label: 'Analytics dashboard', prompt: 'Build a SaaS revenue analytics dashboard with KPI cards, a line chart and a recent transactions table' },
  { label: 'Recipe app', prompt: 'Create a recipe app with category filters, a recipe detail view and a shopping list' },
  { label: 'REST API', prompt: 'Build a Node.js Express REST API for todos with CRUD routes and input validation' },
];

/* ------------------------------- hooks ------------------------------- */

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
        timer = setTimeout(tick, 34);
      } else {
        char -= 1;
        setText(current.slice(0, char));
        if (char === 0) {
          deleting = false;
          phrase = (phrase + 1) % phrases.length;
          timer = setTimeout(tick, 350);
          return;
        }
        timer = setTimeout(tick, 16);
      }
    };
    setText('');
    timer = setTimeout(tick, 300);
    return () => clearTimeout(timer);
  }, [phrases, active]);
  return text;
}

/** Live dictation: words appear in the box as you speak. Chrome, Edge and Safari. */
function useDictation(getText, setText) {
  const recRef = useRef(null);
  const baseRef = useRef('');
  const [listening, setListening] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [supported] = useState(() => typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));

  useEffect(() => {
    if (!listening) return undefined;
    setSeconds(0);
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [listening]);

  const stop = useCallback(() => recRef.current?.stop(), []);

  const start = useCallback(() => {
    if (!supported || recRef.current) return;
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Rec();
    rec.lang = navigator.language || 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    const base = getText();
    baseRef.current = base && !/\s$/.test(base) ? `${base} ` : base;
    let finalText = '';
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      setText(`${baseRef.current}${finalText}${interim}`.replace(/\s{2,}/g, ' '));
    };
    const end = () => {
      recRef.current = null;
      setListening(false);
    };
    rec.onend = end;
    rec.onerror = end;
    recRef.current = rec;
    setListening(true);
    rec.start();
  }, [supported, getText, setText]);

  useEffect(() => () => recRef.current?.abort(), []);
  return { supported, listening, seconds, toggle: () => (recRef.current ? stop() : start()) };
}

/* ------------------------------- menus ------------------------------- */

function Menu({ label, value, options, onChange, up, compact, renderIcon }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = options.find((o) => o.id === value) ?? options[0];

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current.label}`}
        title={current.hint}
        className={`flex items-center gap-1.5 shrink-0 whitespace-nowrap rounded-full text-[13px] font-medium text-[#16130F]/75 hover:text-[#16130F] hover:bg-[#16130F]/[0.05] transition-colors cursor-pointer ${
          open ? 'bg-[#16130F]/[0.06] text-[#16130F]' : ''
        } ${compact ? 'h-8 px-2' : 'h-9 px-3'}`}
      >
        {renderIcon(current.id, 'w-[15px] h-[15px]')}
        <span>{compact ? MODEL_SHORT[current.id] ?? current.label : current.label}</span>
        <ChevronDown className={`w-3.5 h-3.5 opacity-50 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: up ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: up ? 6 : -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute z-50 left-0 w-[290px] p-1.5 rounded-2xl bg-white ring-1 ring-black/[0.08] shadow-[0_24px_48px_-16px_rgba(22,19,15,.35),0_2px_6px_rgba(22,19,15,.06)] ${
              up ? 'bottom-full mb-2 origin-bottom-left' : 'top-full mt-2 origin-top-left'
            }`}
          >
            <li className="px-2.5 pt-1.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#16130F]/40">{label}</li>
            {options.map((o) => {
              const on = o.id === value;
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => {
                      onChange(o.id);
                      setOpen(false);
                    }}
                    className={`w-full flex items-start gap-3 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${on ? 'bg-[#F3F1EC]' : 'hover:bg-[#F7F6F2]'}`}
                  >
                    <span className="mt-0.5 grid place-items-center w-7 h-7 rounded-lg bg-white ring-1 ring-black/[0.07] text-[#16130F]/75 shrink-0">
                      {renderIcon(o.id, 'w-3.5 h-3.5')}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[13.5px] font-semibold text-[#16130F]">{o.label}</span>
                      <span className="block text-[12px] leading-snug text-[#16130F]/55">{o.hint}</span>
                    </span>
                    {on && <Check className="mt-1.5 w-4 h-4 text-[#16130F]" strokeWidth={2.4} />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

const modeIcon = (id, cls) => {
  const I = MODE_ICON[id] ?? InfinityIcon;
  return <I className={cls} strokeWidth={2} />;
};
const modelIcon = (id, cls) =>
  id === 'auto' ? (
    <DevPilotLogo className={`${cls} rounded-[4px]`} alt="" />
  ) : id.startsWith('gemini') ? (
    <SiGooglegemini className={`${cls} text-[#3C7BF6]`} />
  ) : (
    <SiOpenai className={`${cls} text-[#16130F]`} />
  );

/* ------------------------------ attachment ------------------------------ */

function AttachmentChip({ item, onRemove }) {
  if (item.kind === 'image') {
    return (
      <div className="group relative w-[68px] h-[68px] rounded-xl overflow-hidden ring-1 ring-black/[0.08] bg-[#F3F1EC] shrink-0">
        <img src={item.thumb} alt={item.name} className="w-full h-full object-cover" />
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${item.name}`}
          className="absolute top-1 right-1 grid place-items-center w-5 h-5 rounded-full bg-[#16130F]/80 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity cursor-pointer"
        >
          <X className="w-3 h-3" strokeWidth={2.6} />
        </button>
      </div>
    );
  }
  const Icon = item.kind === 'pdf' ? FileText : FileCode2;
  return (
    <div className="group relative flex items-center gap-2.5 h-[68px] pl-2.5 pr-8 rounded-xl ring-1 ring-black/[0.08] bg-[#FAF9F6] max-w-[220px] shrink-0">
      <span className={`grid place-items-center w-9 h-9 rounded-lg shrink-0 ${item.kind === 'pdf' ? 'bg-[#FDECEC] text-[#C2272F]' : 'bg-[#E9EEFF] text-[#2B5BFF]'}`}>
        <Icon className="w-[18px] h-[18px]" />
      </span>
      <span className="min-w-0">
        <span className="block text-[12.5px] font-medium text-[#16130F] truncate">{item.name}</span>
        <span className="block text-[11.5px] text-[#16130F]/45">{item.kind === 'pdf' ? 'PDF' : 'Text'} · {prettySize(item.size)}</span>
      </span>
      <button type="button" onClick={onRemove} aria-label={`Remove ${item.name}`} className="absolute top-1.5 right-1.5 grid place-items-center w-5 h-5 rounded-full text-[#16130F]/45 hover:text-[#16130F] hover:bg-black/[0.06] cursor-pointer">
        <X className="w-3 h-3" strokeWidth={2.6} />
      </button>
    </div>
  );
}

function Bars() {
  return (
    <span className="flex items-center gap-[2px] h-3.5" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="w-[2px] rounded-full bg-current dictation-bar" style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </span>
  );
}

/* ------------------------------ composer ------------------------------ */

/**
 * The prompt box: landing hero and dashboard (variant "sky") and the builder chat (variant "compact").
 * onSubmit receives { text, attachments, model, mode }.
 */
export default function PromptComposer({
  onSubmit,
  variant = 'sky',
  initialValue = '',
  initialAttachments,
  autoFocus = false,
  id = 'prompt',
  busy = false,
  streaming = false,
  onStop,
  placeholder,
  showChips = variant !== 'compact',
}) {
  const compact = variant === 'compact';
  const [prompt, setPrompt] = useState(initialValue);
  const [attachments, setAttachments] = useState(initialAttachments ?? []);
  const [prefs, setPrefs] = useState(loadPrefs);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const textareaRef = useRef(null);
  const fileRef = useRef(null);
  const promptRef = useRef(prompt);
  promptRef.current = prompt;

  const typed = useTypewriter(PLACEHOLDERS, !compact && !prompt && !focused);
  const dictation = useDictation(() => promptRef.current, setPrompt);

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
  }, [autoFocus]);
  useEffect(() => setPrompt(initialValue), [initialValue]);
  useEffect(() => {
    if (initialAttachments) setAttachments(initialAttachments);
  }, [initialAttachments]);
  useEffect(() => {
    if (!error) return undefined;
    const t = setTimeout(() => setError(''), 4000);
    return () => clearTimeout(t);
  }, [error]);

  // Grow with content.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${Math.min(el.scrollHeight, compact ? 200 : 280)}px`;
  }, [prompt, compact]);

  const updatePrefs = (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    savePrefs(next);
  };

  const addFiles = async (files) => {
    if (!files?.length) return;
    const { items, errors } = await readFiles(files, attachments.length);
    if (items.length) setAttachments((a) => [...a, ...items].slice(0, MAX_FILES));
    if (errors.length) setError(errors[0]);
  };

  const submit = () => {
    const text = prompt.trim();
    if (dictation.listening) dictation.toggle();
    if ((!text && !attachments.length) || busy || streaming) {
      textareaRef.current?.focus();
      return;
    }
    onSubmit({
      text: text || 'Recreate the attached design exactly as a responsive React page.',
      attachments,
      model: prefs.model,
      mode: prefs.mode,
    });
    if (compact) {
      setPrompt('');
      setAttachments([]);
    }
  };

  const canSend = (prompt.trim() || attachments.length) && !busy;

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        onDragEnter={(e) => {
          if (e.dataTransfer?.types?.includes('Files')) {
            e.preventDefault();
            setDragging(true);
          }
        }}
        onDragOver={(e) => e.dataTransfer?.types?.includes('Files') && e.preventDefault()}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={`composer relative text-left ${compact ? 'composer-compact' : ''} ${dragging ? 'composer-drag' : ''}`}
      >
        <input ref={fileRef} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />

        <AnimatePresence>
          {dragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-1.5 z-20 rounded-[18px] border-2 border-dashed border-[#2B5BFF]/50 bg-[#F2F5FF]/95 grid place-items-center pointer-events-none"
            >
              <span className="flex items-center gap-2 text-[14px] font-medium text-[#1F44D8]">
                <ImagePlus className="w-5 h-5" /> Drop images, PDFs or code files
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {attachments.length > 0 && (
          <div className={`flex gap-2 overflow-x-auto [scrollbar-width:none] ${compact ? 'px-3 pt-3' : 'px-4 sm:px-5 pt-4'}`}>
            {attachments.map((a) => (
              <AttachmentChip key={a.id} item={a} onRemove={() => setAttachments((list) => list.filter((x) => x.id !== a.id))} />
            ))}
          </div>
        )}

        <label htmlFor={id} className="sr-only">Describe what you want to build</label>
        <div className="relative">
          <textarea
            ref={textareaRef}
            id={id}
            rows={compact ? 1 : 2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onPaste={(e) => {
              if (e.clipboardData?.files?.length) {
                e.preventDefault();
                addFiles(e.clipboardData.files);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              } else if (e.altKey && e.code === 'KeyV' && dictation.supported) {
                e.preventDefault();
                dictation.toggle();
              }
            }}
            placeholder={compact ? placeholder ?? (streaming ? 'DevPilot is working…' : 'Ask for a change, attach a screenshot…') : focused ? 'Describe your app, or drop a screenshot to recreate…' : ''}
            className={`block w-full resize-none bg-transparent text-[#16130F] placeholder:text-[#16130F]/40 focus:outline-none ${
              compact ? 'px-4 pt-3.5 pb-1 text-[14px] leading-[1.5] min-h-[48px]' : 'px-5 sm:px-6 pt-5 pb-2 text-[16px] sm:text-[17px] leading-[1.55] min-h-[92px]'
            }`}
          />
          {!compact && !prompt && !focused && (
            <span aria-hidden="true" className="pointer-events-none absolute left-5 sm:left-6 top-5 right-6 text-[16px] sm:text-[17px] leading-[1.55] text-[#16130F]/45">
              {typed}
              <span className="type-caret inline-block w-[2px] h-[1.1em] -mb-[3px] ml-0.5 bg-[#16130F]/45" />
            </span>
          )}
        </div>

        <div className={`flex items-center gap-1 ${compact ? 'px-2 pb-2' : 'px-3 sm:px-3.5 pb-3 sm:pb-3.5'}`}>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Attach images or files"
            title="Attach images, PDFs or code (or paste / drop them)"
            className={`grid place-items-center rounded-full ring-1 ring-black/[0.09] text-[#16130F]/70 hover:text-[#16130F] hover:bg-[#16130F]/[0.04] transition-colors cursor-pointer ${compact ? 'w-8 h-8' : 'w-9 h-9'}`}
          >
            <Plus className="w-[17px] h-[17px]" strokeWidth={2.2} />
          </button>
          <Menu label="Mode" value={prefs.mode} options={MODES} onChange={(mode) => updatePrefs({ mode })} up={compact} compact={compact} renderIcon={modeIcon} />
          <Menu label="Model" value={prefs.model} options={MODELS} onChange={(model) => updatePrefs({ model })} up={compact} compact={compact} renderIcon={modelIcon} />

          <div className="ml-auto flex items-center gap-1.5">
            {dictation.listening && (
              <span className="hidden sm:flex items-center gap-2 h-8 px-2.5 rounded-full bg-[#FFECEC] text-[#D92D20] text-[12px] font-medium tabular-nums">
                <Bars /> {Math.floor(dictation.seconds / 60)}:{String(dictation.seconds % 60).padStart(2, '0')}
              </span>
            )}
            {dictation.supported && (
              <button
                type="button"
                onClick={dictation.toggle}
                aria-label={dictation.listening ? 'Stop dictation' : 'Dictate (Alt+V)'}
                aria-pressed={dictation.listening}
                title={dictation.listening ? 'Stop dictation' : 'Dictate (Alt+V)'}
                className={`grid place-items-center rounded-full transition-colors cursor-pointer ${compact ? 'w-8 h-8' : 'w-9 h-9'} ${
                  dictation.listening ? 'bg-[#D92D20] text-white' : 'text-[#16130F]/60 hover:text-[#16130F] hover:bg-[#16130F]/[0.05]'
                }`}
              >
                {dictation.listening ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-[18px] h-[18px]" />}
              </button>
            )}
            {streaming ? (
              <button type="button" onClick={onStop} aria-label="Stop generating" className={`grid place-items-center rounded-full bg-[#16130F] text-white hover:bg-black cursor-pointer ${compact ? 'w-8 h-8' : 'w-9 h-9'}`}>
                <Square className="w-3 h-3 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Send"
                disabled={!canSend}
                className={`grid place-items-center rounded-full transition-all cursor-pointer disabled:cursor-not-allowed ${compact ? 'w-8 h-8' : 'w-9 h-9'} ${
                  canSend ? 'bg-[#16130F] text-white hover:bg-black hover:scale-[1.04] shadow-[0_6px_14px_-6px_rgba(22,19,15,.6)]' : 'bg-[#16130F]/[0.12] text-white'
                }`}
              >
                {busy ? <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : <ArrowUp className="w-[18px] h-[18px]" strokeWidth={2.4} />}
              </button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className={`absolute left-4 ${compact ? 'bottom-full mb-2' : 'top-full mt-2'} text-[12.5px] font-medium text-[#B42318] bg-white rounded-lg px-2.5 py-1 ring-1 ring-[#F5333F]/20 shadow-sm`}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </form>

      {showChips && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {CHIPS.map((chip) => {
            const Icon = chip.icon;
            return (
              <button
                key={chip.label}
                type="button"
                className="prompt-chip shrink-0 gap-1.5"
                onClick={() => {
                  setPrompt(chip.prompt);
                  if (chip.attach) fileRef.current?.click();
                  else textareaRef.current?.focus();
                }}
              >
                {Icon && <Icon className="w-[15px] h-[15px] opacity-70" strokeWidth={1.9} />}
                {chip.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
