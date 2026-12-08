import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PiArrowLeftBold, PiCheckBold, PiFileTsxDuotone, PiSpinnerGapBold } from 'react-icons/pi';
import DevPilotLogo, { DevPilotWordmark } from '../DevPilotLogo';

const FILES = ['src/App.tsx', 'src/components/Board.tsx', 'src/components/TaskCard.tsx', 'src/hooks/useTasks.ts'];

/** Looping prompt -> files -> preview demo for the sky panel. */
function BuildDemo() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? 7 : 0);
  useEffect(() => {
    if (reduce) return undefined;
    const t = setInterval(() => setStep((s) => (s + 1) % 10), 850);
    return () => clearInterval(t);
  }, [reduce]);

  const filesDone = Math.max(0, Math.min(step - 1, FILES.length));
  const ready = step >= FILES.length + 2;

  return (
    <div className="w-full max-w-[400px] rounded-2xl bg-white/90 backdrop-blur-xl p-4 shadow-[0_30px_60px_-24px_rgba(7,17,56,.6)] ring-1 ring-white/60 text-left">
      <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-[#0B2E9E] px-3.5 py-2.5 text-[13.5px] text-white">
        Build a Kanban board with drag columns
      </div>
      <div className="mt-3 rounded-xl bg-[#F3F1EC] p-3 font-mono text-[12px] space-y-1.5">
        {FILES.map((f, i) => (
          <div key={f} className="flex items-center gap-2 text-[#16130F]/75">
            <PiFileTsxDuotone className="w-4 h-4 text-[#0B2E9E] shrink-0" />
            <span className="truncate">{f}</span>
            <span className="ml-auto shrink-0">
              {i < filesDone ? (
                <PiCheckBold className="w-3.5 h-3.5 text-[#22A06B]" />
              ) : i === filesDone ? (
                <PiSpinnerGapBold className="w-3.5 h-3.5 text-[#16130F]/40 animate-spin" />
              ) : null}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 h-10 relative">
        <AnimatePresence mode="wait">
          {ready ? (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-between rounded-xl bg-[#E7F6EE] px-3 text-[13px] font-medium text-[#17784F]"
            >
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#22A06B] animate-pulse" /> Preview ready
              </span>
              <span className="font-mono text-[11.5px]">localhost:5173</span>
            </motion.div>
          ) : (
            <motion.div
              key="building"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center gap-2 px-1 text-[13px] text-[#16130F]/55"
            >
              <PiSpinnerGapBold className="w-4 h-4 animate-spin" /> Writing files…
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SkyPanel() {
  return (
    <aside className="hidden lg:flex sky-hero relative m-3 rounded-[28px] overflow-hidden flex-col items-center justify-center px-12 text-center">
      <div className="relative z-10 flex flex-col items-center">
        <div className="app-tile w-[88px] h-[88px] rounded-[26px] grid place-items-center mb-8">
          <DevPilotLogo className="w-[62%] h-[62%]" alt="" />
        </div>
        <h2 className="font-display text-white text-[46px] xl:text-[54px] leading-[1.02] [text-shadow:0_2px_24px_rgba(7,17,56,.35)]">
          Describe it.
          <br />
          <span className="text-[#CFE2FF]">We build it.</span>
        </h2>
        <p className="mt-4 mb-10 text-[17px] text-white/85 max-w-[380px] [text-shadow:0_1px_12px_rgba(7,17,56,.4)]">
          Real React and Node projects, running in your browser in under a minute.
        </p>
        <BuildDemo />
      </div>
    </aside>
  );
}

/** Split auth screen: form on the left, animated sky panel on the right (desktop). */
export default function AuthLayout({ title, subtitle, onBack, backLabel = 'Back to home', steps, currentStep, children, footer }) {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16130F] grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <main className="flex flex-col min-h-screen px-5 sm:px-10">
        <header className="h-[76px] flex items-center justify-between">
          <Link to="/" aria-label="DevPilot home">
            <DevPilotWordmark />
          </Link>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[14px] font-medium text-[#16130F]/65 hover:text-[#16130F] hover:bg-black/[0.04] transition-colors cursor-pointer"
          >
            <PiArrowLeftBold className="w-3.5 h-3.5" />
            {backLabel}
          </button>
        </header>

        <div className="flex-1 flex items-center justify-center py-10">
          <div className="w-full max-w-[400px]">
            {steps && (
              <div className="flex items-center gap-1.5 mb-8" aria-label={`Step ${currentStep} of ${steps}`}>
                {Array.from({ length: steps }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      i + 1 <= currentStep ? 'w-8 bg-[#0B2E9E]' : 'w-4 bg-[#16130F]/12'
                    }`}
                  />
                ))}
              </div>
            )}
            <h1 className="font-display text-[40px] sm:text-[46px] leading-[1.02]">{title}</h1>
            {subtitle && <p className="mt-3 text-[16px] leading-[1.5] text-[#16130F]/60">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8">{footer}</div>}
          </div>
        </div>

        <p className="py-6 text-[12.5px] text-[#16130F]/45 text-center lg:text-left">
          © {new Date().getFullYear()} DevPilot
        </p>
      </main>

      <SkyPanel />
    </div>
  );
}

/* ---------- shared bits ---------- */

export function Alert({ tone = 'error', children }) {
  const styles =
    tone === 'error'
      ? 'bg-[#FDECEC] text-[#B42318] ring-[#B42318]/15'
      : 'bg-[#E7F6EE] text-[#17784F] ring-[#17784F]/15';
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`mb-5 rounded-xl px-4 py-3 text-[14px] font-medium ring-1 ${styles}`}>
      {children}
    </div>
  );
}

export function SocialButtons({ authUrl, compact = false }) {
  const Google = (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z" />
    </svg>
  );
  const GitHub = (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.3 18.3 4.6 18.3 4.6c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
  const go = (provider) => {
    window.location.href = `${authUrl}/${provider}`;
  };
  return (
    <div className={compact ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5'}>
      <button type="button" onClick={() => go('google')} className="btn-white w-full h-12 gap-2.5 text-[15px]">
        {Google}
        {compact ? 'Google' : 'Continue with Google'}
      </button>
      <button type="button" onClick={() => go('github')} className="btn-white w-full h-12 gap-2.5 text-[15px]">
        {GitHub}
        {compact ? 'GitHub' : 'Continue with GitHub'}
      </button>
    </div>
  );
}

export function Divider({ children }) {
  return (
    <div className="my-7 flex items-center gap-4">
      <span className="h-px flex-1 bg-[#16130F]/10" />
      <span className="eyebrow text-[10.5px] text-[#16130F]/45">{children}</span>
      <span className="h-px flex-1 bg-[#16130F]/10" />
    </div>
  );
}
