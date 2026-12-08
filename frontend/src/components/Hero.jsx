import { PiArrowRightBold } from 'react-icons/pi';
import PromptComposer from './PromptComposer';

export default function Hero({ onPromptSubmit }) {
  return (
    <section id="top" className="sky-hero relative overflow-hidden">
      <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-6 pt-[148px] sm:pt-[176px] pb-24 sm:pb-36 text-center">
        {/* Announcement pill */}
        <a
          href="#pricing"
          className="group inline-flex items-center gap-3 mb-8 h-9 pl-1.5 pr-3.5 rounded-full bg-[#071138]/35 backdrop-blur-md ring-1 ring-inset ring-white/25 text-[13px] text-white/90 hover:bg-[#071138]/50 transition-colors"
        >
          <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-white text-[12px] font-semibold text-[#16130F]">
            <svg viewBox="0 0 30 20" className="w-4 h-[11px] rounded-[2px]" aria-hidden="true">
              <rect width="30" height="20" fill="#fff" />
              <rect width="30" height="6.67" fill="#FF9933" />
              <rect y="13.33" width="30" height="6.67" fill="#138808" />
              <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth=".8" />
            </svg>
            Made in India
          </span>
          <span className="hidden sm:inline">Free to start, priced in ₹ for builders</span>
          <span className="sm:hidden">Free to start</span>
          <PiArrowRightBold className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
        </a>

        <h1 className="font-display text-white text-[38px] leading-[1.04] sm:text-[60px] lg:text-[76px] lg:leading-[1.02] [text-shadow:0_2px_24px_rgba(7,17,56,.35)]">
          Build full-stack apps.
          <br />
          <span className="text-[#CFE2FF]">Just describe them.</span>
        </h1>

        <p className="mt-5 text-[16px] sm:text-[19px] leading-[1.5] text-white/90 max-w-[560px] mx-auto [text-shadow:0_1px_12px_rgba(7,17,56,.4)]">
          DevPilot turns one prompt into a working React or Node project, with live code, a running preview and chat to refine it.
        </p>

        <div className="mt-8 sm:mt-10 max-w-[740px] mx-auto">
          <PromptComposer id="hero-prompt" variant="sky" onSubmit={onPromptSubmit} />
        </div>
      </div>

      {/* Horizon fade into page */}
      <div className="sky-hero-fade absolute inset-x-0 bottom-0 h-[38%] pointer-events-none" />

      <div aria-hidden className="h-10 sm:h-14" />
    </section>
  );
}
