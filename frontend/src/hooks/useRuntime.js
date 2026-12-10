import { useCallback, useRef, useState } from 'react';
import captureLib from 'modern-screenshot/dist/index.js?raw';

// eslint-disable-next-line no-control-regex
const ANSI = /\x1b\[[0-9;?]*[A-Za-z]|\x1b\][^\x07]*\x07/g;
const SPINNER_ONLY = /^[\s⠀-⣿|\\/-]*$/;
const MAX_LINES = 600;

const isInstall = (c) => /^npm\s+(install|i|ci)\s*$/.test(c);
const isBuild = (c) => /^npm\s+run\s+(build|lint|test)\b/.test(c);
const isServer = (c) => /^(npm\s+(run\s+)?(dev|start)|npx\s+vite|vite|node\s+\S+)/.test(c);

/*
 * Preview thumbnails. The preview runs on another origin, so the editor cannot
 * read its pixels. A small helper lives only inside the runtime (never in the
 * project's files, exports or published builds) and answers a postMessage
 * with a JPEG of the top of the page.
 */
export const CAPTURE_PATH = '__devpilot/capture.js';
const CAPTURE_TAG = `<script src="/${CAPTURE_PATH}" data-devpilot></script>`;
const CAPTURE_SCRIPT = `${captureLib}
;(function () {
  if (window.self !== window.top && !document.querySelector('style[data-devpilot-scrollbar]')) {
    var st = document.createElement('style');
    st.setAttribute('data-devpilot-scrollbar', '');
    st.textContent = 'html,body,*{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar,body::-webkit-scrollbar,*::-webkit-scrollbar{display:none}';
    (document.head || document.documentElement).appendChild(st);
  }
  window.addEventListener('message', async function (e) {
    if (!e.data || e.data.type !== 'devpilot:capture') return;
    var reply = function (msg) { e.source && e.source.postMessage(Object.assign({ type: 'devpilot:capture:result', id: e.data.id }, msg), '*'); };
    try {
      var w = Math.max(document.documentElement.clientWidth, 320);
      var h = Math.min(window.innerHeight || 800, Math.round(w * 0.625));
      var bg = getComputedStyle(document.body).backgroundColor;
      var url = await window.modernScreenshot.domToJpeg(document.documentElement, {
        width: w, height: h, scale: Math.min(1, 720 / w), quality: 0.72,
        backgroundColor: bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : '#ffffff',
      });
      reply({ url: url });
    } catch (err) {
      reply({ error: String(err && err.message || err) });
    }
  });
})();`;

/** index.html as the runtime serves it: with the capture helper. */
const withCapture = (html) => (html.includes(CAPTURE_TAG) ? html : html.includes('</body>') ? html.replace('</body>', `  ${CAPTURE_TAG}\n  </body>`) : `${html}\n${CAPTURE_TAG}`);
const forRuntime = (path, contents) => (path === 'index.html' && typeof contents === 'string' ? withCapture(contents) : contents);

function toMountTree(fileMap) {
  const root = {};
  for (const [path, contents] of Object.entries(fileMap)) {
    const parts = path.split('/').filter(Boolean);
    let dir = root;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) {
        dir[part] = { file: { contents: forRuntime(path, contents) } };
      } else {
        dir[part] = dir[part] || { directory: {} };
        dir = dir[part].directory;
      }
    });
  }
  return root;
}

/**
 * Owns the WebContainer side of a project: mounting files, npm install,
 * the dev server, and a terminal log people can read.
 *
 * phase: idle | mounting | installing | starting | ready | error
 */
export function useRuntime(webcontainer) {
  const [phase, setPhase] = useState('idle');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [logs, setLogs] = useState([]);

  const startedRef = useRef(false);
  const pkgRef = useRef(null);
  const queueRef = useRef(Promise.resolve());
  const lineId = useRef(0);

  const log = useCallback((text, kind = 'out') => {
    const lines = String(text)
      .replace(ANSI, '')
      .split(/\r?\n|\r/)
      .filter((l) => l.trim() && !SPINNER_ONLY.test(l));
    if (!lines.length) return;
    setLogs((prev) => {
      const next = prev.concat(lines.map((l) => ({ id: lineId.current++, text: l, kind })));
      return next.length > MAX_LINES ? next.slice(-MAX_LINES) : next;
    });
  }, []);

  const pipe = useCallback(
    (proc) =>
      proc.output.pipeTo(
        new WritableStream({
          write: (d) => log(d),
        }),
      ),
    [log],
  );

  const exec = useCallback(
    async (line) => {
      const [bin, ...args] = line.split(/\s+/);
      log(`$ ${line}`, 'cmd');
      const proc = await webcontainer.spawn(bin, args);
      pipe(proc);
      const code = await proc.exit;
      if (code !== 0) log(`${bin} exited with code ${code}`, 'err');
      return code;
    },
    [webcontainer, log, pipe],
  );

  const doSync = useCallback(
    async (fileMap, commands) => {
      if (!webcontainer || !Object.keys(fileMap).length) return;
      const first = !startedRef.current;
      if (first) setPhase('mounting');
      const tree = toMountTree(fileMap);
      if (fileMap['index.html']) tree.__devpilot = { directory: { 'capture.js': { file: { contents: CAPTURE_SCRIPT } } } };
      await webcontainer.mount(tree);

      const pkg = fileMap['package.json'] ?? null;
      const extra = commands.filter((c) => !isInstall(c) && !isServer(c) && !isBuild(c));
      const server = [...commands].reverse().find(isServer);

      if (first) {
        startedRef.current = true;
        pkgRef.current = pkg;
        setError('');
        if (pkg) {
          setPhase('installing');
          if ((await exec('npm install')) !== 0) {
            setPhase('error');
            setError('npm install failed. Check the terminal for details.');
            return;
          }
        }
        for (const c of extra) await exec(c);

        let start = server;
        if (!start && pkg) {
          try {
            const scripts = JSON.parse(pkg).scripts || {};
            start = scripts.dev ? 'npm run dev' : scripts.start ? 'npm start' : null;
          } catch {
            start = 'npm run dev';
          }
        }
        if (!start) {
          setPhase('error');
          setError('No start command found in package.json.');
          return;
        }
        webcontainer.on('server-ready', (_port, serverUrl) => {
          setUrl(serverUrl);
          setPhase('ready');
        });
        webcontainer.on('error', (e) => {
          setPhase('error');
          setError(e?.message || 'The runtime crashed.');
        });
        setPhase('starting');
        log(`$ ${start}`, 'cmd');
        const [bin, ...args] = start.split(/\s+/);
        const proc = await webcontainer.spawn(bin, args);
        pipe(proc);
        return;
      }

      // Follow-up turns: the dev server is already running and hot-reloads.
      if (pkg && pkg !== pkgRef.current) {
        pkgRef.current = pkg;
        await exec('npm install');
      }
      for (const c of extra) await exec(c);
    },
    [webcontainer, exec, log, pipe],
  );

  /** Mount files and run commands. Calls are queued so they never overlap. */
  const sync = useCallback(
    (fileMap, commands = []) => {
      queueRef.current = queueRef.current
        .then(() => doSync(fileMap, commands))
        .catch((err) => {
          console.error('runtime error', err);
          setPhase('error');
          setError(err?.message || 'The runtime failed.');
          log(String(err?.message || err), 'err');
        });
      return queueRef.current;
    },
    [doSync, log],
  );

  const writeFile = useCallback(
    async (path, contents) => {
      if (!webcontainer || !startedRef.current) return;
      const dir = path.split('/').slice(0, -1).join('/');
      if (dir) await webcontainer.fs.mkdir(dir, { recursive: true });
      await webcontainer.fs.writeFile(path, forRuntime(path, contents));
    },
    [webcontainer],
  );

  const clearLogs = useCallback(() => setLogs([]), []);

  /**
   * Production build for publishing: runs vite build with relative asset paths
   * into a scratch folder and returns { path: base64 } for every output file.
   * Queued behind any running sync so it builds the latest files.
   */
  const buildSite = useCallback(() => {
    const run = async () => {
      if (!webcontainer || !startedRef.current) throw new Error('Wait for the preview to start before publishing.');
      const OUT = '.devpilot-dist';
      await webcontainer.fs.rm(OUT, { recursive: true, force: true }).catch(() => {});
      // Build from the clean index.html, without the preview-only capture helper.
      const served = await webcontainer.fs.readFile('index.html', 'utf-8').catch(() => null);
      if (served?.includes(CAPTURE_TAG)) await webcontainer.fs.writeFile('index.html', served.replace(CAPTURE_TAG, ''));
      let code;
      try {
        code = await exec(`npx vite build --base=./ --outDir ${OUT} --emptyOutDir`);
      } finally {
        if (served) await webcontainer.fs.writeFile('index.html', served);
      }
      if (code !== 0) throw new Error('The production build failed. Check the terminal, or ask DevPilot to fix it.');
      const out = {};
      const walk = async (dir, prefix) => {
        for (const entry of await webcontainer.fs.readdir(dir, { withFileTypes: true })) {
          const full = `${dir}/${entry.name}`;
          const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
          if (entry.isDirectory()) await walk(full, rel);
          else {
            const bytes = await webcontainer.fs.readFile(full);
            let bin = '';
            for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
            out[rel] = btoa(bin);
          }
        }
      };
      await walk(OUT, '');
      return out;
    };
    const job = queueRef.current.then(run);
    queueRef.current = job.catch(() => {});
    return job;
  }, [webcontainer, exec]);

  return { phase, url, error, logs, sync, writeFile, clearLogs, buildSite, started: startedRef };
}
