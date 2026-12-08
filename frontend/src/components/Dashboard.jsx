import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  PiArrowRightBold,
  PiArrowUpRightBold,
  PiCrownSimpleBold,
  PiFolderOpenDuotone,
  PiListBold,
  PiMagnifyingGlassBold,
  PiPlusBold,
  PiSignOutBold,
  PiTrashBold,
  PiXBold,
} from 'react-icons/pi';

import { ApiContext } from '../context/ApiContext';
import DevPilotLogo, { DevPilotWordmark } from './DevPilotLogo';
import PromptComposer from './PromptComposer';
import { Harness } from './BuildDemo';
import { deleteProject, listProjects, timeAgo } from '../utils/projects';

/* ------------------------------ helpers ------------------------------ */

const MESHES = [
  'radial-gradient(70% 80% at 0% 0%, #CFDBFF 0%, transparent 60%), radial-gradient(60% 70% at 100% 100%, #FFE1D2 0%, transparent 60%), #F4F5FA',
  'radial-gradient(70% 80% at 100% 0%, #CFF2E2 0%, transparent 60%), radial-gradient(60% 70% at 0% 100%, #DDE8FF 0%, transparent 60%), #F3F7F5',
  'radial-gradient(70% 80% at 0% 100%, #FFE3D6 0%, transparent 60%), radial-gradient(60% 70% at 100% 0%, #FFF1CF 0%, transparent 60%), #FAF7F2',
  'radial-gradient(70% 80% at 100% 100%, #E6DEFF 0%, transparent 60%), radial-gradient(60% 70% at 0% 0%, #D7E6FF 0%, transparent 60%), #F6F5FB',
];
const DOTS = ['#0B2E9E', '#17784F', '#E8590C', '#6D4AFF'];
const hash = (s = '') => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Working late';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function useProjects() {
  const [projects, setProjects] = useState(() => listProjects());
  useEffect(() => {
    const refresh = () => setProjects(listProjects());
    window.addEventListener('devpilot:projects', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('devpilot:projects', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return projects;
}

function Avatar({ user, size = 'w-8 h-8' }) {
  const [broken, setBroken] = useState(false);
  const initials = (user?.name || user?.email || '?')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  if (user?.avatar && !broken) {
    return <img src={user.avatar} alt="" onError={() => setBroken(true)} referrerPolicy="no-referrer" className={`${size} rounded-full object-cover ring-1 ring-black/10`} />;
  }
  return <span className={`${size} rounded-full grid place-items-center bg-[#16130F] text-white text-[12px] font-semibold`}>{initials}</span>;
}

/* ------------------------------ sidebar ------------------------------ */

function Sidebar({ user, projects, onNew, onOpen, onLogout, onClose }) {
  return (
    <div className="h-full flex flex-col bg-[#F3F1EC]">
      <div className="h-16 px-5 flex items-center justify-between">
        <Link to="/" aria-label="DevPilot home">
          <DevPilotWordmark size="sm" />
        </Link>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid place-items-center w-9 h-9 rounded-lg hover:bg-black/[0.05]">
            <PiXBold className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="px-3">
        <button type="button" onClick={onNew} className="pill-ink w-full h-10 rounded-[11px] justify-center text-[13.5px] gap-2">
          <PiPlusBold className="w-4 h-4" /> New project
        </button>
      </div>

      <div className="mt-6 px-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16130F]/40">Recent</div>
      <nav className="mt-2 flex-1 min-h-0 overflow-y-auto px-2 pb-4 [scrollbar-width:thin]">
        {projects.length === 0 ? (
          <p className="px-3 py-2 text-[13px] leading-relaxed text-[#16130F]/45">Projects you build show up here.</p>
        ) : (
          projects.slice(0, 12).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onOpen(p.id)}
              className="group w-full flex items-center gap-2.5 h-9 px-3 rounded-[10px] text-left text-[13.5px] text-[#16130F]/75 hover:bg-white hover:text-[#16130F] hover:shadow-[0_1px_2px_rgba(22,19,15,.08)] transition"
            >
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: DOTS[hash(p.id) % DOTS.length] }} />
              <span className="truncate flex-1">{p.title}</span>
              <span className="text-[11px] text-[#16130F]/35 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">{timeAgo(p.updatedAt)}</span>
            </button>
          ))
        )}
      </nav>

      <div className="p-3 space-y-2 border-t border-black/[0.06]">
        <Link
          to="/#pricing"
          className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-black/[0.06] hover:ring-black/15 transition"
        >
          <span className="grid place-items-center w-8 h-8 rounded-lg bg-[#16130F] text-[#D9F99D]">
            <PiCrownSimpleBold className="w-4 h-4" />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[13px] font-semibold text-[#16130F]">Free plan</span>
            <span className="block text-[11.5px] text-[#16130F]/50">See paid plans in ₹</span>
          </span>
          <PiArrowUpRightBold className="w-3.5 h-3.5 text-[#16130F]/40" />
        </Link>
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <Avatar user={user} />
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-medium text-[#16130F] truncate">{user?.name || 'Your account'}</div>
            <div className="text-[11.5px] text-[#16130F]/45 truncate">{user?.email || ' '}</div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Log out"
            title="Log out"
            className="grid place-items-center w-8 h-8 rounded-lg text-[#16130F]/50 hover:text-[#B42318] hover:bg-[#FDECEC] transition-colors"
          >
            <PiSignOutBold className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ launch ------------------------------ */

const LAUNCH_MS = 3200;

function LaunchCard({ prompt, onLaunch, onCancel }) {
  const reduce = useReducedMotion();
  const launchRef = useRef(onLaunch);
  useEffect(() => {
    launchRef.current = onLaunch;
  });
  useEffect(() => {
    if (reduce) return undefined;
    const id = setTimeout(() => launchRef.current(), LAUNCH_MS);
    return () => clearTimeout(id);
  }, [reduce]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl bg-[#16130F] text-white p-5 sm:p-6 shadow-[0_30px_60px_-30px_rgba(22,19,15,.6)]"
    >
      <div className="absolute inset-0 opacity-60 pointer-events-none" style={{ background: 'radial-gradient(60% 80% at 100% 0%, rgba(245,51,63,.35), transparent 60%), radial-gradient(60% 80% at 0% 100%, rgba(11,46,158,.6), transparent 60%)' }} />
      <div className="relative">
        <div className="text-[12.5px] text-white/55">Picking up your idea from the homepage</div>
        <p className="mt-2 font-display text-[22px] sm:text-[26px] leading-[1.15]">“{prompt}”</p>
        <div className="mt-5 h-1 rounded-full bg-white/10 overflow-hidden">
          {!reduce && (
            <motion.div className="h-full bg-[#F5333F] rounded-full" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: LAUNCH_MS / 1000, ease: 'linear' }} />
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={onLaunch} className="btn-hot h-10 px-4 rounded-[11px] text-[14px] gap-2">
            Build it now <PiArrowRightBold className="w-4 h-4" />
          </button>
          <button type="button" onClick={onCancel} className="h-10 px-4 rounded-[11px] text-[14px] font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors">
            Edit first
          </button>
          {!reduce && <span className="ml-auto text-[12px] text-white/40">Starting automatically…</span>}
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------ projects ------------------------------ */

function ProjectCard({ project, onOpen, onDelete, index }) {
  const [confirming, setConfirming] = useState(false);
  const h = hash(project.id);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 8) * 0.04 }}
      className="group relative rounded-[18px] bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(22,19,15,.04)] hover:shadow-[0_18px_40px_-22px_rgba(22,19,15,.35)] hover:-translate-y-0.5 transition-[box-shadow,transform] duration-300 overflow-hidden"
    >
      <button type="button" onClick={() => onOpen(project.id)} className="block w-full text-left" aria-label={`Open ${project.title}`}>
        <div className="relative h-[148px] overflow-hidden" style={{ background: MESHES[h % MESHES.length] }}>
          <div className="absolute left-5 right-5 top-5 bottom-0 rounded-t-xl bg-white/90 ring-1 ring-black/[0.05] shadow-[0_14px_30px_-18px_rgba(22,19,15,.35)] p-3.5 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1.5">
            <div className="flex gap-1 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5F57]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#FEBC2E]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#28C840]" />
            </div>
            <div className="font-display text-[20px] leading-tight text-[#16130F] truncate">{project.title}</div>
            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 rounded-full bg-[#16130F]/[0.08] w-[70%]" />
              <div className="h-1.5 rounded-full bg-[#16130F]/[0.06] w-[48%]" />
              <div className="grid grid-cols-3 gap-1.5 pt-1.5">
                <div className="h-7 rounded-md bg-[#16130F]/[0.05]" />
                <div className="h-7 rounded-md bg-[#16130F]/[0.05]" />
                <div className="h-7 rounded-md" style={{ background: `${DOTS[h % DOTS.length]}22` }} />
              </div>
            </div>
          </div>
        </div>
        <div className="px-4 py-3.5 border-t border-black/[0.05]">
          <div className="text-[14px] font-semibold text-[#16130F] truncate">{project.title}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#16130F]/45">
            <span>Edited {timeAgo(project.updatedAt)}</span>
            <span>·</span>
            <span>{project.fileCount} files</span>
          </div>
        </div>
      </button>

      <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity">
        {confirming ? (
          <>
            <button type="button" onClick={() => onDelete(project.id)} className="h-7 px-2.5 rounded-lg bg-[#B42318] text-white text-[12px] font-medium">
              Delete
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="h-7 px-2.5 rounded-lg bg-white ring-1 ring-black/10 text-[12px] font-medium">
              Keep
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Delete ${project.title}`}
            className="grid place-items-center w-7 h-7 rounded-lg bg-white/90 ring-1 ring-black/10 text-[#16130F]/60 hover:text-[#B42318]"
          >
            <PiTrashBold className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </motion.article>
  );
}

/* ------------------------------ page ------------------------------ */

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { authUrl } = useContext(ApiContext);
  const projects = useProjects();

  const [user, setUser] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState(() => location.state?.initialPrompt?.trim() || '');
  const [draft, setDraft] = useState(() => location.state?.initialPrompt?.trim() || '');
  const composerRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    axios
      .get(`${authUrl}/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setUser(res.data.user))
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login', { replace: true });
        }
      });
  }, [authUrl, navigate]);

  // Clear the one-shot prompt from history so a refresh doesn't relaunch it.
  useEffect(() => {
    if (location.state?.initialPrompt) navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  const launch = (text) => {
    const prompt = (text ?? '').trim();
    if (!prompt) return;
    setLaunching(true);
    setPending('');
    navigate('/editor', { state: { prompt } });
  };

  const focusComposer = () => {
    setDrawer(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => composerRef.current?.querySelector('textarea')?.focus(), 250);
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const openProject = (id) => navigate(`/editor?project=${id}`);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? projects.filter((p) => `${p.title} ${p.prompt}`.toLowerCase().includes(q)) : projects;
  }, [projects, query]);

  const firstName = user?.name?.split(' ')[0];
  const sidebarProps = { user, projects, onNew: focusComposer, onOpen: openProject, onLogout: logout };

  return (
    <div className="min-h-[100dvh] bg-[#F7F6F2] text-[#16130F] lg:pl-[264px]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[264px] border-r border-black/[0.06]">
        <Sidebar {...sidebarProps} />
      </aside>

      {/* Mobile top bar + drawer */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-[#F7F6F2]/85 backdrop-blur-md border-b border-black/[0.06]">
        <Link to="/" aria-label="DevPilot home">
          <DevPilotWordmark size="sm" />
        </Link>
        <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="grid place-items-center w-10 h-10 rounded-lg hover:bg-black/[0.05]">
          <PiListBold className="w-5 h-5" />
        </button>
      </header>
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              className="lg:hidden fixed inset-0 z-40 bg-[#16130F]/30 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-[86%] max-w-[300px] shadow-2xl"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            >
              <Sidebar {...sidebarProps} onOpen={(id) => { setDrawer(false); openProject(id); }} onClose={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="relative">
        {/* Soft sky wash behind the composer */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[520px] pointer-events-none"
          style={{
            background:
              'radial-gradient(60% 70% at 50% -10%, rgba(120,160,230,.32) 0%, transparent 70%), radial-gradient(40% 50% at 85% 10%, rgba(245,51,63,.08) 0%, transparent 70%)',
          }}
        />

        <div className="relative max-w-[860px] mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-10">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <h1 className="font-display text-[38px] sm:text-[54px] leading-[1.02] tracking-[-0.01em]">
              {greeting()}
              {firstName ? `, ${firstName}.` : '.'}
            </h1>
            <p className="mt-3 text-[16px] sm:text-[17px] text-[#16130F]/55">
              Describe an app. DevPilot plans it, writes the code and runs it in your browser.
            </p>
          </motion.div>

          <div className="mt-8 sm:mt-10 space-y-4">
            <AnimatePresence mode="popLayout">
              {pending && (
                <LaunchCard
                  key="launch"
                  prompt={pending}
                  onLaunch={() => launch(pending)}
                  onCancel={() => {
                    setDraft(pending);
                    setPending('');
                    setTimeout(() => composerRef.current?.querySelector('textarea')?.focus(), 50);
                  }}
                />
              )}
            </AnimatePresence>
            <motion.div
              ref={composerRef}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <PromptComposer id="dashboard-prompt" variant="light" initialValue={draft} onSubmit={launch} busy={launching} />
            </motion.div>
          </div>
        </div>

        <section className="relative max-w-[1160px] mx-auto px-5 sm:px-8 pb-20">
          {projects.length > 0 ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <h2 className="font-display text-[28px] sm:text-[32px] leading-none">
                  Your projects <span className="text-[#16130F]/35 text-[20px] align-middle font-sans tabular-nums">{projects.length}</span>
                </h2>
                {projects.length > 3 && (
                  <label className="relative block sm:w-[260px]">
                    <PiMagnifyingGlassBold className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#16130F]/40" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search projects"
                      aria-label="Search projects"
                      className="w-full h-10 rounded-[11px] bg-white ring-1 ring-black/[0.08] pl-9 pr-3 text-[13.5px] outline-none focus:ring-black/25 transition"
                    />
                  </label>
                )}
              </div>
              {shown.length === 0 ? (
                <p className="py-10 text-center text-[14px] text-[#16130F]/50">No projects match “{query}”.</p>
              ) : (
                <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  <AnimatePresence>
                    {shown.map((p, i) => (
                      <ProjectCard key={p.id} project={p} index={i} onOpen={openProject} onDelete={deleteProject} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
              <p className="mt-6 flex items-center gap-1.5 text-[12.5px] text-[#16130F]/40">
                <PiFolderOpenDuotone className="w-4 h-4" /> Projects are saved in this browser.
              </p>
            </>
          ) : (
            <div>
              <div className="flex items-center gap-3 mb-5">
                <DevPilotLogo className="w-7 h-7" alt="" />
                <div>
                  <h2 className="text-[15px] font-semibold">No projects yet</h2>
                  <p className="text-[13.5px] text-[#16130F]/55">Here is what happens when you press build. Click around, it is interactive.</p>
                </div>
              </div>
              <div className="sky-panel rounded-[24px] overflow-hidden px-2 py-5 sm:px-8 sm:py-9">
                <Harness onPromptSubmit={(p) => (p ? launch(p) : focusComposer())} />
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
