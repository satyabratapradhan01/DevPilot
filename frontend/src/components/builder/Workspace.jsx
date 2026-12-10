import { useEffect, useMemo, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { AlertTriangle, Check, ExternalLink, Maximize2, Minimize2, Monitor, PanelLeftClose, PanelLeftOpen, PencilLine, RotateCw, Smartphone, Tablet } from 'lucide-react';

const CODE_FONT = 'Menlo, "SF Mono", Monaco, Consolas, "Liberation Mono", ui-monospace, monospace';

/** Full-screen toggle shared by the code and preview panes. */
function FullscreenToggle({ on, onToggle, dark }) {
  if (!onToggle) return null;
  const Icon = on ? Minimize2 : Maximize2;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={on ? 'Exit full screen' : 'Full screen'}
      title={on ? 'Exit full screen (Esc)' : 'Full screen'}
      className={`grid place-items-center w-8 h-8 shrink-0 rounded-full transition cursor-pointer ${dark ? 'text-white/50 hover:text-white hover:bg-white/10' : 'text-[#16130F]/55 hover:text-[#16130F] hover:bg-[#F3F1EC]'}`}
    >
      <Icon className="w-4 h-4" strokeWidth={2.2} />
    </button>
  );
}
import {
  PiArrowClockwiseBold,
  PiArrowSquareOutBold,
  PiCaretDownBold,
  PiCaretRightBold,
  PiCheckBold,
  PiFileCodeDuotone,
  PiFileCssDuotone,
  PiFileHtmlDuotone,
  PiFileJsDuotone,
  PiFileTsxDuotone,
  PiFileTextDuotone,
  PiFolderOpenDuotone,
  PiFolderSimpleDuotone,
  PiLockSimpleBold,
  PiTerminalWindowBold,
  PiTrashBold,
  PiWarningCircleFill,
  PiXBold,
} from 'react-icons/pi';

/* ------------------------------ files ------------------------------ */

const LANG = { js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript', ts: 'typescript', tsx: 'typescript', css: 'css', html: 'html', json: 'json', md: 'markdown' };
const languageOf = (p = '') => LANG[p.split('.').pop()?.toLowerCase()] || 'plaintext';

function iconFor(name) {
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext === 'tsx' || ext === 'ts' || ext === 'jsx') return { Icon: PiFileTsxDuotone, color: 'text-[#82AAFF]' };
  if (ext === 'js' || ext === 'mjs' || ext === 'cjs') return { Icon: PiFileJsDuotone, color: 'text-[#FFCB6B]' };
  if (ext === 'css') return { Icon: PiFileCssDuotone, color: 'text-[#89DDFF]' };
  if (ext === 'html') return { Icon: PiFileHtmlDuotone, color: 'text-[#F78C6C]' };
  if (ext === 'json') return { Icon: PiFileCodeDuotone, color: 'text-[#C3E88D]' };
  return { Icon: PiFileTextDuotone, color: 'text-white/50' };
}

function buildTree(paths) {
  const root = { children: {} };
  for (const p of paths) {
    const parts = p.split('/');
    let node = root;
    parts.forEach((part, i) => {
      const path = parts.slice(0, i + 1).join('/');
      node.children[part] = node.children[part] || { name: part, path, folder: i < parts.length - 1, children: {} };
      node = node.children[part];
    });
  }
  const sort = (n) =>
    Object.values(n.children)
      .sort((a, b) => (a.folder === b.folder ? a.name.localeCompare(b.name) : a.folder ? -1 : 1))
      .map((c) => ({ ...c, children: c.folder ? sort(c) : [] }));
  return sort(root);
}

function TreeNode({ node, depth, selected, writing, changed, onOpen, collapsed, toggle }) {
  if (node.folder) {
    const isCollapsed = collapsed.has(node.path);
    return (
      <>
        <button
          type="button"
          onClick={() => toggle(node.path)}
          style={{ paddingLeft: 10 + depth * 12 }}
          className="w-full flex items-center gap-1.5 h-[26px] pr-2 text-left text-white/60 hover:bg-white/[0.04]"
        >
          {isCollapsed ? <PiCaretRightBold className="w-2.5 h-2.5 opacity-60" /> : <PiCaretDownBold className="w-2.5 h-2.5 opacity-60" />}
          {isCollapsed ? <PiFolderSimpleDuotone className="w-3.5 h-3.5 text-[#FFCB6B]" /> : <PiFolderOpenDuotone className="w-3.5 h-3.5 text-[#FFCB6B]" />}
          <span className="truncate">{node.name}</span>
        </button>
        {!isCollapsed &&
          node.children.map((c) => (
            <TreeNode key={c.path} node={c} depth={depth + 1} selected={selected} writing={writing} changed={changed} onOpen={onOpen} collapsed={collapsed} toggle={toggle} />
          ))}
      </>
    );
  }
  const { Icon, color } = iconFor(node.name);
  const isSel = node.path === selected;
  return (
    <button
      type="button"
      onClick={() => onOpen(node.path)}
      style={{ paddingLeft: 22 + depth * 12 }}
      className={`w-full flex items-center gap-1.5 h-[26px] pr-2 text-left transition-colors ${isSel ? 'bg-white/[0.09] text-white' : 'text-white/60 hover:bg-white/[0.04] hover:text-white/85'
        }`}
    >
      <Icon className={`w-3.5 h-3.5 shrink-0 ${color}`} />
      <span className="truncate">{node.name}</span>
      {node.path === writing ? (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#E8A200] animate-pulse shrink-0" title="Writing" />
      ) : changed.has(node.path) ? (
        <span className="ml-auto text-[9.5px] font-semibold text-[#7FD8A6] shrink-0" title="Changed in the last turn">M</span>
      ) : null}
    </button>
  );
}

export function Explorer({ files, selected, writing, changed, onOpen, open = true, onToggle }) {
  const tree = useMemo(() => buildTree(Object.keys(files)), [files]);
  const [collapsed, setCollapsed] = useState(() => new Set(['node_modules']));
  const toggle = (p) =>
    setCollapsed((s) => {
      const n = new Set(s);
      if (n.has(p)) n.delete(p);
      else n.add(p);
      return n;
    });
  const count = Object.keys(files).length;

  if (!open) {
    return (
      <div className="h-full flex md:flex-col items-center md:items-stretch bg-[#141518] text-[12px] font-code">
        <button
          type="button"
          onClick={onToggle}
          aria-label="Open file explorer"
          aria-expanded={false}
          title="Open Explorer"
          className="h-9 w-full px-3 md:px-0 flex items-center md:justify-center gap-2 text-[10px] tracking-[0.14em] uppercase text-white/55 hover:text-white hover:bg-white/[0.06] border-b border-white/[0.06] transition cursor-pointer"
        >
          <PanelLeftOpen className="w-4 h-4 shrink-0" />
          <span className="md:hidden">Explorer ({count} files)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#141518] text-[12px] font-code">
      <div className="h-9 shrink-0 px-2.5 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-white/35 border-b border-white/[0.06]">
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Close file explorer"
            aria-expanded={true}
            title="Close Explorer"
            className="flex items-center gap-1.5 px-1.5 py-1 rounded text-white/55 hover:text-white hover:bg-white/[0.06] transition cursor-pointer uppercase tracking-[0.14em]"
          >
            <PanelLeftClose className="w-3.5 h-3.5 shrink-0" />
            <span>Explorer</span>
          </button>
        ) : (
          <span>Explorer</span>
        )}
        <span className="tracking-normal normal-case text-white/30">{count} files</span>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden py-1.5 scrollbar-hide">
        {count === 0 ? (
          <p className="px-3 py-4 text-white/30 font-sans text-[12px] leading-relaxed">Files appear here as DevPilot writes them.</p>
        ) : (
          tree.map((n) => (
            <TreeNode key={n.path} node={n} depth={0} selected={selected} writing={writing} changed={changed} onOpen={onOpen} collapsed={collapsed} toggle={toggle} />
          ))
        )}
      </div>
    </div>
  );
}

/* ------------------------------ editor ------------------------------ */

function defineTheme(monaco) {
  // There is no node_modules in the browser, so semantic errors are all false alarms.
  const ts = monaco.languages.typescript;
  if (ts) {
    for (const d of [ts.typescriptDefaults, ts.javascriptDefaults]) {
      d.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false });
      d.setCompilerOptions({ ...d.getCompilerOptions(), jsx: ts.JsxEmit?.ReactJSX ?? 4, allowJs: true, allowNonTsExtensions: true });
    }
  }
  monaco.editor.defineTheme('devpilot-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#1A1B1F',
      'editor.lineHighlightBackground': '#ffffff08',
      'editorLineNumber.foreground': '#ffffff2e',
      'editorLineNumber.activeForeground': '#ffffff80',
      'editorGutter.background': '#1A1B1F',
      'editor.selectionBackground': '#82AAFF33',
    },
  });
}

export function CodePane({ files, openTabs, selected, writing, onOpen, onClose, onChange, readOnly, fullscreen, onToggleFullscreen }) {
  const editorRef = useRef(null);
  const content = selected ? files[selected] ?? '' : '';
  const isWriting = selected && selected === writing;

  // Follow the stream: keep the newest line in view while a file is being written.
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed || !isWriting) return;
    const model = ed.getModel();
    if (model) ed.revealLine(model.getLineCount(), 1);
  }, [content, isWriting]);

  return (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#1A1B1F]">
      <div className="h-10 shrink-0 flex items-stretch bg-[#141518] border-b border-white/[0.06]">
        <div className="flex-1 min-w-0 flex items-stretch overflow-x-auto scrollbar-hide">
          {openTabs.map((p) => {
            const { Icon, color } = iconFor(p);
            const active = p === selected;
            return (
              <div
                key={p}
                className={`group flex items-center gap-1.5 pl-3 pr-1.5 text-[12px] shrink-0 border-r border-white/[0.04] ${active ? 'bg-[#1A1B1F] text-white/90 shadow-[inset_0_2px_0_#F5333F]' : 'text-white/40 hover:text-white/70'
                  }`}
              >
                <button type="button" onClick={() => onOpen(p)} className="flex items-center gap-1.5 h-full" title={p}>
                  <Icon className={`w-3.5 h-3.5 ${color}`} />
                  {p.split('/').pop()}
                  {p === writing && <span className="w-1.5 h-1.5 rounded-full bg-[#E8A200] animate-pulse" />}
                </button>
                <button
                  type="button"
                  onClick={() => onClose(p)}
                  aria-label={`Close ${p}`}
                  className={`grid place-items-center w-5 h-5 rounded hover:bg-white/10 ${active ? 'opacity-70' : 'opacity-0 group-hover:opacity-70'}`}
                >
                  <PiXBold className="w-2.5 h-2.5" />
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex items-center pr-1.5 pl-1">
          <FullscreenToggle on={fullscreen} onToggle={onToggleFullscreen} dark />
        </div>
      </div>

      {selected ? (
        <>
          <div className="h-7 shrink-0 px-4 flex items-center justify-between text-[11px] font-code text-white/35 border-b border-white/[0.04]">
            <span className="truncate">{selected.split('/').join('  ›  ')}</span>
            <span className="flex items-center gap-2 shrink-0">
              {isWriting && <span className="text-[#E8A200]">writing…</span>}
              {readOnly && !isWriting && <span>read-only while generating</span>}
              {!readOnly && (
                <span className="flex items-center gap-1 text-[#7FD8A8]/80" title="Type to edit. Changes save and reload the preview instantly.">
                  <PencilLine className="w-3 h-3" /> editable · saves live
                </span>
              )}
              <span>{languageOf(selected)}</span>
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <Editor
              height="100%"
              path={selected}
              language={languageOf(selected)}
              theme="devpilot-dark"
              beforeMount={defineTheme}
              onMount={(ed, monaco) => {
                editorRef.current = ed;
                // Measure with Menlo, not the fallback that was active before fonts settled.
                document.fonts?.ready.then(() => monaco.editor.remeasureFonts());
              }}
              value={content}
              onChange={(v) => !readOnly && onChange(selected, v ?? '')}
              options={{
                readOnly,
                minimap: { enabled: false },
                // Sticky scroll kept painting the previous file's header over a file being streamed in.
                stickyScroll: { enabled: false },
                fontSize: 13,
                fontFamily: CODE_FONT,
                fontLigatures: false,
                lineHeight: 21,
                wordWrap: 'on',
                scrollBeyondLastLine: false,
                padding: { top: 14, bottom: 14 },
                renderLineHighlight: 'line',
                bracketPairColorization: { enabled: true },
                smoothScrolling: true,
                scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
              }}
            />
          </div>
        </>
      ) : (
        <div className="flex-1 grid place-items-center text-center px-6">
          <div>
            <PiFileCodeDuotone className="w-9 h-9 mx-auto text-white/20" />
            <p className="mt-3 text-[13px] text-white/45">Open a file from the explorer.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ----------------------------- terminal ----------------------------- */

export function Terminal({ logs, onClear, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logs.length]);
  return (
    <div className="h-full flex flex-col bg-[#111214] border-t border-white/[0.08]">
      <div className="h-8 shrink-0 px-3 flex items-center gap-2 text-[11px] text-white/45 border-b border-white/[0.05]">
        <PiTerminalWindowBold className="w-3.5 h-3.5" />
        <span className="uppercase tracking-[0.14em] text-[10px]">Terminal</span>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={onClear} aria-label="Clear terminal" className="grid place-items-center w-6 h-6 rounded hover:bg-white/10">
            <PiTrashBold className="w-3 h-3" />
          </button>
          <button type="button" onClick={onClose} aria-label="Hide terminal" className="grid place-items-center w-6 h-6 rounded hover:bg-white/10">
            <PiXBold className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div ref={ref} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3 py-2 font-code text-[11.5px] leading-[1.65] scrollbar-hide">
        {logs.length === 0 ? (
          <span className="text-white/25">Commands run here once the files are written.</span>
        ) : (
          logs.map((l) => (
            <div
              key={l.id}
              className={`whitespace-pre-wrap break-all ${l.kind === 'cmd' ? 'text-white mt-1' : l.kind === 'err' ? 'text-[#FF8A8A]' : /ready in|Local:|➜/.test(l.text) ? 'text-[#7FD8A6]' : 'text-white/55'
                }`}
            >
              {l.kind === 'cmd' ? <><span className="text-[#F5333F]">❯</span> {l.text.slice(2)}</> : l.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ------------------------------ preview ------------------------------ */

const STAGES = [
  { id: 'generating', label: 'Writing files' },
  { id: 'installing', label: 'Installing packages' },
  { id: 'starting', label: 'Starting dev server' },
];
const ORDER = ['generating', 'mounting', 'installing', 'starting', 'ready'];

const DEVICES = [
  { id: 'desktop', label: 'Desktop', icon: Monitor, width: null },
  { id: 'tablet', label: 'Tablet', icon: Tablet, width: 820 },
  { id: 'mobile', label: 'Mobile', icon: Smartphone, width: 390 },
];

export function PreviewPane({ phase, url, error, generating, lastLog, fullscreen, onToggleFullscreen }) {
  const [reloadKey, setReloadKey] = useState(0);
  const [path, setPath] = useState('/');
  const [device, setDevice] = useState('desktop');
  const current = generating && phase === 'idle' ? 'generating' : phase === 'mounting' ? 'installing' : phase;
  const at = ORDER.indexOf(current);
  const live = url && phase === 'ready';
  const frameWidth = DEVICES.find((d) => d.id === device).width;

  return (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-white">
      <div className="h-12 shrink-0 px-2.5 flex items-center gap-2 border-b border-black/[0.06]">
        <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-full bg-[#F3F1EC]" role="radiogroup" aria-label="Device size">
          {DEVICES.map((d) => {
            const Icon = d.icon;
            const on = device === d.id;
            return (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={d.label}
                title={d.label}
                onClick={() => setDevice(d.id)}
                className={`grid place-items-center w-8 h-7 rounded-full transition cursor-pointer ${on ? 'bg-white text-[#16130F] shadow-[0_1px_2px_rgba(22,19,15,.15)]' : 'text-[#16130F]/45 hover:text-[#16130F]'}`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={2.2} />
              </button>
            );
          })}
        </div>
        <form
          className="flex-1 min-w-0 max-w-[560px] mx-auto"
          onSubmit={(e) => {
            e.preventDefault();
            setReloadKey((k) => k + 1);
          }}
        >
          <label className="h-8 rounded-full bg-[#F7F6F2] ring-1 ring-black/[0.06] focus-within:ring-black/20 pl-3 pr-1 flex items-center gap-1.5 text-[12px] font-code text-[#16130F]/50">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${live ? 'bg-[#22A06B]' : 'bg-[#16130F]/25'}`} />
            <span className="shrink-0">{live ? 'preview' : 'not running'}</span>
            <input
              value={path}
              onChange={(e) => setPath(e.target.value.startsWith('/') ? e.target.value : `/${e.target.value}`)}
              disabled={!url}
              aria-label="Preview path"
              className="flex-1 min-w-0 bg-transparent outline-none text-[#16130F]"
            />
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              disabled={!url}
              aria-label="Reload preview"
              className="grid place-items-center w-6 h-6 rounded-full text-[#16130F]/55 hover:bg-white hover:text-[#16130F] disabled:opacity-30 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </label>
        </form>
        <a
          href={url ? `/preview?url=${encodeURIComponent(url + path)}` : undefined}
          target="_blank"
          rel="noreferrer"
          title="Open the running app in a new browser tab"
          className={`hidden md:inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[12.5px] font-semibold text-[#16130F]/70 ring-1 ring-black/[0.08] hover:text-[#16130F] hover:bg-[#F7F6F2] transition ${url ? '' : 'opacity-35 pointer-events-none'}`}
        >
          <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.2} /> New tab
        </a>
        <a
          href={url ? `/preview?url=${encodeURIComponent(url + path)}` : undefined}
          target="_blank"
          rel="noreferrer"
          aria-label="Open preview in a new tab"
          className={`md:hidden grid place-items-center w-8 h-8 rounded-full text-[#16130F]/55 hover:bg-[#F3F1EC] ${url ? '' : 'opacity-30 pointer-events-none'}`}
        >
          <ExternalLink className="w-4 h-4" />
        </a>
        <FullscreenToggle on={fullscreen} onToggle={onToggleFullscreen} />
      </div>

      <div className={`flex-1 min-h-0 overflow-auto scrollbar-hide ${frameWidth ? 'preview-stage p-4 sm:p-6' : ''}`}>
        {live ? (
          <div className="h-full mx-auto transition-[max-width] duration-300 ease-out" style={{ maxWidth: frameWidth ?? '100%' }}>
            <iframe
              key={reloadKey}
              src={url + path}
              title="App preview"
              className={`w-full h-full bg-white ${frameWidth ? 'rounded-[26px] ring-[6px] ring-[#16130F] shadow-[0_30px_60px_-24px_rgba(7,17,56,.55)]' : ''}`}
              allow="cross-origin-isolated; clipboard-read; clipboard-write"
            />
          </div>
        ) : (
          <div className="h-full preview-stage grid place-items-center p-6">
            <div className="w-full max-w-[360px] rounded-[22px] bg-white p-6 ring-1 ring-black/[0.06] shadow-[0_24px_50px_-28px_rgba(7,17,56,.45)]">
              {phase === 'error' ? (
                <div className="text-center">
                  <span className="inline-grid place-items-center w-11 h-11 rounded-full bg-[#FDECEC] text-[#E3202D]"><AlertTriangle className="w-5 h-5" /></span>
                  <p className="mt-3 text-[14.5px] font-semibold text-[#16130F]">The preview could not start</p>
                  <p className="mt-1 text-[13px] text-[#16130F]/55">{error}</p>
                  <p className="mt-3 text-[12px] text-[#16130F]/45">DevPilot fixes errors automatically in Auto mode. You can also ask it in the chat.</p>
                </div>
              ) : at < 0 ? (
                <div className="text-center">
                  <span className="inline-grid place-items-center w-11 h-11 rounded-full bg-[#F3F1EC] text-[#16130F]/50"><Monitor className="w-5 h-5" /></span>
                  <p className="mt-3 text-[13.5px] text-[#16130F]/55">The preview starts when the first build finishes.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 mb-6">
                    <div className="skeleton h-3 w-1/3 rounded-full" />
                    <div className="skeleton h-6 w-2/3 rounded-lg" />
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="skeleton h-14 rounded-xl" />
                      <div className="skeleton h-14 rounded-xl" />
                      <div className="skeleton h-14 rounded-xl" />
                    </div>
                  </div>
                  <ul className="space-y-2.5">
                    {STAGES.map((st) => {
                      const idx = ORDER.indexOf(st.id);
                      const done = at > idx;
                      const active = at === idx;
                      return (
                        <li key={st.id} className="flex items-center gap-2.5 text-[13px]">
                          {done ? (
                            <span className="grid place-items-center w-4 h-4 rounded-full bg-[#22A06B] text-white"><Check className="w-2.5 h-2.5" strokeWidth={3.5} /></span>
                          ) : active ? (
                            <span className="w-4 h-4 rounded-full border-2 border-[#16130F]/15 border-t-[#16130F] animate-spin" />
                          ) : (
                            <span className="w-4 h-4 rounded-full ring-1 ring-black/15" />
                          )}
                          <span className={active ? 'text-[#16130F] font-semibold' : 'text-[#16130F]/45'}>{st.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                  {lastLog && <p className="mt-4 font-code text-[11px] text-[#16130F]/40 truncate">{lastLog}</p>}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
