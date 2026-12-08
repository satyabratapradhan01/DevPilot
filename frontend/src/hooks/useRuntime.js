import { useCallback, useRef, useState } from 'react';

// eslint-disable-next-line no-control-regex
const ANSI = /\x1b\[[0-9;?]*[A-Za-z]|\x1b\][^\x07]*\x07/g;
const SPINNER_ONLY = /^[\s⠀-⣿|\\/-]*$/;
const MAX_LINES = 600;

const isInstall = (c) => /^npm\s+(install|i|ci)\s*$/.test(c);
const isBuild = (c) => /^npm\s+run\s+(build|lint|test)\b/.test(c);
const isServer = (c) => /^(npm\s+(run\s+)?(dev|start)|npx\s+vite|vite|node\s+\S+)/.test(c);

function toMountTree(fileMap) {
  const root = {};
  for (const [path, contents] of Object.entries(fileMap)) {
    const parts = path.split('/').filter(Boolean);
    let dir = root;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) {
        dir[part] = { file: { contents } };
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
      await webcontainer.mount(toMountTree(fileMap));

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
      await webcontainer.fs.writeFile(path, contents);
    },
    [webcontainer],
  );

  const clearLogs = useCallback(() => setLogs([]), []);

  return { phase, url, error, logs, sync, writeFile, clearLogs, started: startedRef };
}
