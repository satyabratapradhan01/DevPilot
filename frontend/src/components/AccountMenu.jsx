import { useContext, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronsUpDown, CreditCard, Loader2, LogOut, Settings, Trash2, UserRound, X } from 'lucide-react';
import { SiGithub, SiGoogle } from 'react-icons/si';

import { ApiContext } from '../context/ApiContext';
import { MODELS, MODES, loadPrefs, savePrefs } from '../utils/draft';
import { deleteProject, listProjects } from '../utils/projects';

const PLAN_NAMES = { free: 'Free', starter: 'Starter', pro: 'Pro', business: 'Business' };

export function Avatar({ user, size = 'w-8 h-8', text = 'text-[12px]' }) {
  const [broken, setBroken] = useState(false);
  const initials = (user?.name || user?.email || '?')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  if (user?.avatar && !broken) {
    return <img src={user.avatar} alt="" onError={() => setBroken(true)} referrerPolicy="no-referrer" className={`${size} shrink-0 rounded-full object-cover ring-1 ring-black/10`} />;
  }
  return <span className={`${size} ${text} shrink-0 rounded-full grid place-items-center bg-[#16130F] text-white font-semibold`}>{initials}</span>;
}

/* ------------------------------ menu ------------------------------ */

/**
 * The account row at the bottom of the sidebar. Opens a menu with profile,
 * settings, plan and log out. `collapsed` shows only the avatar.
 */
export function UserMenu({ user, collapsed, onProfile, onSettings, onPlans, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const pick = (fn) => () => {
    setOpen(false);
    fn?.();
  };
  const items = [
    { label: 'My profile', icon: UserRound, onClick: onProfile },
    { label: 'Settings', icon: Settings, onClick: onSettings },
    { label: 'Plan & billing', icon: CreditCard, onClick: onPlans },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        title={collapsed ? user?.name || 'Account' : undefined}
        className={`w-full flex items-center gap-2.5 rounded-xl text-left transition cursor-pointer ${collapsed ? 'justify-center p-1.5' : 'px-2 py-1.5'} ${open ? 'bg-white shadow-[0_1px_2px_rgba(22,19,15,.08)]' : 'hover:bg-white/70'}`}
      >
        <Avatar user={user} />
        {!collapsed && (
          <>
            <span className="flex-1 min-w-0">
              <span className="block text-[13px] font-medium text-[#16130F] truncate">{user?.name || 'Your account'}</span>
              <span className="block text-[11.5px] text-[#16130F]/45 truncate">{user?.email || ' '}</span>
            </span>
            <ChevronsUpDown className="w-3.5 h-3.5 text-[#16130F]/40 shrink-0" />
          </>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute bottom-[calc(100%+8px)] z-50 w-[244px] rounded-2xl bg-white p-1.5 ring-1 ring-black/[0.08] shadow-[0_24px_50px_-20px_rgba(22,19,15,.4)] ${collapsed ? 'left-0' : 'left-0 right-0 w-auto'}`}
          >
            <div className="flex items-center gap-2.5 px-2.5 py-2">
              <Avatar user={user} size="w-9 h-9" />
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#16130F] truncate">{user?.name || 'Your account'}</div>
                <div className="text-[11.5px] text-[#16130F]/50 truncate">{user?.email}</div>
              </div>
            </div>
            <div className="my-1 h-px bg-black/[0.06]" />
            {items.map(({ label, icon, onClick }) => {
              const Icon = icon;
              return (
              <button
                key={label}
                type="button"
                role="menuitem"
                onClick={pick(onClick)}
                className="w-full flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-[13px] text-[#16130F]/80 hover:bg-[#F3F1EC] hover:text-[#16130F] cursor-pointer"
              >
                <Icon className="w-4 h-4 text-[#16130F]/55" strokeWidth={2} />
                {label}
                {label === 'Plan & billing' && (
                  <span className="ml-auto text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-[#F3F1EC] text-[#16130F]/60">{PLAN_NAMES[user?.plan] || 'Free'}</span>
                )}
              </button>
              );
            })}
            <div className="my-1 h-px bg-black/[0.06]" />
            <button
              type="button"
              role="menuitem"
              onClick={pick(onLogout)}
              className="w-full flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-[13px] text-[#B42318] hover:bg-[#FDECEC] cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={2} />
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------ dialog ------------------------------ */

function Dialog({ open, onClose, title, children, width = 460 }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center p-4">
          <motion.div className="absolute inset-0 bg-[#16130F]/35 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-h-[88dvh] overflow-y-auto rounded-[24px] bg-[#FBFAF7] ring-1 ring-black/[0.06] shadow-[0_40px_80px_-30px_rgba(22,19,15,.5)]"
            style={{ maxWidth: width }}
          >
            <div className="flex items-center justify-between px-6 pt-5">
              <h2 className="font-display text-[24px] leading-none text-[#16130F]">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="grid place-items-center w-9 h-9 rounded-full text-[#16130F]/55 hover:bg-black/[0.05] hover:text-[#16130F] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-6 pb-6 pt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

const fieldCls = 'mt-1.5 w-full h-11 rounded-xl bg-white px-3.5 text-[14px] text-[#16130F] ring-1 ring-black/[0.08] outline-none focus:ring-2 focus:ring-[#16130F]/25 transition';

/* ------------------------------ profile ------------------------------ */

export function ProfileDialog({ open, onClose, user, onSaved }) {
  const { authUrl } = useContext(ApiContext);
  const [name, setName] = useState('');
  const [profession, setProfession] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(user?.name || '');
      setProfession(user?.profession || '');
      setState('idle');
      setError('');
    }
  }, [open, user]);

  const dirty = name.trim() !== (user?.name || '') || profession.trim() !== (user?.profession || '');
  const save = async (e) => {
    e.preventDefault();
    setState('saving');
    setError('');
    try {
      const res = await axios.patch(`${authUrl}/me`, { name, profession }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      onSaved?.(res.data.user);
      setState('saved');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your profile.');
      setState('idle');
    }
  };

  const signIn = [user?.googleId && { icon: SiGoogle, label: 'Google' }, user?.githubId && { icon: SiGithub, label: 'GitHub' }].filter(Boolean);
  const since = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : null;

  return (
    <Dialog open={open} onClose={onClose} title="My profile">
      <div className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-black/[0.06]">
        <Avatar user={user} size="w-14 h-14" text="text-[18px]" />
        <div className="min-w-0">
          <div className="text-[16px] font-semibold text-[#16130F] truncate">{user?.name || 'Your account'}</div>
          <div className="text-[13px] text-[#16130F]/55 truncate">{user?.email}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11.5px]">
            <span className="px-2 py-0.5 rounded-full bg-[#16130F] text-white font-semibold">{PLAN_NAMES[user?.plan] || 'Free'} plan</span>
            {since && <span className="px-2 py-0.5 rounded-full bg-[#F3F1EC] text-[#16130F]/60">Since {since}</span>}
          </div>
        </div>
      </div>

      <form onSubmit={save} className="mt-5 space-y-4">
        <label className="block text-[12.5px] font-medium text-[#16130F]/65">
          Name
          <input value={name} onChange={(e) => (setName(e.target.value), setState('idle'))} maxLength={80} className={fieldCls} />
        </label>
        <label className="block text-[12.5px] font-medium text-[#16130F]/65">
          What you do
          <input value={profession} onChange={(e) => (setProfession(e.target.value), setState('idle'))} maxLength={80} placeholder="Founder, designer, engineer…" className={fieldCls} />
        </label>
        <div className="block text-[12.5px] font-medium text-[#16130F]/65">
          Email
          <div className={`${fieldCls} flex items-center text-[#16130F]/55 bg-[#F3F1EC]`}>{user?.email}</div>
        </div>
        {signIn.length > 0 && (
          <div className="flex items-center gap-2 text-[12.5px] text-[#16130F]/55">
            Connected sign-in:
            {signIn.map((s) => {
              const Icon = s.icon;
              return (
                <span key={s.label} className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-white ring-1 ring-black/[0.08] text-[#16130F]/75">
                  <Icon className="w-3 h-3" /> {s.label}
                </span>
              );
            })}
          </div>
        )}
        {error && <p className="text-[12.5px] text-[#B42318]">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="pill-white h-10 px-4 text-[13.5px] font-semibold">
            Close
          </button>
          <button type="submit" disabled={!dirty || state === 'saving' || !name.trim()} className="pill-ink h-10 px-5 text-[13.5px] font-semibold disabled:opacity-50">
            {state === 'saving' ? <Loader2 className="w-4 h-4 animate-spin" /> : state === 'saved' ? <Check className="w-4 h-4" /> : null}
            {state === 'saved' ? 'Saved' : 'Save changes'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

/* ------------------------------ settings ------------------------------ */

function Choice({ options, value, onChange }) {
  return (
    <div className="mt-2 grid gap-1.5">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={on}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left ring-1 transition cursor-pointer ${on ? 'bg-white ring-[#16130F]/70 shadow-[0_1px_2px_rgba(22,19,15,.08)]' : 'bg-white/60 ring-black/[0.07] hover:ring-black/20'}`}
          >
            <span className={`grid place-items-center w-4 h-4 rounded-full ring-1 shrink-0 ${on ? 'bg-[#16130F] ring-[#16130F]' : 'ring-black/25'}`}>
              {on && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
            </span>
            <span className="min-w-0">
              <span className="block text-[13.5px] font-semibold text-[#16130F]">{o.label}</span>
              <span className="block text-[12px] text-[#16130F]/50">{o.hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function SettingsDialog({ open, onClose }) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [confirming, setConfirming] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (open) {
      setPrefs(loadPrefs());
      setConfirming(false);
      setCount(listProjects().length);
    }
  }, [open]);

  const update = (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    savePrefs(next);
  };

  const wipe = () => {
    listProjects().forEach((p) => deleteProject(p.id));
    setCount(0);
    setConfirming(false);
  };

  return (
    <Dialog open={open} onClose={onClose} title="Settings" width={520}>
      <section>
        <h3 className="text-[13px] font-semibold text-[#16130F]">Default model</h3>
        <p className="text-[12.5px] text-[#16130F]/50">Used for new prompts. You can still switch per prompt.</p>
        <Choice options={MODELS} value={prefs.model} onChange={(model) => update({ model })} />
      </section>
      <section className="mt-6">
        <h3 className="text-[13px] font-semibold text-[#16130F]">Default mode</h3>
        <Choice options={MODES} value={prefs.mode} onChange={(mode) => update({ mode })} />
      </section>
      <section className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-black/[0.06]">
        <h3 className="text-[13px] font-semibold text-[#16130F]">Projects in this browser</h3>
        <p className="mt-0.5 text-[12.5px] text-[#16130F]/50">
          {count} project{count === 1 ? '' : 's'} saved locally. Export or push to GitHub to keep a copy elsewhere.
        </p>
        {count > 0 &&
          (confirming ? (
            <div className="mt-3 flex items-center gap-2">
              <button type="button" onClick={wipe} className="h-9 px-3.5 rounded-full bg-[#B42318] text-white text-[13px] font-semibold cursor-pointer">
                Delete {count} project{count === 1 ? '' : 's'}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="pill-white h-9 px-3.5 text-[13px] font-semibold">
                Keep them
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className="mt-3 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[13px] font-semibold text-[#B42318] ring-1 ring-[#B42318]/25 hover:bg-[#FDECEC] cursor-pointer">
              <Trash2 className="w-3.5 h-3.5" /> Delete all projects
            </button>
          ))}
      </section>
    </Dialog>
  );
}
