import { useEffect, useMemo, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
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
      className={`w-full flex items-center gap-1.5 h-[26px] pr-2 text-left transition-colors ${
        isSel ? 'bg-white/[0.09] text-white' : 'text-white/60 hover:bg-white/[0.04] hover:text-white/85'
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

export function Explorer({ files, selected, writing, changed, onOpen }) {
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
  return (
    <div className="h-full flex flex-col bg-[#141518] text-[12px] font-mono">
      <div className="h-9 shrink-0 px-3 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-white/35 border-b border-white/[0.06]">
        Explorer <span className="tracking-normal normal-case text-white/30">{count} files</span>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto py-1.5 [scrollbar-width:thin]">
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

export function CodePane({ files, openTabs, selected, writing, onOpen, onClose, onChange, readOnly }) {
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
      <div className="h-9 shrink-0 flex items-stretch bg-[#141518] border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none]">
        {openTabs.map((p) => {
          const { Icon, color } = iconFor(p);
          const active = p === selected;
          return (
            <div
              key={p}
              className={`group flex items-center gap-1.5 pl-3 pr-1.5 text-[12px] shrink-0 border-r border-white/[0.04] ${
                active ? 'bg-[#1A1B1F] text-white/90 shadow-[inset_0_2px_0_#F5333F]' : 'text-white/40 hover:text-white/70'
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

      {selected ? (
        <>
          <div className="h-7 shrink-0 px-4 flex items-center justify-between text-[11px] font-mono text-white/35 border-b border-white/[0.04]">
            <span className="truncate">{selected.split('/').join('  ›  ')}</span>
            <span className="flex items-center gap-2 shrink-0">
              {isWriting && <span className="text-[#E8A200]">writing…</span>}
              {readOnly && !isWriting && <span>read-only while generating</span>}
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
              onMount={(ed) => (editorRef.current = ed)}
              value={content}
              onChange={(v) => !readOnly && onChange(selected, v ?? '')}
              options={{
                readOnly,
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: '"JetBrains Mono", "Geist Mono", ui-monospace, monospace',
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
      <div ref={ref} className="flex-1 min-h-0 overflow-y-auto px-3 py-2 font-mono text-[11.5px] leading-[1.65] [scrollbar-width:thin]">
        {logs.length === 0 ? (
          <span className="text-white/25">Commands run here once the files are written.</span>
        ) : (
          logs.map((l) => (
            <div
              key={l.id}
              className={`whitespace-pre-wrap break-all ${
                l.kind === 'cmd' ? 'text-white mt-1' : l.kind === 'err' ? 'text-[#FF8A8A]' : /ready in|Local:|➜/.test(l.text) ? 'text-[#7FD8A6]' : 'text-white/55'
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

export function PreviewPane({ phase, url, error, generating, lastLog }) {
  const [reloadKey, setReloadKey] = useState(0);
  const [path, setPath] = useState('/');
  const current = generating && phase === 'idle' ? 'generating' : phase === 'mounting' ? 'installing' : phase;
  const at = ORDER.indexOf(current);

  return (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#EFEDE7]">
      <div className="h-11 shrink-0 px-3 flex items-center gap-2 bg-[#F7F6F2] border-b border-black/[0.06]">
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          disabled={!url}
          aria-label="Reload preview"
          className="grid place-items-center w-8 h-8 rounded-lg text-[#16130F]/60 hover:bg-black/[0.05] disabled:opacity-30"
        >
          <PiArrowClockwiseBold className="w-4 h-4" />
        </button>
        <form
          className="flex-1 min-w-0"
          onSubmit={(e) => {
            e.preventDefault();
            setReloadKey((k) => k + 1);
          }}
        >
          <label className="h-8 rounded-lg bg-white ring-1 ring-black/[0.07] px-2.5 flex items-center gap-1.5 text-[12px] font-mono text-[#16130F]/60">
            <PiLockSimpleBold className="w-3 h-3 opacity-50 shrink-0" />
            <span className="shrink-0">{url ? 'localhost' : 'not running'}</span>
            <input
              value={path}
              onChange={(e) => setPath(e.target.value.startsWith('/') ? e.target.value : `/${e.target.value}`)}
              disabled={!url}
              aria-label="Preview path"
              className="flex-1 min-w-0 bg-transparent outline-none text-[#16130F]"
            />
          </label>
        </form>
        {url && (
          <a
            href={url + path}
            target="_blank"
            rel="noreferrer"
            aria-label="Open preview in a new tab"
            className="grid place-items-center w-8 h-8 rounded-lg text-[#16130F]/60 hover:bg-black/[0.05]"
          >
            <PiArrowSquareOutBold className="w-4 h-4" />
          </a>
        )}
      </div>

      <div className="flex-1 min-h-0 p-2 sm:p-3">
        {url && phase === 'ready' ? (
          <iframe
            key={reloadKey}
            src={url + path}
            title="App preview"
            className="w-full h-full rounded-xl bg-white ring-1 ring-black/[0.08] shadow-[0_12px_30px_-18px_rgba(22,19,15,.35)]"
            allow="cross-origin-isolated; clipboard-read; clipboard-write"
          />
        ) : (
          <div className="h-full rounded-xl bg-white ring-1 ring-black/[0.06] grid place-items-center p-6">
            <div className="w-full max-w-[340px]">
              {phase === 'error' ? (
                <div className="text-center">
                  <PiWarningCircleFill className="w-9 h-9 mx-auto text-[#F5333F]" />
                  <p className="mt-3 text-[14px] font-medium text-[#16130F]">The preview could not start.</p>
                  <p className="mt-1 text-[13px] text-[#16130F]/55">{error}</p>
                  <p className="mt-3 text-[12px] text-[#16130F]/45">Ask DevPilot to fix the error shown in the terminal.</p>
                </div>
              ) : at < 0 ? (
                <p className="text-center text-[13px] text-[#16130F]/45">The preview starts when the first build finishes.</p>
              ) : (
                <>
                  <div className="space-y-3 mb-7">
                    <div className="skeleton h-3 w-1/3 rounded" />
                    <div className="skeleton h-6 w-2/3 rounded" />
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="skeleton h-14 rounded-lg" />
                      <div className="skeleton h-14 rounded-lg" />
                      <div className="skeleton h-14 rounded-lg" />
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {STAGES.map((s) => {
                      const idx = ORDER.indexOf(s.id);
                      const done = at > idx;
                      const active = at === idx;
                      return (
                        <li key={s.id} className="flex items-center gap-2.5 text-[13px]">
                          {done ? (
                            <PiCheckBold className="w-3.5 h-3.5 text-[#22A06B]" />
                          ) : active ? (
                            <span className="w-3.5 h-3.5 rounded-full border-2 border-[#16130F]/15 border-t-[#16130F] animate-spin" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full ring-1 ring-black/15" />
                          )}
                          <span className={done ? 'text-[#16130F]/45' : active ? 'text-[#16130F] font-medium' : 'text-[#16130F]/45'}>{s.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                  {lastLog && <p className="mt-4 font-mono text-[11px] text-[#16130F]/40 truncate">{lastLog}</p>}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
