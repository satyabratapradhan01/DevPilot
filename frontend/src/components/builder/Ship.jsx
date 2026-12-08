import { useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { zipSync, strToU8 } from 'fflate';
import { ArrowUpRight, Check, Copy, Download, Globe, Loader2, Lock, RefreshCw, Rocket, Unlock } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { ApiContext } from '../../context/ApiContext';

const slug = (s) => (s || 'devpilot-app').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'devpilot-app';

async function api(base, path, body, method = 'POST') {
  const res = await fetch(`${base}/api/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Something went wrong.'), data);
  return data;
}

/* ------------------------------ popover ------------------------------ */

function Popover({ open, onClose, children, width = 340 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.parentElement?.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          style={{ width }}
          className="absolute right-0 top-full mt-2 z-50 origin-top-right rounded-[20px] bg-white p-4 ring-1 ring-black/[0.08] shadow-[0_30px_60px_-20px_rgba(7,17,56,.45),0_2px_6px_rgba(22,19,15,.06)]"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CopyLink({ url }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 flex items-center gap-1.5 h-10 pl-3 pr-1 rounded-xl bg-[#F7F6F2] ring-1 ring-black/[0.06]">
      <Globe className="w-3.5 h-3.5 text-[#17784F] shrink-0" />
      <a href={url} target="_blank" rel="noreferrer" className="flex-1 min-w-0 truncate font-mono text-[12px] text-[#16130F] hover:underline">
        {url.replace(/^https?:\/\//, '')}
      </a>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        aria-label="Copy link"
        className="grid place-items-center w-8 h-8 rounded-lg text-[#16130F]/55 hover:text-[#16130F] hover:bg-white cursor-pointer"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-[#17784F]" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}

/* ------------------------------ export ------------------------------ */

export function ExportButton({ files, title }) {
  const count = Object.keys(files).length;
  const [done, setDone] = useState(false);
  const download = () => {
    const name = slug(title);
    const tree = {};
    for (const [p, c] of Object.entries(files)) tree[`${name}/${p}`] = strToU8(c);
    const blob = new Blob([zipSync(tree, { level: 6 })], { type: 'application/zip' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${name}.zip` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };
  return (
    <button type="button" onClick={download} disabled={!count} title={`Download all ${count} files as a .zip`} className="pill-white h-9 px-3.5 text-[13px] font-semibold disabled:opacity-50 disabled:pointer-events-none">
      {done ? <Check className="w-4 h-4 text-[#17784F]" strokeWidth={2.6} /> : <Download className="w-4 h-4" strokeWidth={2.2} />}
      <span className="hidden md:inline">{done ? 'Downloaded' : 'Export ZIP'}</span>
    </button>
  );
}

/* ------------------------------ github ------------------------------ */

export function GitHubButton({ files, title, projectId }) {
  const { backendUrl } = useContext(ApiContext);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(null);
  const [repo, setRepo] = useState(() => localStorage.getItem(`devpilot.repo.${projectId}`) || slug(title));
  const [isPrivate, setPrivate] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    api(backendUrl, 'github/status', null, 'GET').then(setStatus).catch(() => setStatus({ connected: false }));
  }, [open, backendUrl]);

  // Coming back from GitHub's consent screen opens the panel again.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('github')) {
      setOpen(true);
      if (q.get('github') === 'error') setError('GitHub was not connected. Try again.');
      q.delete('github');
      window.history.replaceState(null, '', `${window.location.pathname}${q.toString() ? `?${q}` : ''}`);
    }
  }, []);

  const connect = async () => {
    setBusy(true);
    try {
      const { url } = await api(backendUrl, 'github/connect', { returnTo: `${window.location.pathname}${window.location.search}` });
      window.location.href = url;
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  const push = async () => {
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const r = await api(backendUrl, 'github/push', { repo, private: isPrivate, files, message: `Update ${title} from DevPilot` });
      localStorage.setItem(`devpilot.repo.${projectId}`, repo);
      setResult(r);
    } catch (e) {
      if (e.needsConnect) setStatus({ connected: false });
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} title="Push to GitHub" className="pill-white h-9 px-3.5 text-[13px] font-semibold">
        <SiGithub className="w-4 h-4" />
        <span className="hidden xl:inline">GitHub</span>
      </button>
      <Popover open={open} onClose={() => setOpen(false)}>
        <div className="flex items-center gap-2.5">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-[#16130F] text-white"><SiGithub className="w-[18px] h-[18px]" /></span>
          <div>
            <h3 className="text-[14.5px] font-semibold text-[#16130F]">Push to GitHub</h3>
            <p className="text-[12px] text-[#16130F]/50">{status?.connected ? `Connected as @${status.login}` : 'Save this project to a repository'}</p>
          </div>
        </div>

        {status === null ? (
          <div className="py-6 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-[#16130F]/40" /></div>
        ) : !status.connected ? (
          <>
            <p className="mt-3 text-[13px] leading-relaxed text-[#16130F]/65">Connect your GitHub account once. DevPilot creates the repo and commits every file for you.</p>
            <button type="button" onClick={connect} disabled={busy} className="pill-ink mt-4 w-full h-10 text-[13.5px] font-semibold disabled:opacity-60">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <SiGithub className="w-4 h-4" />} Connect GitHub
            </button>
          </>
        ) : (
          <>
            <label className="mt-4 block text-[12px] font-medium text-[#16130F]/60" htmlFor="gh-repo">Repository</label>
            <div className="mt-1.5 flex items-center h-10 rounded-xl bg-[#F7F6F2] ring-1 ring-black/[0.07] focus-within:ring-black/25 px-3 text-[13px]">
              <span className="text-[#16130F]/45 shrink-0">{status.login}/</span>
              <input id="gh-repo" value={repo} onChange={(e) => setRepo(e.target.value.replace(/[^\w.-]/g, '-'))} className="flex-1 min-w-0 bg-transparent outline-none font-medium text-[#16130F]" />
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F3F1EC]">
              {[
                { v: true, label: 'Private', icon: Lock },
                { v: false, label: 'Public', icon: Unlock },
              ].map((o) => (
                <button key={o.label} type="button" onClick={() => setPrivate(o.v)} className={`h-8 rounded-lg flex items-center justify-center gap-1.5 text-[12.5px] font-medium cursor-pointer transition ${isPrivate === o.v ? 'bg-white shadow-[0_1px_2px_rgba(22,19,15,.12)] text-[#16130F]' : 'text-[#16130F]/55'}`}>
                  <o.icon className="w-3.5 h-3.5" /> {o.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11.5px] text-[#16130F]/45">New repos use this setting. Pushing again adds a commit to the same repo.</p>
            <button type="button" onClick={push} disabled={busy || !repo} className="pill-ink mt-4 w-full h-10 text-[13.5px] font-semibold disabled:opacity-60">
              {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Pushing {Object.keys(files).length} files…</> : <>Push {Object.keys(files).length} files</>}
            </button>
            {result && (
              <a href={result.url} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 rounded-xl bg-[#E7F6EE] ring-1 ring-[#22A06B]/20 px-3 py-2.5 text-[12.5px] font-medium text-[#17784F] hover:underline">
                <Check className="w-4 h-4" /> {result.created ? 'Repository created and pushed' : 'Pushed a new commit'}
                <ArrowUpRight className="w-3.5 h-3.5 ml-auto" />
              </a>
            )}
          </>
        )}
        {error && <p role="alert" className="mt-3 rounded-xl bg-[#FDECEC] px-3 py-2 text-[12.5px] text-[#9B1C1C]">{error}</p>}
      </Popover>
    </div>
  );
}

/* ------------------------------ publish ------------------------------ */

export function PublishButton({ runtime, title, projectId, isWebApp, fingerprint }) {
  const { backendUrl } = useContext(ApiContext);
  const key = `devpilot.site.${projectId}`;
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState('idle'); // idle | building | uploading | live
  const [site, setSite] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || 'null');
    } catch {
      return null;
    }
  });
  const [error, setError] = useState('');
  // The bundle only needs installed packages, not a running dev server.
  const ready = runtime.phase === 'ready' || runtime.phase === 'starting';

  const publish = async () => {
    setError('');
    try {
      setStep('building');
      const files = await runtime.buildSite();
      setStep('uploading');
      const r = await api(backendUrl, 'publish', { projectId, title, files });
      const next = { url: r.url, at: Date.now(), fp: fingerprint };
      localStorage.setItem(key, JSON.stringify(next));
      setSite(next);
      setStep('live');
    } catch (e) {
      setError(e.message);
      setStep('idle');
    }
  };

  const working = step === 'building' || step === 'uploading';
  const dirty = Boolean(site && site.fp !== fingerprint);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="btn-hot relative h-9 px-4 gap-2 text-[13px] font-semibold rounded-full">
        <Rocket className="w-4 h-4" strokeWidth={2.2} />
        Publish
        {site && dirty && <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FBBF24] ring-2 ring-white" title="Changes not published yet" />}
      </button>
      <Popover open={open} onClose={() => !working && setOpen(false)} width={360}>
        <h3 className="text-[15px] font-semibold text-[#16130F]">{site ? 'Your site is live' : 'Publish your app'}</h3>
        <p className="mt-1 text-[12.5px] leading-relaxed text-[#16130F]/55">
          {isWebApp ? 'DevPilot builds a production bundle in your browser and hosts it on a shareable link.' : 'Publishing is for web apps. Node APIs can be exported or pushed to GitHub and deployed to a server.'}
        </p>
        {site && <CopyLink url={site.url} />}
        {site && <p className="mt-1.5 text-[11.5px] text-[#16130F]/40">Last published {new Date(site.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>}

        {working && (
          <ol className="mt-4 space-y-2 text-[13px]">
            {[
              { id: 'building', label: 'Building production bundle' },
              { id: 'uploading', label: 'Uploading to DevPilot hosting' },
            ].map((s, i) => {
              const done = step === 'uploading' && i === 0;
              const active = step === s.id;
              return (
                <li key={s.id} className="flex items-center gap-2.5">
                  {done ? <Check className="w-4 h-4 text-[#17784F]" /> : active ? <Loader2 className="w-4 h-4 animate-spin" /> : <span className="w-4 h-4 rounded-full ring-1 ring-black/15" />}
                  <span className={active ? 'font-medium text-[#16130F]' : 'text-[#16130F]/50'}>{s.label}</span>
                </li>
              );
            })}
          </ol>
        )}
        {error && <p role="alert" className="mt-3 rounded-xl bg-[#FDECEC] px-3 py-2 text-[12.5px] text-[#9B1C1C]">{error}</p>}

        <div className="mt-4 flex gap-2">
          <button type="button" onClick={publish} disabled={!isWebApp || !ready || working} className="btn-hot flex-1 h-10 gap-2 rounded-full text-[13.5px] font-semibold">
            {working ? <Loader2 className="w-4 h-4 animate-spin" /> : site ? <RefreshCw className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
            {working ? 'Publishing…' : site ? 'Update site' : 'Publish'}
          </button>
          {site && (
            <a href={site.url} target="_blank" rel="noreferrer" className="pill-white h-10 px-4 text-[13.5px] font-semibold">
              Visit <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
        {!ready && isWebApp && (
          <p className="mt-2 text-[11.5px] text-[#16130F]/50">
            {runtime.phase === 'error' ? 'Fix the preview error first, then publish.' : runtime.phase === 'idle' ? 'Publishing unlocks after the first build.' : 'Installing packages. Publishing unlocks in a moment.'}
          </p>
        )}
      </Popover>
    </div>
  );
}
