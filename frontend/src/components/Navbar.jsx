import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  PiArrowRightBold,
  PiAtomDuotone,
  PiBrowserDuotone,
  PiCaretDownBold,
  PiChartLineUpDuotone,
  PiChatsCircleDuotone,
  PiCodeDuotone,
  PiGithubLogoDuotone,
  PiListBold,
  PiPlayCircleDuotone,
  PiQuestionDuotone,
  PiTerminalWindowDuotone,
  PiXBold,
  PiBookOpenTextDuotone,
} from 'react-icons/pi';
import { DevPilotWordmark } from './DevPilotLogo';

const REPO_URL = 'https://github.com/satyabratapradhan01/DevPilot';

const MENUS = [
  {
    label: 'Product',
    items: [
      { icon: PiPlayCircleDuotone, title: 'How it works', desc: 'Prompt, generate, preview in three steps', href: '#how-it-works' },
      { icon: PiCodeDuotone, title: 'Code editor', desc: 'Every file, editable in Monaco', href: '#features' },
      { icon: PiTerminalWindowDuotone, title: 'In-browser runtime', desc: 'npm and Vite inside a WebContainer', href: '#features' },
      { icon: PiChatsCircleDuotone, title: 'Follow-up chat', desc: 'Refine the project in conversation', href: '#features' },
    ],
  },
  {
    label: 'Use cases',
    items: [
      { icon: PiAtomDuotone, title: 'Web apps', desc: 'Boards, trackers, tools', href: '#examples' },
      { icon: PiBrowserDuotone, title: 'Websites', desc: 'Landing pages and portfolios', href: '#examples' },
      { icon: PiChartLineUpDuotone, title: 'Dashboards', desc: 'KPIs, tables and charts', href: '#examples' },
      { icon: PiTerminalWindowDuotone, title: 'Node APIs', desc: 'Express services and webhooks', href: '#examples' },
    ],
  },
  {
    label: 'Resources',
    items: [
      { icon: PiBookOpenTextDuotone, title: 'Documentation', desc: 'Setup, architecture and API', href: `${REPO_URL}#readme`, external: true },
      { icon: PiGithubLogoDuotone, title: 'GitHub', desc: 'Star the source code', href: REPO_URL, external: true },
      { icon: PiQuestionDuotone, title: 'FAQ', desc: 'Answers to common questions', href: '#faq' },
    ],
  },
];

const TWINKLE_STARS = [
  { left: '4%', top: '26%', size: 2.5, color: '#CFE2FF', duration: 2.8, delay: 0 },
  { left: '9%', top: '68%', size: 2.5, color: '#FFFFFF', duration: 2.2, delay: 0.7 },
  { left: '14%', top: '34%', size: 2, color: '#8FB0FF', duration: 3.1, delay: 1.4 },
  { left: '19%', top: '72%', size: 3, color: '#FFFFFF', duration: 3.4, delay: 0.4 },
  { left: '25%', top: '22%', size: 2.5, color: '#FFD6D9', duration: 2.5, delay: 1.1 },
  { left: '31%', top: '78%', size: 2, color: '#CFE2FF', duration: 2.9, delay: 1.9 },
  { left: '72%', top: '24%', size: 2.5, color: '#FFFFFF', duration: 2.6, delay: 0.5 },
  { left: '77%', top: '74%', size: 3, color: '#CFE2FF', duration: 3.2, delay: 1.2 },
  { left: '83%', top: '28%', size: 2, color: '#8FB0FF', duration: 2.4, delay: 1.8 },
  { left: '88%', top: '66%', size: 3, color: '#FFFFFF', duration: 3.0, delay: 0.3 },
  { left: '93%', top: '24%', size: 2.5, color: '#FFFFFF', duration: 3.6, delay: 0.9 },
  { left: '96%', top: '70%', size: 2.5, color: '#FFD6D9', duration: 2.7, delay: 1.6 },
];

function AnnouncementBar() {
  const reduce = useReducedMotion();

  return (
    <div className="announce-bar relative h-11 flex items-center justify-center px-4 overflow-hidden">
      {/* Twinkling starfield backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {TWINKLE_STARS.map((s, idx) => (
          <motion.span
            key={idx}
            style={{ left: s.left, top: s.top, width: s.size, height: s.size, backgroundColor: s.color }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            initial={{ opacity: 0.4 }}
            animate={
              reduce
                ? undefined
                : {
                    opacity: [0.2, 0.9, 0.2],
                    scale: [0.8, 1.35, 0.8],
                  }
            }
            transition={{
              duration: s.duration,
              delay: s.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* Periodic shooting star streak */}
        {!reduce && (
          <motion.span
            className="absolute top-[30%] left-0 h-[1.5px] w-16 rounded-full bg-gradient-to-r from-transparent via-white/80 to-[#CFE2FF]"
            initial={{ x: '-12vw', opacity: 0 }}
            animate={{ x: ['-12vw', '112vw'], opacity: [0, 0.9, 0.9, 0] }}
            transition={{
              duration: 1.9,
              repeat: Infinity,
              repeatDelay: 4.5,
              ease: 'easeOut',
            }}
          />
        )}
      </div>

      <a
        href="#how-it-works"
        className="group/bar relative z-10 flex items-center gap-3 sm:gap-4 text-white/90 hover:text-white transition-colors"
      >
        <span className="hidden sm:inline-flex items-center gap-2">
          <span className="relative flex w-2 h-2">
            <span className="absolute inset-0 rounded-full bg-[#3DDC84] animate-ping opacity-60" />
            <span className="relative w-2 h-2 rounded-full bg-[#3DDC84]" />
          </span>
          <span className="eyebrow text-[10.5px] text-white/65">DevPilot, Live</span>
        </span>
        <span className="hidden sm:block h-4 w-px bg-white/15" />
        <span className="text-[13px] sm:text-sm text-white/85">
          <span className="font-mono text-[15px] text-white mr-1.5 tracking-tight">Prompt → Code → Preview</span>
          <span className="hidden md:inline">all inside your browser</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 text-[12.5px] font-semibold text-[#16130F] shadow-sm transition-transform duration-200 group-hover/bar:-translate-y-px">
          See how
          <PiArrowRightBold className="w-3 h-3 transition-transform duration-200 group-hover/bar:translate-x-0.5" />
        </span>
      </a>
    </div>
  );
}

function MenuItem({ item, onNavigate }) {
  const Icon = item.icon;
  return (
    <a
      href={item.href}
      onClick={onNavigate}
      {...(item.external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className="group flex items-start gap-3 rounded-xl p-2.5 hover:bg-[#F3F1EC] transition-colors"
    >
      <span className="grid place-items-center w-9 h-9 shrink-0 rounded-[10px] bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(22,19,15,.06)] text-[#0B2E9E] group-hover:bg-[#0B2E9E] group-hover:text-white transition-colors">
        <Icon className="w-[19px] h-[19px]" />
      </span>
      <span className="min-w-0">
        <span className="block text-[14.5px] font-medium text-[#16130F]">{item.title}</span>
        <span className="block text-[13px] text-[#16130F]/55 leading-snug">{item.desc}</span>
      </span>
    </a>
  );
}

function DesktopMenu({ menu, open, onOpen, onClose }) {
  const closeTimer = useRef(null);
  const enter = () => {
    clearTimeout(closeTimer.current);
    onOpen();
  };
  const leave = () => {
    closeTimer.current = setTimeout(onClose, 120);
  };

  return (
    <div className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => (open ? onClose() : onOpen())}
        className={`inline-flex items-center gap-1 h-9 px-3.5 rounded-full text-[14.5px] font-medium transition-colors cursor-pointer ${
          open
            ? 'text-[#16130F] bg-black/[0.05]'
            : 'text-[#16130F]/70 hover:text-[#16130F] hover:bg-black/[0.04]'
        }`}
      >
        {menu.label}
        <PiCaretDownBold className={`w-3 h-3 opacity-60 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full pt-3">
          <div className="menu-pop w-[340px] rounded-2xl bg-[#FBFAF7] p-2 shadow-[0_0_0_1px_rgba(22,19,15,.07),0_24px_48px_-16px_rgba(22,19,15,.35)]">
            {menu.items.map((item) => (
              <MenuItem key={item.title} item={item} onNavigate={onClose} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar({ onLogin, onSignUp, onDashboard, isLoggedIn }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpenMenu(null);
    const onClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 pointer-events-none" ref={navRef}>
      <div className={`pointer-events-auto transition-[margin] duration-300 ${scrolled ? '-mt-11' : 'mt-0'}`} aria-hidden={scrolled}>
        <AnnouncementBar />
      </div>

      <div className={`transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled ? 'px-4 sm:px-6 pt-3' : 'px-0 pt-0'}`}>
        <div
          style={{ maxWidth: scrolled ? '1140px' : '100vw' }}
          className={`pointer-events-auto mx-auto flex items-center justify-between gap-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-xl ${
            scrolled
              ? 'h-[56px] sm:h-[60px] pl-4 sm:pl-5 pr-2 rounded-[32px] bg-white/95 ring-1 ring-black/[0.08] shadow-[0_12px_32px_-10px_rgba(22,19,15,.18),0_1px_3px_rgba(22,19,15,.06)]'
              : 'h-[60px] sm:h-[64px] px-5 sm:px-8 rounded-[0px] bg-white/95 border-b border-black/[0.06] shadow-[0_1px_2px_rgba(22,19,15,.04)]'
          }`}
        >
          <a href="#top" aria-label="DevPilot home" onClick={() => setOpenMenu(null)} className="shrink-0">
            <DevPilotWordmark tone="dark" size="sm" />
          </a>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main">
            {MENUS.map((menu) => (
              <DesktopMenu
                key={menu.label}
                menu={menu}
                open={openMenu === menu.label}
                onOpen={() => setOpenMenu(menu.label)}
                onClose={() => setOpenMenu((cur) => (cur === menu.label ? null : cur))}
              />
            ))}
            <a
              href="#pricing"
              className="inline-flex items-center h-9 px-3.5 rounded-full text-[14.5px] font-medium text-[#16130F]/70 hover:text-[#16130F] hover:bg-black/[0.04] transition-colors"
            >
              Pricing
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            {isLoggedIn ? (
              <button
                type="button"
                onClick={onDashboard}
                className="inline-flex items-center gap-1.5 h-[42px] px-5 rounded-full bg-[#16130F] hover:bg-[#0B2E9E] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
              >
                Open dashboard
                <PiArrowRightBold className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onLogin}
                  className="inline-flex items-center justify-center h-[42px] px-4 rounded-full text-[14px] font-medium text-[#16130F]/75 hover:text-[#16130F] hover:bg-black/[0.05] transition-colors cursor-pointer"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={onSignUp}
                  className="inline-flex items-center justify-center h-[42px] px-5 rounded-full bg-[#16130F] hover:bg-[#0B2E9E] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Start free
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden mr-1 p-2 rounded-full text-[#16130F] hover:bg-black/5 transition-colors cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <PiXBold size={20} /> : <PiListBold size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div
            className={`pointer-events-auto lg:hidden mx-auto bg-white/95 backdrop-blur-xl ring-1 ring-black/[0.07] shadow-[0_24px_48px_-16px_rgba(22,19,15,.22)] px-5 pt-3 pb-5 max-h-[calc(100vh-120px)] overflow-y-auto ${
              scrolled ? 'mt-2 max-w-[1140px] rounded-2xl' : 'rounded-b-2xl'
            }`}
          >
            {MENUS.map((menu) => {
              const expanded = mobileSection === menu.label;
              return (
                <div key={menu.label} className="border-b border-black/5">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setMobileSection(expanded ? null : menu.label)}
                    className="w-full flex items-center justify-between py-3.5 text-[16px] font-medium text-[#16130F] cursor-pointer"
                  >
                    {menu.label}
                    <PiCaretDownBold className={`w-3.5 h-3.5 opacity-50 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                  {expanded && (
                    <div className="pb-3 -mx-2.5">
                      {menu.items.map((item) => (
                        <MenuItem key={item.title} item={item} onNavigate={closeMobile} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <a href="#pricing" onClick={closeMobile} className="block py-3.5 text-[16px] font-medium text-[#16130F] border-b border-black/5">
              Pricing
            </a>
            <div className="pt-5 grid grid-cols-2 gap-2.5 md:hidden">
              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    onDashboard();
                    closeMobile();
                  }}
                  className="col-span-2 h-11 rounded-full bg-[#16130F] text-white text-sm font-semibold cursor-pointer"
                >
                  Open dashboard
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onLogin();
                      closeMobile();
                    }}
                    className="h-11 rounded-full bg-[#F3F1EC] text-[#16130F] text-sm font-medium cursor-pointer"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSignUp();
                      closeMobile();
                    }}
                    className="h-11 rounded-full bg-[#16130F] text-white text-sm font-semibold cursor-pointer"
                  >
                    Start free
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
