import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'motion/react';
import { ChevronLeft, Code2, Eye, MessageSquare, PanelLeftClose, PanelLeftOpen, Square, TerminalSquare } from 'lucide-react';

import { ApiContext } from '../context/ApiContext';
import { useWebContainer } from '../hooks/useWebContainer';
import { useRuntime } from '../hooks/useRuntime';
import { apiError } from '../utils/apiError';
import { loadProject, newProjectId, saveProject, saveThumb } from '../utils/projects';
import { commandsFrom, parseStream, readEventStream } from '../utils/streamParser';
import { composeMessage } from '../utils/attachments';
import { clearLaunch, loadPrefs, peekLaunch } from '../utils/draft';
import DevPilotLogo from '../components/DevPilotLogo';
import Transcript from '../components/builder/Transcript';
import { CodePane, Explorer, PreviewPane, Terminal } from '../components/builder/Workspace';
import { ExportButton, GitHubButton, PublishButton } from '../components/builder/Ship';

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

// Lines in the dev-server log that mean the preview is broken.
const RUNTIME_ERROR = /(Internal server error|Failed to resolve import|Failed to load url|SyntaxError|ReferenceError|TypeError:|does not provide an export named|Module not found|Cannot find module|Transform failed|npm ERR!|ERR_)/i;
const MAX_AUTO_FIXES = 2;

/** Attachments as the API wants them: stored files by key, otherwise inline bytes. */
const apiAttachments = (files) => files.map(({ name, mimeType, key, data }) => (key ? { name, mimeType, key } : { name, mimeType, data }));

/** History safe for localStorage: attachment bytes dropped (R2 keys kept). */
const storableLlm = (llm) => llm.map((m) => (m.attachments ? { ...m, attachments: m.attachments.filter((a) => a.key).map(({ name, mimeType, key }) => ({ name, mimeType, key })) } : m));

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
    return location.state || (projectId ? { projectId } : peekLaunch() || (fromQuery ? { prompt: fromQuery } : {}));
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
  const [showChat, setShowChat] = useState(true);
  const [showExplorer, setShowExplorer] = useState(true);
  const [showTerminal, setShowTerminal] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const committedRef = useRef({});
  const llmRef = useRef([]);
  const lastRunRef = useRef(null);
  const editedRef = useRef(new Set());
  const abortRef = useRef(null);
  const startedRef = useRef(false);
  const unmountTimer = useRef(null);
  const autoPreviewRef = useRef(false);
  const projectIdRef = useRef(null);
  const autoFixRef = useRef({ armedAfter: null, count: 0, logFrom: 0 });
  const logIdRef = useRef(-1);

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

  // Esc leaves full screen.
  useEffect(() => {
    if (!fullscreen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setFullscreen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);
  const toggleFullscreen = useCallback(() => setFullscreen((f) => !f), []);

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
    async (getHistory, display, opts = {}) => {
      const id = `turn-${Date.now()}`;
      const mode = opts.mode || 'auto';
      const model = opts.model || 'auto';
      setKnownBefore((k) => ({ ...k, [id]: new Set(Object.keys(committedRef.current)) }));
      setTurns((ts) => [
        ...ts,
        ...(display ? [{ role: 'user', ...display }] : []),
        { role: 'assistant', id, raw: '', thinking: '', plan: '', phases: {}, checks: [], mode, auto: opts.auto, status: 'streaming', startedAt: Date.now() },
      ]);
      setStreaming(true);
      setFollow(true);
      setChanged(new Set());

      const ctrl = new AbortController();
      abortRef.current = ctrl;

      let raw = '';
      let thinking = '';
      let plan = '';
      let phases = {};
      let checks = [];
      let frame = 0;
      let streamError = '';
      let history = null;
      const flush = () => {
        frame = 0;
        patchTurn(id, { raw, thinking, plan, phases, checks });
      };
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(flush);
      };

      try {
        history = await getHistory(id);

        // Store image/PDF attachments in R2 so the project can be reopened later.
        const lastUser = history[history.length - 1];
        if (lastUser?.attachments?.some((a) => !a.key)) {
          patchTurn(id, { notice: 'Uploading attachments…' });
          const token = localStorage.getItem('token');
          const stored = await Promise.all(
            lastUser.attachments.map(async (a) => {
              if (a.key) return a;
              try {
                const r = await fetch(`${backendUrl}/api/uploads`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                  body: JSON.stringify({ name: a.name, mimeType: a.mimeType, data: a.data }),
                  signal: ctrl.signal,
                });
                if (!r.ok) return a;
                const { key } = await r.json();
                return { name: a.name, mimeType: a.mimeType, key };
              } catch {
                return a; // send inline instead
              }
            }),
          );
          history = [...history.slice(0, -1), { ...lastUser, attachments: stored }];
          patchTurn(id, { notice: undefined });
        }
        const sent = history;
        lastRunRef.current = { getHistory: () => sent, opts };

        const res = await fetch(`${backendUrl}/chat/stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: history.map((m) => (m.attachments ? { ...m, attachments: apiAttachments(m.attachments) } : m)),
            mode,
            model,
            plan: opts.plan,
            files: Object.keys(committedRef.current),
            packageJson: committedRef.current['package.json'],
            // Follow-ups work from the files as they are now, hand edits included.
            snapshot: history.some((m) => m.role === 'assistant') ? committedRef.current : undefined,
          }),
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
          } else if (e.type === 'plan') {
            plan += e.text;
            schedule();
          } else if (e.type === 'phase') {
            phases = { ...phases, [e.phase]: { state: e.state, detail: e.detail } };
            schedule();
          } else if (e.type === 'check') {
            checks = [...checks, e];
            schedule();
          } else if (e.type === 'provider') patchTurn(id, { provider: e.name });
          else if (e.type === 'status') patchTurn(id, { notice: e.message });
          else if (e.type === 'usage') patchTurn(id, { tokens: e.outputTokens });
          else if (e.type === 'error') streamError = e.message;
        });

        if (frame) cancelAnimationFrame(frame);
        flush();
        if (!raw && !plan && !streamError) streamError = 'The model returned an empty response.';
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

      if (!history || (!raw && !plan)) return;

      // Plan mode: keep the plan in the history so "Build this plan" has context.
      llmRef.current = [...history, { role: 'assistant', content: raw || `Here is the plan I propose:\n\n${plan}` }];
      if (!raw) return;
      if (mode === 'auto' && !ctrl.signal.aborted) {
        autoFixRef.current.armedAfter = Date.now();
        autoFixRef.current.logFrom = logIdRef.current + 1;
      }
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
    (draft, preset) => {
      const { content, files: attached } = composeMessage(draft.text, draft.attachments);
      const display = { content: draft.text, attachments: (draft.attachments || []).map(({ name, kind, thumb }) => ({ name, kind, thumb })) };
      return runTurn(async (id) => {
        let prompts = preset?.prompts;
        let uiPrompts = preset?.uiPrompts;
        if (!prompts) {
          patchTurn(id, { notice: 'Picking the right stack…' });
          const res = await axios.post(`${backendUrl}/template`, { prompt: draft.text });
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
        const user = { role: 'user', content };
        if (attached.length) user.attachments = attached;
        return [...prompts.map((c) => ({ role: 'user', content: c })), user];
      }, display, { mode: draft.mode, model: draft.model });
    },
    [backendUrl, patchTurn, runTurn, navigate],
  );

  /** input: a string, or the composer's { text, attachments, model, mode }, optionally with plan / auto. */
  const send = useCallback(
    (input) => {
      if (streaming) return;
      const draft = typeof input === 'string' ? { text: input, attachments: [] } : input;
      if (!llmRef.current.length) {
        startProject(draft);
        return;
      }
      const composed = composeMessage(draft.text, draft.attachments);
      let content = composed.content;
      // The full current project travels as a snapshot; just flag the hand edits.
      if (editedRef.current.size) content += `\n\nNote: I edited these files by hand since your last reply: ${[...editedRef.current].join(', ')}. Keep my edits.`;
      const user = { role: 'user', content };
      if (composed.files.length) user.attachments = composed.files;
      const history = [...llmRef.current, user];
      if (!draft.auto) autoFixRef.current.count = 0;
      runTurn(
        () => history,
        { content: draft.display ?? draft.text, auto: draft.auto, attachments: (draft.attachments || []).map(({ name, kind, thumb }) => ({ name, kind, thumb })) },
        { mode: draft.mode, model: draft.model, plan: draft.plan, auto: draft.auto },
      );
    },
    [streaming, startProject, runTurn],
  );

  /** Plan mode's "Build this plan". */
  const approvePlan = useCallback(
    (plan) => send({ text: 'The plan looks good. Build it.', display: 'Build this plan', mode: 'auto', model: loadPrefs().model, plan }),
    [send],
  );

  useEffect(() => {
    logIdRef.current = runtime.logs[runtime.logs.length - 1]?.id ?? -1;
  }, [runtime.logs]);

  // Rebuild step: after an Auto build, watch the dev server for errors and send them back to be fixed.
  useEffect(() => {
    const fix = autoFixRef.current;
    if (!fix.armedAfter || streaming) return;
    if (Date.now() - fix.armedAfter > 60000) {
      fix.armedAfter = null;
      return;
    }
    const recent = runtime.logs.filter((l) => l.id >= (fix.logFrom ?? 0));
    const bad = recent.filter((l) => l.kind === 'err' || RUNTIME_ERROR.test(l.text));
    const failed = runtime.phase === 'error' || bad.length > 0;
    if (!failed) return;
    fix.armedAfter = null;
    if (fix.count >= MAX_AUTO_FIXES) return;
    fix.count += 1;
    const tail = (bad.length ? bad : recent).slice(-12).map((l) => l.text).join('\n');
    send({
      text: `The live preview failed after your last change. Fix the cause without changing the design.\n\nError output:\n${tail || runtime.error}`,
      display: 'Preview error found, fixing it',
      auto: true,
      mode: 'auto',
      plan: '**Goal**: fix the preview error shown in the message without changing the design.\n**Checks**: the dev server starts and the page renders without errors.',
    });
  }, [runtime.logs, runtime.phase, runtime.error, streaming, send]);

  const retry = useCallback(() => {
    const last = lastRunRef.current;
    setTurns((ts) => (ts[ts.length - 1]?.role === 'assistant' ? ts.slice(0, -1) : ts));
    if (last) runTurn(last.getHistory, null, last.opts);
    else {
      const firstUser = turns.find((t) => t.role === 'user');
      if (firstUser) {
        setTurns([]);
        startProject({ text: firstUser.content, attachments: [] });
      }
    }
  }, [runTurn, startProject, turns]);

  const stop = () => abortRef.current?.abort();

  // Kick off the build that the dashboard asked for (once, StrictMode-safe).
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    clearLaunch();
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
    } else if (initial.prompt || initial.attachments?.length) {
      startProject(
        { text: initial.prompt || 'Recreate the attached design.', attachments: initial.attachments || [], model: initial.model, mode: initial.mode },
        initial.prompts ? { prompts: initial.prompts, uiPrompts: initial.uiPrompts } : null,
      );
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
        llm: storableLlm(llmRef.current),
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

  // Changes since the last publish show as a dot on the Publish button.
  const fingerprint = useMemo(() => {
    let h = 2166136261;
    const str = JSON.stringify(committed);
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return (h >>> 0).toString(36);
  }, [committed]);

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

  const isWebApp = Boolean(committed['index.html'] || committed['vite.config.ts'] || committed['vite.config.js']);
  const projectId = projectIdRef.current || 'draft';

  // Project card thumbnail: snapshot the running preview once it settles after a change.
  const thumbFpRef = useRef(null);
  useEffect(() => {
    if (runtime.phase !== 'ready' || streaming || !isWebApp || !projectIdRef.current || thumbFpRef.current === fingerprint) return undefined;
    const timer = setTimeout(async () => {
      const frame = document.querySelector('iframe[title="App preview"]');
      // Desktop-width previews only: a phone-sized frame makes a poor card image.
      if (!frame?.contentWindow || frame.offsetWidth < 640) return;
      const id = Math.random().toString(36).slice(2);
      const url = await new Promise((resolve) => {
        let to;
        const onMessage = (e) => {
          if (e.source === frame.contentWindow && e.data?.type === 'devpilot:capture:result' && e.data.id === id) finish(e.data.url || null);
        };
        const finish = (v) => {
          window.removeEventListener('message', onMessage);
          clearTimeout(to);
          resolve(v);
        };
        to = setTimeout(() => finish(null), 8000);
        window.addEventListener('message', onMessage);
        frame.contentWindow.postMessage({ type: 'devpilot:capture', id }, '*');
      });
      if (url?.startsWith('data:image/') && saveThumb(projectIdRef.current, url)) thumbFpRef.current = fingerprint;
    }, 4000);
    return () => clearTimeout(timer);
  }, [runtime.phase, streaming, isWebApp, fingerprint, view, mobilePanel]);
  const VIEWS = [
    { id: 'preview', label: 'Preview', icon: Eye },
    { id: 'code', label: 'Code', icon: Code2 },
  ];

  return (
    <div className="editor-canvas h-[100dvh] flex flex-col text-[#16130F] overflow-hidden">
      {/* Header */}
      <header className="h-14 shrink-0 flex items-center gap-2 px-3 sm:px-4">
        <button
          type="button"
          onClick={() => window.location.assign('/dashboard')}
          aria-label="Back to dashboard"
          className="grid place-items-center w-9 h-9 rounded-full bg-white/70 backdrop-blur ring-1 ring-black/[0.06] text-[#16130F]/65 hover:text-[#16130F] hover:bg-white transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={2.4} />
        </button>
        <DevPilotLogo className="w-8 h-8 shrink-0 rounded-[9px] shadow-[0_4px_12px_-4px_rgba(7,17,56,.5)]" alt="DevPilot" />
        <div className="min-w-0 flex flex-col leading-tight">
          <span className="min-w-0 truncate text-[14px] font-semibold max-w-[42vw] lg:max-w-[300px]" title={title}>
            {title}
          </span>
          <span className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium ${toneCls.split(' ')[0]}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
            {status.label}
          </span>
        </div>

        <div role="tablist" aria-label="Workspace view" className="hidden lg:flex mx-auto items-center gap-0.5 p-1 rounded-full bg-white/70 backdrop-blur-md ring-1 ring-black/[0.06] shadow-[0_6px_20px_-10px_rgba(7,17,56,.35)]">
          {VIEWS.map((v) => {
            const Icon = v.icon;
            const on = view === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setView(v.id)}
                className={`relative flex items-center gap-1.5 h-8 px-4 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${on ? 'text-white' : 'text-[#16130F]/60 hover:text-[#16130F]'}`}
              >
                {on && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-full bg-[#16130F] shadow-[inset_0_1px_0_rgba(255,255,255,.18)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <Icon className="relative w-4 h-4" strokeWidth={2.2} />
                <span className="relative">{v.label}</span>
              </button>
            );
          })}
        </div>

        <div className="ml-auto lg:ml-0 flex items-center gap-1.5 sm:gap-2">
          {streaming && (
            <button type="button" onClick={stop} className="pill-ink h-9 px-3.5 text-[13px] font-semibold">
              <Square className="w-3 h-3 fill-current" /> Stop
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1.5 sm:gap-2">
            <ExportButton files={committed} title={title} />
            <GitHubButton files={committed} title={title} projectId={projectId} />
          </div>
          <PublishButton runtime={runtime} title={title} projectId={projectId} isWebApp={isWebApp} fingerprint={fingerprint} />
        </div>
      </header>

      {/* Mobile panel switcher */}
      <div className="lg:hidden shrink-0 px-3 pb-2">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/75 backdrop-blur ring-1 ring-black/[0.06]">
          {[{ id: 'chat', label: 'Chat', icon: MessageSquare }, ...VIEWS.slice().reverse()].map((p) => {
            const Icon = p.icon;
            const on = mobilePanel === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setMobilePanel(p.id)}
                className={`flex items-center justify-center gap-1.5 h-8 rounded-full text-[12.5px] font-semibold ${on ? 'bg-[#16130F] text-white' : 'text-[#16130F]/60'}`}
              >
                <Icon className="w-3.5 h-3.5" /> {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0 flex gap-3 px-2 sm:px-3 pb-2 sm:pb-3">
        {/* Agent transcript */}
        <section
          aria-label="DevPilot conversation"
          data-empty={turns.length === 0}
          className={`${mobilePanel === 'chat' ? 'flex' : 'hidden'} lg:flex ${
            showChat ? 'w-full lg:w-[410px] xl:w-[440px]' : 'w-full lg:w-10'
          } shrink-0 flex-col min-h-0 rounded-[22px] overflow-hidden chat-cloud ring-1 ring-black/[0.07] shadow-[0_20px_50px_-30px_rgba(22,19,15,.35)] transition-[width] duration-150`}
        >
          <div
            className={`hidden lg:flex h-9 shrink-0 items-center ${
              showChat ? 'justify-between px-3 border-b border-black/[0.05]' : 'justify-center px-1'
            }`}
          >
            <button
              type="button"
              onClick={() => setShowChat((s) => !s)}
              aria-label={showChat ? 'Close chat panel' : 'Open chat panel'}
              aria-expanded={showChat}
              title={showChat ? 'Close chat' : 'Open chat'}
              className="inline-flex items-center gap-1.5 px-1.5 py-1 rounded-md text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#16130F]/55 hover:text-[#16130F] hover:bg-black/[0.05] transition cursor-pointer"
            >
              {showChat ? (
                <>
                  <PanelLeftClose className="w-3.5 h-3.5 shrink-0" />
                  <span>Chat</span>
                </>
              ) : (
                <PanelLeftOpen className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>
          <div className={`${showChat ? 'flex' : 'flex lg:hidden'} flex-1 min-h-0 flex-col`}>
            <Transcript
              turns={turns}
              knownFilesBefore={knownBefore}
              activePath={selected}
              onOpenFile={(p) => openFile(p)}
              onSend={send}
              onStop={stop}
              onRetry={retry}
              onApprovePlan={approvePlan}
              streaming={streaming}
              emptyHint={emptyHint}
            />
          </div>
        </section>

        {/* Workspace */}
        <main
          aria-label="Code and preview"
          className={`${fullscreen ? 'fixed inset-2 z-50 !flex' : `${mobilePanel === 'chat' ? 'hidden' : 'flex'} lg:flex`} flex-1 min-w-0 min-h-0 flex-col rounded-[22px] overflow-hidden ring-1 shadow-[0_24px_60px_-32px_rgba(22,19,15,.45)] ${
            (mobilePanel === 'code' || (view === 'code' && mobilePanel !== 'preview')) ? 'bg-[#16171B] ring-black/40' : 'bg-white ring-black/[0.07]'
          }`}
        >
          <div className="flex-1 min-h-0 flex">
            <div className={`${mobilePanel === 'code' ? 'flex' : 'hidden'} ${view === 'code' ? 'lg:flex' : 'lg:hidden'} flex-1 min-w-0 min-h-0 flex-col`}>
              <div className="flex-1 min-h-0 flex flex-col md:flex-row">
                <div
                  className={`${
                    showExplorer ? 'h-40 md:h-auto md:w-[230px]' : 'h-9 md:h-auto md:w-10'
                  } shrink-0 border-b md:border-b-0 md:border-r border-white/[0.06] transition-[width,height] duration-150`}
                >
                  <Explorer
                    files={files}
                    selected={selected}
                    writing={writing}
                    changed={changed}
                    onOpen={(p) => openFile(p)}
                    open={showExplorer}
                    onToggle={() => setShowExplorer((s) => !s)}
                  />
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
                  fullscreen={fullscreen}
                  onToggleFullscreen={toggleFullscreen}
                />
              </div>
              {showTerminal ? (
                <div className="hidden lg:block h-[180px] shrink-0">
                  <Terminal logs={runtime.logs} onClear={runtime.clearLogs} onClose={() => setShowTerminal(false)} />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowTerminal(true)}
                  className="hidden lg:flex items-center gap-2 h-8 px-4 shrink-0 border-t border-white/[0.06] text-[11px] font-code uppercase tracking-[0.12em] text-white/40 hover:text-white/70 cursor-pointer"
                >
                  <TerminalSquare className="w-3.5 h-3.5" /> Terminal
                </button>
              )}
            </div>
            <div className={`${mobilePanel === 'preview' ? 'flex' : 'hidden'} ${view === 'preview' ? 'lg:flex' : 'lg:hidden'} flex-1 min-w-0 min-h-0`}>
              <PreviewPane
                phase={runtime.phase}
                url={runtime.url}
                error={runtime.error}
                generating={streaming}
                lastLog={lastLog}
                fullscreen={fullscreen}
                onToggleFullscreen={toggleFullscreen}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
