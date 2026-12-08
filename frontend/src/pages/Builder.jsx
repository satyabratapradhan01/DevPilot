import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  PiCaretLeftBold,
  PiChatCircleTextBold,
  PiCodeBold,
  PiMonitorPlayBold,
  PiStopFill,
  PiTerminalWindowBold,
} from 'react-icons/pi';

import { ApiContext } from '../context/ApiContext';
import { useWebContainer } from '../hooks/useWebContainer';
import { useRuntime } from '../hooks/useRuntime';
import { apiError } from '../utils/apiError';
import { loadProject, newProjectId, saveProject } from '../utils/projects';
import { commandsFrom, parseStream, readEventStream } from '../utils/streamParser';
import DevPilotLogo from '../components/DevPilotLogo';
import Transcript from '../components/builder/Transcript';
import { CodePane, Explorer, PreviewPane, Terminal } from '../components/builder/Workspace';

/** Complete file actions only, so a stopped stream never writes half a file. */
function completedFiles(raw) {
  const out = {};
  for (const s of parseStream(raw).segments) {
    if (s.kind === 'action' && s.type === 'file' && s.path && s.complete) out[s.path] = s.content;
  }
  return out;
}

function liveFiles(raw) {
  const out = {};
  let writing = null;
  for (const s of parseStream(raw).segments) {
    if (s.kind === 'action' && s.type === 'file' && s.path) {
      out[s.path] = s.content;
      if (!s.complete) writing = s.path;
    }
  }
  return { files: out, writing };
}

const PREFERRED = ['src/App.tsx', 'src/App.jsx', 'index.js', 'server.js', 'src/index.ts'];

export default function Builder() {
  const location = useLocation();
  const navigate = useNavigate();
  const { backendUrl } = useContext(ApiContext);
  const webcontainer = useWebContainer();
  const runtime = useRuntime(webcontainer);

  const initial = useMemo(() => {
    const q = new URLSearchParams(location.search);
    const fromQuery = q.get('prompt');
    const projectId = q.get('project');
    return location.state || (projectId ? { projectId } : fromQuery ? { prompt: fromQuery } : {});
  }, [location.state, location.search]);

  const [turns, setTurns] = useState([]);
  const [committed, setCommitted] = useState({});
  const [streaming, setStreaming] = useState(false);
  const [knownBefore, setKnownBefore] = useState({});
  const [changed, setChanged] = useState(() => new Set());

  const [selected, setSelected] = useState(null);
  const [openTabs, setOpenTabs] = useState([]);
  const [follow, setFollow] = useState(true);
  const [view, setView] = useState('code');
  const [mobilePanel, setMobilePanel] = useState('chat');
  const [showTerminal, setShowTerminal] = useState(true);

  const committedRef = useRef({});
  const llmRef = useRef([]);
  const lastRunRef = useRef(null);
  const editedRef = useRef(new Set());
  const abortRef = useRef(null);
  const startedRef = useRef(false);
  const unmountTimer = useRef(null);
  const autoPreviewRef = useRef(false);
  const projectIdRef = useRef(null);

  /* ---------------------------- derived state ---------------------------- */

  const lastTurn = turns[turns.length - 1];
  const live = useMemo(
    () => (lastTurn?.role === 'assistant' && lastTurn.status === 'streaming' ? liveFiles(lastTurn.raw) : { files: {}, writing: null }),
    [lastTurn],
  );
  const files = useMemo(() => ({ ...committed, ...live.files }), [committed, live.files]);
  const writing = live.writing;

  const title = useMemo(() => {
    for (let i = turns.length - 1; i >= 0; i--) {
      if (turns[i].role === 'assistant') {
        const t = parseStream(turns[i].raw).title;
        if (t) return t;
      }
    }
    return turns.find((t) => t.role === 'user')?.content || 'New project';
  }, [turns]);

  /* ------------------------------- files ------------------------------- */

  const openFile = useCallback((path, { manual = true } = {}) => {
    if (!path) return;
    setSelected(path);
    setOpenTabs((tabs) => (tabs.includes(path) ? tabs : [...tabs, path].slice(-8)));
    if (manual) {
      setFollow(false);
      setView('code');
      setMobilePanel('code');
    }
  }, []);

  const closeTab = (path) => {
    setOpenTabs((tabs) => {
      const next = tabs.filter((t) => t !== path);
      if (selected === path) setSelected(next[next.length - 1] ?? null);
      return next;
    });
  };

  // Follow the file being written, like watching over the agent's shoulder.
  useEffect(() => {
    if (follow && writing) openFile(writing, { manual: false });
  }, [follow, writing, openFile]);

  // Open a sensible file once something exists.
  useEffect(() => {
    if (selected) return;
    const first = PREFERRED.find((p) => files[p]) || Object.keys(files)[0];
    if (first) openFile(first, { manual: false });
  }, [files, selected, openFile]);

  // Jump to the preview the first time the app is running.
  useEffect(() => {
    if (runtime.phase === 'ready' && !autoPreviewRef.current) {
      autoPreviewRef.current = true;
      setView('preview');
    }
  }, [runtime.phase]);

  const handleEdit = (path, value) => {
    const next = { ...committedRef.current, [path]: value };
    committedRef.current = next;
    setCommitted(next);
    editedRef.current.add(path);
    runtime.writeFile(path, value);
  };

  /* ------------------------------ generation ------------------------------ */

  const patchTurn = useCallback((id, obj) => {
    setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...(typeof obj === 'function' ? obj(t) : obj) } : t)));
  }, []);

  /**
   * Runs one assistant turn. `getHistory` may be async (the first turn picks a
   * template before generating).
   */
  const runTurn = useCallback(
    async (getHistory, display) => {
      const id = `turn-${Date.now()}`;
      setKnownBefore((k) => ({ ...k, [id]: new Set(Object.keys(committedRef.current)) }));
      setTurns((ts) => [
        ...ts,
        ...(display ? [{ role: 'user', content: display }] : []),
        { role: 'assistant', id, raw: '', thinking: '', status: 'streaming', startedAt: Date.now() },
      ]);
      setStreaming(true);
      setFollow(true);
      setChanged(new Set());

      const ctrl = new AbortController();
      abortRef.current = ctrl;

      let raw = '';
      let thinking = '';
      let frame = 0;
      let streamError = '';
      let history = null;
      const flush = () => {
        frame = 0;
        patchTurn(id, { raw, thinking });
      };
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(flush);
      };

      try {
        history = await getHistory(id);
        lastRunRef.current = { getHistory: () => history };

        const res = await fetch(`${backendUrl}/chat/stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history }),
          signal: ctrl.signal,
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.message || `The server responded with ${res.status}.`);
        }

        await readEventStream(res, (e) => {
          if (e.type === 'text') {
            if (!raw) patchTurn(id, { firstTextAt: Date.now(), notice: undefined });
            raw += e.text;
            schedule();
          } else if (e.type === 'thinking') {
            thinking += e.text;
            schedule();
          } else if (e.type === 'provider') patchTurn(id, { provider: e.name });
          else if (e.type === 'status') patchTurn(id, { notice: e.message });
          else if (e.type === 'usage') patchTurn(id, { tokens: e.outputTokens });
          else if (e.type === 'error') streamError = e.message;
        });

        if (frame) cancelAnimationFrame(frame);
        flush();
        if (!raw && !streamError) streamError = 'The model returned an empty response.';
        patchTurn(id, { status: streamError ? 'error' : 'done', error: streamError, endedAt: Date.now() });
      } catch (err) {
        if (frame) cancelAnimationFrame(frame);
        flush();
        patchTurn(
          id,
          ctrl.signal.aborted
            ? { status: 'stopped', endedAt: Date.now() }
            : { status: 'error', error: apiError(err, 'Generation failed.'), endedAt: Date.now() },
        );
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }

      if (!raw || !history) return;

      llmRef.current = [...history, { role: 'assistant', content: raw }];
      editedRef.current = new Set();
      const turnFiles = completedFiles(raw);
      const next = { ...committedRef.current, ...turnFiles };
      committedRef.current = next;
      setCommitted(next);
      setChanged(new Set(Object.keys(turnFiles)));
      if (Object.keys(turnFiles).length) runtime.sync(next, commandsFrom(raw));
    },
    [backendUrl, patchTurn, runtime],
  );

  /** First message of a project: pick React or Node, then build. */
  const startProject = useCallback(
    (prompt, preset) =>
      runTurn(async (id) => {
        let prompts = preset?.prompts;
        let uiPrompts = preset?.uiPrompts;
        if (!prompts) {
          patchTurn(id, { notice: 'Picking the right stack…' });
          const res = await axios.post(`${backendUrl}/template`, { prompt });
          ({ prompts, uiPrompts } = res.data);
          patchTurn(id, { notice: undefined });
        }
        if (!projectIdRef.current) {
          projectIdRef.current = newProjectId();
          navigate(`/editor?project=${projectIdRef.current}`, { replace: true });
        }
        const base = uiPrompts?.[0] ? completedFiles(uiPrompts[0]) : {};
        committedRef.current = { ...base, ...committedRef.current };
        setCommitted(committedRef.current);
        return [...prompts.map((content) => ({ role: 'user', content })), { role: 'user', content: prompt }];
      }, prompt),
    [backendUrl, patchTurn, runTurn, navigate],
  );

  const send = useCallback(
    (text) => {
      if (streaming) return;
      if (!llmRef.current.length) {
        startProject(text);
        return;
      }
      let content = text;
      if (editedRef.current.size) {
        const notes = [...editedRef.current]
          .map((p) => `<file path="${p}">\n${committedRef.current[p] ?? ''}\n</file>`)
          .join('\n');
        content += `\n\nNote: I edited these files by hand. Use these latest contents as the starting point:\n${notes}`;
      }
      const history = [...llmRef.current, { role: 'user', content }];
      runTurn(() => history, text);
    },
    [streaming, startProject, runTurn],
  );

  const retry = useCallback(() => {
    const last = lastRunRef.current;
    setTurns((ts) => (ts[ts.length - 1]?.role === 'assistant' ? ts.slice(0, -1) : ts));
    if (last) runTurn(last.getHistory, null);
    else {
      const firstUser = turns.find((t) => t.role === 'user');
      if (firstUser) {
        setTurns([]);
        startProject(firstUser.content);
      }
    }
  }, [runTurn, startProject, turns]);

  const stop = () => abortRef.current?.abort();

  // Kick off the build that the dashboard asked for (once, StrictMode-safe).
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const saved = initial.projectId ? loadProject(initial.projectId) : null;
    if (saved) {
      projectIdRef.current = saved.id;
      committedRef.current = saved.files || {};
      setCommitted(committedRef.current);
      llmRef.current = saved.llm || [];
      setTurns((saved.turns || []).map((t) => (t.status === 'streaming' ? { ...t, status: 'stopped' } : t)));
      if (Object.keys(committedRef.current).length) runtime.sync(committedRef.current, []);
    } else if (initial.chatResponse && initial.llmMessages?.length) {
      // Older navigation shape: a finished response was passed in.
      const raw = initial.chatResponse;
      const base = initial.uiPrompts?.[0] ? completedFiles(initial.uiPrompts[0]) : {};
      const next = { ...base, ...completedFiles(raw) };
      committedRef.current = next;
      setCommitted(next);
      llmRef.current = initial.llmMessages;
      setTurns([
        { role: 'user', content: initial.prompt },
        { role: 'assistant', id: 'turn-0', raw, thinking: '', status: 'done', startedAt: Date.now(), endedAt: Date.now() },
      ]);
      runtime.sync(next, commandsFrom(raw));
    } else if (initial.prompt) {
      startProject(initial.prompt, initial.prompts ? { prompts: initial.prompts, uiPrompts: initial.uiPrompts } : null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Late-booting WebContainer: replay the latest files into it.
  useEffect(() => {
    if (webcontainer && !runtime.started.current && !streaming && Object.keys(committedRef.current).length && (llmRef.current.length || projectIdRef.current)) {
      const lastRaw = llmRef.current[llmRef.current.length - 1]?.content || '';
      runtime.sync(committedRef.current, commandsFrom(lastRaw));
    }
  }, [webcontainer, streaming, runtime]);

  // Save to this browser whenever a turn settles or a file is edited.
  useEffect(() => {
    if (streaming || !projectIdRef.current || !turns.length) return undefined;
    const id = setTimeout(() => {
      saveProject({
        id: projectIdRef.current,
        title,
        prompt: turns.find((t) => t.role === 'user')?.content || '',
        files: committedRef.current,
        llm: llmRef.current,
        turns: turns.map((t) => (t.role === 'assistant' ? { ...t, thinking: (t.thinking || '').slice(-4000) } : t)),
      });
    }, 600);
    return () => clearTimeout(id);
  }, [turns, committed, streaming, title]);

  // Abort an in-flight stream when leaving the page (but survive StrictMode's remount).
  useEffect(() => {
    clearTimeout(unmountTimer.current);
    return () => {
      unmountTimer.current = setTimeout(() => abortRef.current?.abort(), 0);
    };
  }, []);

  /* --------------------------------- UI --------------------------------- */

  const status = streaming
    ? writing
      ? { tone: 'amber', label: `Writing ${writing.split('/').pop()}` }
      : { tone: 'amber', label: 'Thinking' }
    : {
        idle: { tone: 'grey', label: Object.keys(committed).length ? 'Waiting for runtime' : 'Ready' },
        mounting: { tone: 'amber', label: 'Writing files' },
        installing: { tone: 'amber', label: 'Installing packages' },
        starting: { tone: 'amber', label: 'Starting server' },
        ready: { tone: 'green', label: 'Running' },
        error: { tone: 'red', label: 'Needs a fix' },
      }[runtime.phase];

  const toneCls = {
    amber: 'text-[#9A6B00] bg-[#FFF6DB]',
    green: 'text-[#17784F] bg-[#E7F6EE]',
    red: 'text-[#B42318] bg-[#FDECEC]',
    grey: 'text-[#16130F]/55 bg-[#EFEDE7]',
  }[status.tone];
  const dotCls = { amber: 'bg-[#E8A200] animate-pulse', green: 'bg-[#22A06B]', red: 'bg-[#F5333F]', grey: 'bg-[#16130F]/30' }[status.tone];

  const emptyHint = (
    <div className="h-full grid place-items-center text-center px-4">
      <div>
        <DevPilotLogo className="w-10 h-10 mx-auto" alt="" />
        <h2 className="mt-4 font-display text-[26px] leading-tight text-[#16130F]">What should we build?</h2>
        <p className="mt-2 text-[13.5px] text-[#16130F]/55 max-w-[280px] mx-auto">
          Describe an app below. DevPilot plans it, writes the files and runs it here.
        </p>
      </div>
    </div>
  );

  const lastLog = runtime.logs[runtime.logs.length - 1]?.text;

  return (
    <div className="h-[100dvh] flex flex-col bg-[#F7F6F2] text-[#16130F] overflow-hidden">
      {/* Header */}
      <header className="h-12 shrink-0 flex items-center gap-2 px-2 sm:px-3 bg-white border-b border-black/[0.07]">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          aria-label="Back to dashboard"
          className="grid place-items-center w-8 h-8 rounded-lg text-[#16130F]/55 hover:text-[#16130F] hover:bg-black/[0.04]"
        >
          <PiCaretLeftBold className="w-4 h-4" />
        </button>
        <DevPilotLogo className="w-7 h-7 shrink-0" alt="DevPilot" />
        <span className="min-w-0 truncate text-[13.5px] font-semibold max-w-[38vw] lg:max-w-[340px]" title={title}>
          {title}
        </span>
        <span className={`hidden sm:inline-flex items-center gap-1.5 h-6 px-2 rounded-full text-[11.5px] font-medium shrink-0 ${toneCls}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
          {status.label}
        </span>

        <div role="tablist" aria-label="Workspace view" className="hidden lg:flex mx-auto items-center gap-1 p-1 rounded-lg bg-[#F3F1EC] text-[12.5px] font-medium">
          {[
            { id: 'code', label: 'Code', icon: PiCodeBold },
            { id: 'preview', label: 'Preview', icon: PiMonitorPlayBold },
          ].map((v) => {
            const Icon = v.icon;
            const on = view === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setView(v.id)}
                className={`flex items-center gap-1.5 h-7 px-3 rounded-md transition ${
                  on ? 'bg-white text-[#16130F] shadow-[0_1px_2px_rgba(22,19,15,.12)]' : 'text-[#16130F]/55 hover:text-[#16130F]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {v.label}
              </button>
            );
          })}
        </div>

        <div className="ml-auto lg:ml-0 flex items-center gap-1.5">
          {streaming && (
            <button
              type="button"
              onClick={stop}
              className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#16130F] text-white text-[12.5px] font-medium hover:bg-black"
            >
              <PiStopFill className="w-3 h-3" /> Stop
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowTerminal((v) => !v)}
            aria-pressed={showTerminal}
            aria-label="Toggle terminal"
            className={`hidden lg:grid place-items-center w-8 h-8 rounded-lg transition-colors ${
              showTerminal ? 'bg-[#16130F]/[0.07] text-[#16130F]' : 'text-[#16130F]/50 hover:bg-black/[0.04]'
            }`}
          >
            <PiTerminalWindowBold className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile panel switcher */}
      <div className="lg:hidden shrink-0 grid grid-cols-3 gap-1 p-1.5 bg-white border-b border-black/[0.07]">
        {[
          { id: 'chat', label: 'Chat', icon: PiChatCircleTextBold },
          { id: 'code', label: 'Code', icon: PiCodeBold },
          { id: 'preview', label: 'Preview', icon: PiMonitorPlayBold },
        ].map((p) => {
          const Icon = p.icon;
          const on = mobilePanel === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setMobilePanel(p.id)}
              className={`flex items-center justify-center gap-1.5 h-8 rounded-lg text-[12.5px] font-medium ${
                on ? 'bg-[#16130F] text-white' : 'text-[#16130F]/60 bg-[#F3F1EC]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {p.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 flex">
        {/* Agent transcript */}
        <section
          aria-label="DevPilot conversation"
          className={`${mobilePanel === 'chat' ? 'flex' : 'hidden'} lg:flex w-full lg:w-[400px] xl:w-[430px] shrink-0 flex-col min-h-0 border-r border-black/[0.07]`}
        >
          <Transcript
            turns={turns}
            knownFilesBefore={knownBefore}
            activePath={selected}
            onOpenFile={(p) => openFile(p)}
            onSend={send}
            onStop={stop}
            onRetry={retry}
            streaming={streaming}
            emptyHint={emptyHint}
          />
        </section>

        {/* Workspace */}
        <main
          aria-label="Code and preview"
          className={`${mobilePanel === 'chat' ? 'hidden' : 'flex'} lg:flex flex-1 min-w-0 min-h-0 flex-col bg-[#1A1B1F]`}
        >
          <div className="flex-1 min-h-0 flex">
            <div
              className={`${
                mobilePanel === 'code' ? 'flex' : 'hidden'
              } ${view === 'code' ? 'lg:flex' : 'lg:hidden'} flex-1 min-w-0 min-h-0 flex-col md:flex-row`}
            >
              <div className="h-40 md:h-auto md:w-[220px] shrink-0 border-b md:border-b-0 md:border-r border-white/[0.06]">
                <Explorer files={files} selected={selected} writing={writing} changed={changed} onOpen={(p) => openFile(p)} />
              </div>
              <CodePane
                files={files}
                openTabs={openTabs}
                selected={selected}
                writing={writing}
                onOpen={(p) => openFile(p)}
                onClose={closeTab}
                onChange={handleEdit}
                readOnly={streaming}
              />
            </div>
            <div
              className={`${mobilePanel === 'preview' ? 'flex' : 'hidden'} ${view === 'preview' ? 'lg:flex' : 'lg:hidden'} flex-1 min-w-0 min-h-0`}
            >
              <PreviewPane phase={runtime.phase} url={runtime.url} error={runtime.error} generating={streaming} lastLog={lastLog} />
            </div>
          </div>
          {showTerminal && (
            <div className="hidden lg:block h-[190px] shrink-0">
              <Terminal logs={runtime.logs} onClear={runtime.clearLogs} onClose={() => setShowTerminal(false)} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
