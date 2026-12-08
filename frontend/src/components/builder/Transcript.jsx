import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PiArrowClockwiseBold,
  PiArrowUpBold,
  PiCaretRightBold,
  PiCheckCircleFill,
  PiStopFill,
  PiWarningCircleFill,
} from 'react-icons/pi';
import DevPilotLogo from '../DevPilotLogo';
import { parseStream } from '../../utils/streamParser';

/* ----------------------------- helpers ----------------------------- */

function useNow(active) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

const secs = (ms) => `${Math.max(1, Math.round(ms / 1000))}s`;

/** Tiny markdown: paragraphs, bullet lines, **bold** and `code`. */
function Prose({ text }) {
  const blocks = text.split(/\n{2,}/);
  const inline = (s, k) =>
    s.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
      if (part.startsWith('`') && part.endsWith('`'))
        return (
          <code key={`${k}-${i}`} className="font-mono text-[12px] px-1 py-px rounded bg-[#EFEDE7] text-[#16130F]">
            {part.slice(1, -1)}
          </code>
        );
      if (part.startsWith('**') && part.endsWith('**'))
        return <strong key={`${k}-${i}`} className="font-semibold text-[#16130F]">{part.slice(2, -2)}</strong>;
      return part;
    });
  return (
    <div className="space-y-2 text-[13.5px] leading-[1.6] text-[#16130F]/85">
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*[-*]\s+/.test(l)))
          return (
            <ul key={i} className="list-disc pl-5 space-y-0.5">
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-*]\s+/, ''), `${i}-${j}`)}</li>)}
            </ul>
          );
        return <p key={i} className="whitespace-pre-line">{inline(b, i)}</p>;
      })}
    </div>
  );
}

/* ---------------------------- tool rows ---------------------------- */

function ToolRow({ action, existed, onOpen, turnDone, active }) {
  const lines = action.content ? action.content.split('\n').length : 0;
  const running = !action.complete;

  let name;
  let arg;
  let result;
  if (action.type === 'file') {
    name = existed ? 'Update' : 'Write';
    arg = action.path;
    result = running ? (
      <span>writing… {lines} lines</span>
    ) : existed ? (
      <span>{lines} lines</span>
    ) : (
      <span><span className="text-[#17784F]">+{lines}</span> lines</span>
    );
  } else {
    name = 'Bash';
    arg = action.content.split('\n')[0] || 'command';
    const cmd = action.content.trim();
    if (running) result = 'receiving…';
    else if (!turnDone) result = 'queued until files are written';
    else if (/^npm\s+run\s+(build|lint|test)\b/.test(cmd)) result = 'skipped: the live preview does not need a build';
    else if (/(^|&&\s*)(npm\s+(run\s+)?(dev|start)|npx\s+vite|vite)\b/.test(cmd) && !/install/.test(cmd)) result = 'handled by the dev server';
    else result = 'ran in the terminal';
  }

  const body = (
    <>
      <div className="flex items-start gap-2 min-w-0">
        <span
          className={`mt-[6px] w-[7px] h-[7px] rounded-full shrink-0 ${
            running ? 'bg-[#E8A200] animate-pulse' : 'bg-[#22A06B]'
          }`}
        />
        <span className="min-w-0 truncate text-[#16130F]">
          <span className="font-semibold">{name}</span>
          <span className="text-[#16130F]/55">({arg})</span>
        </span>
      </div>
      <div className="flex gap-2 pl-[3px] text-[#16130F]/50">
        <span className="select-none">⎿</span>
        <span className="truncate">{result}</span>
      </div>
    </>
  );

  const cls = `block w-full text-left font-mono text-[12px] leading-[1.6] rounded-lg -mx-1.5 px-1.5 py-0.5 transition-colors ${
    active ? 'bg-[#16130F]/[0.05]' : ''
  }`;

  return action.type === 'file' ? (
    <button type="button" onClick={() => onOpen(action.path)} className={`${cls} hover:bg-[#16130F]/[0.05]`} title={`Open ${action.path}`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/* ------------------------------ turns ------------------------------ */

function Thinking({ turn, now }) {
  const [open, setOpen] = useState(false);
  const stillThinking = turn.status === 'streaming' && !turn.firstTextAt;
  const elapsed = (turn.firstTextAt || (turn.endedAt ?? now)) - turn.startedAt;

  if (stillThinking) {
    return (
      <div>
        <div className="flex items-center gap-2 text-[13px]">
          <span className="shimmer-text font-medium">{turn.notice || 'Thinking…'}</span>
          <span className="text-[#16130F]/35 tabular-nums">{secs(elapsed)}</span>
        </div>
        {turn.thinking && (
          <p className="mt-1.5 pl-3 border-l-2 border-[#16130F]/10 text-[12.5px] leading-[1.55] text-[#16130F]/50 line-clamp-4 whitespace-pre-wrap">
            {turn.thinking.trim().split('\n').slice(-6).join('\n')}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => turn.thinking && setOpen((v) => !v)}
        className={`flex items-center gap-1.5 text-[12.5px] text-[#16130F]/45 ${turn.thinking ? 'hover:text-[#16130F]/70' : 'cursor-default'}`}
      >
        {turn.thinking && <PiCaretRightBold className={`w-3 h-3 transition-transform ${open ? 'rotate-90' : ''}`} />}
        Thought for {secs(elapsed)}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mt-1.5 pl-3 border-l-2 border-[#16130F]/10 text-[12.5px] leading-[1.55] text-[#16130F]/55 whitespace-pre-wrap"
          >
            {turn.thinking.trim()}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function AssistantTurn({ turn, knownFiles, activePath, onOpenFile, onRetry, isLast }) {
  const streaming = turn.status === 'streaming';
  const now = useNow(streaming);
  const { segments } = useMemo(() => parseStream(turn.raw), [turn.raw]);
  const fileCount = segments.filter((s) => s.kind === 'action' && s.type === 'file').length;
  const elapsed = (turn.endedAt ?? now) - turn.startedAt;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <DevPilotLogo className="w-[18px] h-[18px]" alt="" />
        <span className="text-[12.5px] font-semibold text-[#16130F]">DevPilot</span>
        {turn.provider && (
          <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded-md bg-[#EFEDE7] text-[#16130F]/55">{turn.provider}</span>
        )}
      </div>

      <Thinking turn={turn} now={now} />

      {segments.map((s, i) =>
        s.kind === 'text' ? (
          <Prose key={i} text={s.text} />
        ) : (
          <ToolRow
            key={i}
            action={s}
            existed={s.type === 'file' && knownFiles.has(s.path)}
            onOpen={onOpenFile}
            turnDone={!streaming}
            active={s.type === 'file' && s.path === activePath}
          />
        ),
      )}

      {streaming && turn.firstTextAt && (
        <div className="flex items-center gap-2 text-[12px] text-[#16130F]/40">
          <span className="w-3 h-3 rounded-full border-[1.5px] border-[#16130F]/15 border-t-[#16130F]/60 animate-spin" />
          <span className="tabular-nums">{secs(elapsed)}</span>
          {turn.tokens ? <span className="tabular-nums">· {turn.tokens.toLocaleString()} tokens</span> : null}
        </div>
      )}

      {turn.status === 'done' && (
        <div className="flex items-center gap-1.5 text-[12px] text-[#16130F]/45">
          <PiCheckCircleFill className="w-3.5 h-3.5 text-[#22A06B]" />
          Done in {secs(elapsed)}
          {fileCount > 0 && <> · {fileCount} {fileCount === 1 ? 'file' : 'files'}</>}
          {turn.tokens ? <> · {turn.tokens.toLocaleString()} tokens</> : null}
        </div>
      )}

      {turn.status === 'stopped' && (
        <div className="flex items-center gap-2 text-[12px] text-[#16130F]/50">
          <PiStopFill className="w-3 h-3" /> Stopped after {secs(elapsed)}
          {isLast && (
            <button type="button" onClick={onRetry} className="ml-1 font-medium text-[#16130F] underline underline-offset-2">
              Run again
            </button>
          )}
        </div>
      )}

      {turn.status === 'error' && (
        <div className="rounded-xl bg-[#FDECEC] ring-1 ring-[#F5333F]/20 px-3 py-2.5 text-[12.5px] text-[#9B1C1C]">
          <div className="flex items-start gap-2">
            <PiWarningCircleFill className="w-4 h-4 shrink-0 mt-px" />
            <span>{turn.error || 'Generation failed.'}</span>
          </div>
          {isLast && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-white ring-1 ring-black/10 font-medium text-[#16130F]"
            >
              <PiArrowClockwiseBold className="w-3.5 h-3.5" /> Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ----------------------------- composer ----------------------------- */

function Composer({ onSend, onStop, streaming }) {
  const [value, setValue] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const submit = () => {
    const text = value.trim();
    if (!text || streaming) return;
    onSend(text);
    setValue('');
  };

  return (
    <div className="rounded-2xl bg-white ring-1 ring-black/10 shadow-[0_1px_2px_rgba(22,19,15,.05),0_8px_24px_-12px_rgba(22,19,15,.12)] focus-within:ring-[#16130F]/30 transition-shadow">
      <label htmlFor="builder-composer" className="sr-only">Ask DevPilot for a change</label>
      <textarea
        id="builder-composer"
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={streaming ? 'DevPilot is working…' : 'Ask for a change, a fix or a new feature…'}
        className="block w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-[13.5px] leading-[1.5] text-[#16130F] placeholder:text-[#16130F]/40 outline-none"
      />
      <div className="flex items-center justify-between px-3 pb-3 pt-1">
        <span className="text-[11px] text-[#16130F]/35">
          <kbd className="font-sans">Enter</kbd> to send · <kbd className="font-sans">Shift+Enter</kbd> new line
        </span>
        {streaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop generating"
            className="grid place-items-center w-8 h-8 rounded-[10px] bg-[#16130F] text-white hover:bg-black transition-colors"
          >
            <PiStopFill className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={!value.trim()}
            aria-label="Send"
            className="btn-hot w-8 h-8 rounded-[10px] disabled:opacity-40 disabled:pointer-events-none"
          >
            <PiArrowUpBold className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

/* ----------------------------- transcript ----------------------------- */

export default function Transcript({ turns, knownFilesBefore, activePath, onOpenFile, onSend, onStop, onRetry, streaming, emptyHint }) {
  const scrollRef = useRef(null);
  const stickRef = useRef(true);

  const last = turns[turns.length - 1];
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [turns.length, last?.raw, last?.thinking, last?.status]);

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#FBFAF7]">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-5 space-y-6 [scrollbar-width:thin]"
      >
        {turns.length === 0 && emptyHint}
        {turns.map((turn, i) =>
          turn.role === 'user' ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[88%] rounded-2xl rounded-br-md bg-[#16130F] px-3.5 py-2.5 text-[13.5px] leading-[1.5] text-white whitespace-pre-wrap">
                {turn.content}
              </div>
            </div>
          ) : (
            <AssistantTurn
              key={turn.id}
              turn={turn}
              knownFiles={knownFilesBefore[turn.id] || new Set()}
              activePath={activePath}
              onOpenFile={onOpenFile}
              onRetry={onRetry}
              isLast={i === turns.length - 1}
            />
          ),
        )}
      </div>
      <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-1">
        <Composer onSend={onSend} onStop={onStop} streaming={streaming} />
      </div>
    </div>
  );
}
