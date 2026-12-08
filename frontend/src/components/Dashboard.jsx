import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Crown,
  FolderOpen,
  Image as ImageIcon,
  Leaf,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Send,
  Trash2,
  X,
  Zap,
} from 'lucide-react';

import { ApiContext } from '../context/ApiContext';
import DevPilotLogo, { DevPilotWordmark } from './DevPilotLogo';
import { ProfileDialog, SettingsDialog, UserMenu } from './AccountMenu';
import PromptComposer from './PromptComposer';
import PlansModal from './billing/PlansModal';
import { Harness } from './BuildDemo';
import { deleteProject, listProjects, loadThumb, timeAgo } from '../utils/projects';
import { ProjectGlyph, projectKind } from '../utils/projectKind';
import { openEditor, takeDraft } from '../utils/draft';

/* ------------------------------ helpers ------------------------------ */

const PLAN_META = {
  free: { name: 'Free plan', icon: Leaf, tone: 'bg-[#F1EFEA] text-[#16130F]/70', sub: 'Upgrade for more builds' },
  starter: { name: 'Starter', icon: Send, tone: 'bg-[#E9EEFF] text-[#2B5BFF]', sub: 'Manage your plan' },
  pro: { name: 'Pro', icon: Zap, tone: 'bg-[#2B5BFF] text-white', sub: 'Manage your plan' },
  business: { name: 'Business', icon: Crown, tone: 'bg-[#16130F] text-[#D9F99D]', sub: 'Manage your plan' },
};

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

/* ------------------------------ sidebar ------------------------------ */

const SIDEBAR_KEY = 'devpilot.sidebar.collapsed';

function Sidebar({ user, projects, onNew, onOpen, onLogout, onClose, onPlans, onProfile, onSettings, collapsed = false, onToggle }) {
  const plan = PLAN_META[user?.plan] ?? PLAN_META.free;
  const PlanIcon = plan.icon;
  return (
    <div className="h-full flex flex-col bg-[#F3F1EC]">
      <div className={`h-16 flex items-center ${collapsed ? 'flex-col justify-center gap-0 px-0 h-auto pt-4 pb-2' : 'justify-between px-5'}`}>
        <Link to="/" aria-label="DevPilot home" className="shrink-0">
          {collapsed ? <DevPilotLogo className="w-8 h-8 rounded-[9px]" alt="DevPilot" /> : <DevPilotWordmark size="sm" />}
        </Link>
        {onClose ? (
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid place-items-center w-9 h-9 rounded-lg hover:bg-black/[0.05]">
            <X className="w-4 h-4" />
          </button>
        ) : (
          onToggle && (
            <button
              type="button"
              onClick={onToggle}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar  ⌘B' : 'Collapse sidebar  ⌘B'}
              className={`grid place-items-center w-8 h-8 rounded-lg text-[#16130F]/45 hover:text-[#16130F] hover:bg-black/[0.05] transition cursor-pointer ${collapsed ? 'mt-3' : ''}`}
            >
              {collapsed ? <PanelLeftOpen className="w-[18px] h-[18px]" strokeWidth={1.9} /> : <PanelLeftClose className="w-[18px] h-[18px]" strokeWidth={1.9} />}
            </button>
          )
        )}
      </div>

      <div className={collapsed ? 'px-3 mt-1' : 'px-3'}>
        <button
          type="button"
          onClick={onNew}
          aria-label="New project"
          title={collapsed ? 'New project' : undefined}
          className={`w-full h-10 rounded-[11px] flex items-center justify-center gap-2 bg-[#16130F] text-white text-[13.5px] font-semibold hover:bg-black transition-colors cursor-pointer`}
        >
          <Plus className="w-4 h-4" strokeWidth={2.4} /> {!collapsed && 'New project'}
        </button>
      </div>

      {!collapsed && <div className="mt-6 px-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16130F]/40">Recent</div>}
      <nav className={`${collapsed ? 'mt-4 px-3' : 'mt-2 px-2'} flex-1 min-h-0 overflow-y-auto pb-4 [scrollbar-width:thin]`}>
        {projects.length === 0 ? (
          !collapsed && <p className="px-3 py-2 text-[13px] leading-relaxed text-[#16130F]/45">Projects you build show up here.</p>
        ) : (
          projects.slice(0, 14).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onOpen(p.id)}
              title={collapsed ? p.title : undefined}
              aria-label={collapsed ? `Open ${p.title}` : undefined}
              className={`group w-full flex items-center gap-2.5 h-10 rounded-[10px] text-left text-[13.5px] text-[#16130F]/75 hover:bg-white hover:text-[#16130F] hover:shadow-[0_1px_2px_rgba(22,19,15,.08)] transition cursor-pointer ${collapsed ? 'justify-center px-0' : 'px-2'}`}
            >
              <ProjectGlyph project={p} size="sm" />
              {!collapsed && (
                <>
                  <span className="truncate flex-1">{p.title}</span>
                  <span className="text-[11px] text-[#16130F]/35 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">{timeAgo(p.updatedAt)}</span>
                </>
              )}
            </button>
          ))
        )}
      </nav>

      <div className={`${collapsed ? 'px-2.5 py-3' : 'p-3'} space-y-2 border-t border-black/[0.06]`}>
        <button
          type="button"
          onClick={onPlans}
          title={collapsed ? `${plan.name}: ${plan.sub}` : undefined}
          aria-label={collapsed ? plan.name : undefined}
          className={`w-full flex items-center gap-3 rounded-xl bg-white ring-1 ring-black/[0.06] hover:ring-black/15 transition text-left cursor-pointer ${collapsed ? 'justify-center p-1.5' : 'px-3 py-2.5'}`}
        >
          <span className={`grid place-items-center w-8 h-8 rounded-lg shrink-0 ${plan.tone}`}>
            <PlanIcon className="w-4 h-4" strokeWidth={2.2} />
          </span>
          {!collapsed && (
            <>
              <span className="flex-1 min-w-0">
                <span className="block text-[13px] font-semibold text-[#16130F]">{plan.name}</span>
                <span className="block text-[11.5px] text-[#16130F]/50">{plan.sub}</span>
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#16130F]/40" />
            </>
          )}
        </button>
        <UserMenu user={user} collapsed={collapsed} onProfile={onProfile} onSettings={onSettings} onPlans={onPlans} onLogout={onLogout} />
      </div>
    </div>
  );
}

/* ------------------------------ launch ------------------------------ */

const LAUNCH_MS = 3200;

function LaunchCard({ draft, onLaunch, onCancel }) {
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
  const images = (draft.attachments || []).filter((a) => a.kind === 'image');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-[22px] bg-[#0B1430]/70 backdrop-blur-xl ring-1 ring-white/15 text-white p-5 sm:p-6 shadow-[0_30px_60px_-30px_rgba(7,17,56,.8)] text-left"
    >
      <div className="text-[12.5px] text-white/55">Picking up your idea from the homepage</div>
      <div className="mt-2 flex gap-3 items-start">
        {images.length > 0 && <img src={images[0].thumb} alt="" className="w-14 h-14 rounded-xl object-cover ring-1 ring-white/20 shrink-0" />}
        <p className="font-display text-[21px] sm:text-[25px] leading-[1.18]">“{draft.text}”</p>
      </div>
      <div className="mt-5 h-1 rounded-full bg-white/10 overflow-hidden">
        {!reduce && <motion.div className="h-full bg-white rounded-full" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: LAUNCH_MS / 1000, ease: 'linear' }} />}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={onLaunch} className="h-10 px-4 rounded-full bg-white text-[#16130F] text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-[#F3F1EC] cursor-pointer">
          Build it now <ArrowRight className="w-4 h-4" />
        </button>
        <button type="button" onClick={onCancel} className="h-10 px-4 rounded-full text-[14px] font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
          Edit first
        </button>
        {!reduce && <span className="ml-auto text-[12px] text-white/45">Starting automatically…</span>}
      </div>
    </motion.div>
  );
}

/* ------------------------------ projects ------------------------------ */

function ProjectCard({ project, onOpen, onDelete, index }) {
  const [confirming, setConfirming] = useState(false);
  const kind = projectKind(project);
  const Icon = kind.icon;
  const thumb = loadThumb(project.id);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 8) * 0.04 }}
      className="group relative rounded-[18px] bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(22,19,15,.04)] hover:shadow-[0_18px_40px_-22px_rgba(22,19,15,.35)] hover:-translate-y-0.5 transition-[box-shadow,transform] duration-300 overflow-hidden"
    >
      <button type="button" onClick={() => onOpen(project.id)} className="block w-full text-left cursor-pointer" aria-label={`Open ${project.title}`}>
        {thumb ? (
          <div className="relative h-[170px] overflow-hidden bg-[#F3F1EC]">
            {/* Snapshot of the running app, taken in the editor */}
            <img src={thumb} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/35 to-transparent" />
            <span className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 h-6 pl-1 pr-2.5 rounded-full bg-white/90 backdrop-blur text-[10.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: kind.tint }}>
              <ProjectGlyph project={project} size="sm" />
              {kind.label}
            </span>
          </div>
        ) : (
        <div className="relative h-[170px] overflow-hidden" style={{ background: `linear-gradient(150deg, ${kind.bg} 0%, #FBFAF7 85%)` }}>
          {/* Oversized watermark of the project type */}
          <Icon className="absolute -right-6 -bottom-8 w-40 h-40 opacity-[0.09] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105" style={{ color: kind.tint }} strokeWidth={1.4} />
          <div className="absolute left-5 top-5">
            <ProjectGlyph project={project} size="lg" />
          </div>
          <span className="absolute left-5 bottom-4 text-[11px] font-semibold uppercase tracking-[0.1em]" style={{ color: kind.tint }}>
            {kind.label}
          </span>
        </div>
        )}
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
            <button type="button" onClick={() => onDelete(project.id)} className="h-7 px-2.5 rounded-lg bg-[#B42318] text-white text-[12px] font-medium cursor-pointer">
              Delete
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="h-7 px-2.5 rounded-lg bg-white ring-1 ring-black/10 text-[12px] font-medium cursor-pointer">
              Keep
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Delete ${project.title}`}
            className="grid place-items-center w-7 h-7 rounded-lg bg-white/90 ring-1 ring-black/10 text-[#16130F]/60 hover:text-[#B42318] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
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
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_KEY) === '1');
  const [dialog, setDialog] = useState(null); // 'profile' | 'settings'
  const toggleSidebar = () =>
    setCollapsed((c) => {
      localStorage.setItem(SIDEBAR_KEY, c ? '0' : '1');
      return !c;
    });
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [launching, setLaunching] = useState(false);
  const [query, setQuery] = useState('');
  const [plansOpen, setPlansOpen] = useState(() => new URLSearchParams(location.search).has('upgrade'));
  const upgradeHint = useMemo(() => new URLSearchParams(location.search).get('upgrade'), [location.search]);

  // A prompt handed over from the landing page (text only via router state, or the full draft via session storage).
  const [pending, setPending] = useState(() => {
    const d = takeDraft();
    if (d?.text?.trim() || d?.attachments?.length) return d;
    const text = location.state?.initialPrompt?.trim();
    return text ? { text, attachments: [] } : null;
  });
  const [draft, setDraft] = useState({ text: '', attachments: undefined });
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

  // Clear one-shot navigation state so a refresh doesn't relaunch it.
  useEffect(() => {
    if (location.state?.initialPrompt) navigate(location.pathname + location.search, { replace: true, state: null });
  }, [location.pathname, location.search, location.state, navigate]);

  const launch = (input) => {
    const d = typeof input === 'string' ? { text: input, attachments: [] } : input;
    if (!d?.text?.trim() && !d?.attachments?.length) return;
    setLaunching(true);
    setPending(null);
    openEditor({ prompt: d.text.trim(), attachments: d.attachments || [], model: d.model, mode: d.mode });
  };

  const focusComposer = () => {
    setDrawer(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => composerRef.current?.querySelector('textarea')?.focus(), 250);
  };

  const closePlans = () => {
    setPlansOpen(false);
    if (upgradeHint !== null) navigate('/dashboard', { replace: true });
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const openProject = (id) => window.location.assign(`/editor?project=${id}`);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? projects.filter((p) => `${p.title} ${p.prompt} ${projectKind(p).label}`.toLowerCase().includes(q)) : projects;
  }, [projects, query]);

  const firstName = user?.name?.split(' ')[0];
  const sidebarProps = {
    user,
    projects,
    onNew: focusComposer,
    onOpen: openProject,
    onLogout: logout,
    onPlans: () => { setDrawer(false); setPlansOpen(true); },
    onProfile: () => { setDrawer(false); setDialog('profile'); },
    onSettings: () => { setDrawer(false); setDialog('settings'); },
  };
  const hasProjects = projects.length > 0;

  return (
    <div className={`min-h-[100dvh] bg-[#F7F6F2] text-[#16130F] transition-[padding] duration-300 ease-out ${collapsed ? 'lg:pl-[72px]' : 'lg:pl-[264px]'}`}>
      <aside className={`hidden lg:block fixed inset-y-0 left-0 border-r border-black/[0.06] z-20 transition-[width] duration-300 ease-out ${collapsed ? 'w-[72px]' : 'w-[264px]'}`}>
        <Sidebar {...sidebarProps} collapsed={collapsed} onToggle={toggleSidebar} />
      </aside>

      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-[#F7F6F2]/85 backdrop-blur-md border-b border-black/[0.06]">
        <Link to="/" aria-label="DevPilot home">
          <DevPilotWordmark size="sm" />
        </Link>
        <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="grid place-items-center w-10 h-10 rounded-lg hover:bg-black/[0.05]">
          <MenuIcon className="w-5 h-5" />
        </button>
      </header>
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="lg:hidden fixed inset-0 z-40 bg-[#16130F]/30 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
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

      <main>
        {/* Full-bleed sky band with the composer */}
        <section
          className="dash-sky relative z-10 min-h-[calc(100dvh-56px)] lg:min-h-[100dvh] flex flex-col justify-center"
        >
          <div className="relative z-10 px-5 sm:px-8 py-16 sm:py-20 -translate-y-[4vh]">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="text-center">
              <h1 className="font-display text-white text-[38px] sm:text-[54px] lg:text-[62px] leading-[1.02] tracking-[-0.01em] [text-shadow:0_2px_24px_rgba(7,17,56,.35)]">
                {greeting()}
                {firstName ? `, ${firstName}.` : '.'}
              </h1>
              <p className="mt-3 text-[16px] sm:text-[18px] text-white/85 [text-shadow:0_1px_12px_rgba(7,17,56,.4)]">What are we building today?</p>
            </motion.div>

            <div className="mt-8 sm:mt-10 max-w-[780px] mx-auto space-y-4">
              <AnimatePresence mode="popLayout">
                {pending && (
                  <LaunchCard
                    key="launch"
                    draft={pending}
                    onLaunch={() => launch(pending)}
                    onCancel={() => {
                      setDraft({ text: pending.text, attachments: pending.attachments });
                      setPending(null);
                      setTimeout(() => composerRef.current?.querySelector('textarea')?.focus(), 50);
                    }}
                  />
                )}
              </AnimatePresence>
              <motion.div ref={composerRef} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}>
                <PromptComposer id="dashboard-prompt" variant="sky" initialValue={draft.text} initialAttachments={draft.attachments} onSubmit={launch} busy={launching} />
              </motion.div>
            </div>
          </div>
          <div className="sky-hero-fade absolute inset-x-0 bottom-0 h-[34%] pointer-events-none" />
          <button
            type="button"
            onClick={() => document.getElementById(hasProjects ? 'your-projects' : 'how-it-builds')?.scrollIntoView({ behavior: 'smooth' })}
            className="group absolute z-10 bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[12.5px] font-medium text-[#16130F]/55 hover:text-[#16130F] transition-colors cursor-pointer"
          >
            {hasProjects ? (
              <span>
                Your projects <span className="tabular-nums text-[#16130F]/40">{projects.length}</span>
              </span>
            ) : (
              'See how DevPilot builds'
            )}
            <span className="grid place-items-center w-8 h-8 rounded-full bg-white/80 ring-1 ring-black/[0.08] shadow-sm group-hover:translate-y-0.5 transition-transform">
              <ChevronDown className="w-4 h-4" />
            </span>
          </button>
        </section>

        {hasProjects ? (
          <section id="your-projects" className="relative px-5 sm:px-8 lg:px-10 pt-10 sm:pt-14 pb-20 min-h-[60dvh] scroll-mt-2">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <h2 className="font-display text-[28px] sm:text-[32px] leading-none">
                Your projects <span className="text-[#16130F]/35 text-[20px] align-middle font-sans tabular-nums">{projects.length}</span>
              </h2>
              <div className="flex items-center gap-2">
                {projects.length > 3 && (
                  <label className="relative block flex-1 sm:w-[280px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#16130F]/40" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search projects"
                      aria-label="Search projects"
                      className="w-full h-10 rounded-full bg-white ring-1 ring-black/[0.08] pl-9 pr-3 text-[13.5px] outline-none focus:ring-black/25 transition"
                    />
                  </label>
                )}
                <button type="button" onClick={focusComposer} className="h-10 px-4 rounded-full bg-white ring-1 ring-black/[0.08] text-[13.5px] font-medium inline-flex items-center gap-1.5 hover:ring-black/20 cursor-pointer">
                  <Plus className="w-4 h-4" /> New
                </button>
              </div>
            </div>
            {shown.length === 0 ? (
              <p className="py-10 text-center text-[14px] text-[#16130F]/50">No projects match “{query}”.</p>
            ) : (
              <motion.div layout className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4 sm:gap-5">
                <AnimatePresence>
                  {shown.map((p, i) => (
                    <ProjectCard key={p.id} project={p} index={i} onOpen={openProject} onDelete={deleteProject} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
            <p className="mt-6 flex items-center gap-1.5 text-[12.5px] text-[#16130F]/40">
              <FolderOpen className="w-4 h-4" /> Projects are saved in this browser.
            </p>
          </section>
        ) : (
          <section id="how-it-builds" className="relative pt-12 sm:pt-16 scroll-mt-4">
            <div className="px-5 sm:px-8 lg:px-10 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-[28px] sm:text-[32px] leading-none">No projects yet</h2>
                <p className="mt-2 text-[14px] text-[#16130F]/55">Here is what happens when you press build. It plans, writes the code, tests it and fixes what breaks. Click around.</p>
              </div>
              <button type="button" onClick={focusComposer} className="self-start sm:self-auto h-10 px-4 rounded-full bg-[#16130F] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 hover:bg-black cursor-pointer">
                <ImageIcon className="w-4 h-4" /> Start from a screenshot
              </button>
            </div>
            {/* Edge-to-edge demo */}
            <div className="sky-panel px-3 py-6 sm:px-8 sm:py-10 lg:px-10">
              <Harness wide onPromptSubmit={(p) => (p ? launch(p) : focusComposer())} />
            </div>
          </section>
        )}
      </main>

      <ProfileDialog open={dialog === 'profile'} onClose={() => setDialog(null)} user={user} onSaved={(u) => u && setUser(u)} />
      <SettingsDialog open={dialog === 'settings'} onClose={() => setDialog(null)} />
      <PlansModal
        open={plansOpen}
        onClose={closePlans}
        user={user}
        initialPlan={upgradeHint}
        initialYearly={new URLSearchParams(location.search).get('cycle') === 'yearly'}
        onUpgraded={(u) => u && setUser(u)}
      />
    </div>
  );
}
