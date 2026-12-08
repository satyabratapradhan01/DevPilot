import { PiArrowRightBold } from 'react-icons/pi';
import DevPilotLogo from './DevPilotLogo';

export default function FinalCTA({ onGetStarted }) {
  return (
    <section className="px-5 sm:px-6 pb-20 sm:pb-32 bg-[#F7F6F2]">
      <div className="max-w-[1200px] mx-auto">
        <div
          className="sky-hero relative overflow-hidden rounded-[28px] px-5 sm:px-6 py-16 sm:py-28 text-center"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(7,17,56,.45), rgba(10,34,131,.35)), radial-gradient(ellipse 60% 55% at 50% 45%, rgba(9,30,110,.55), transparent 75%), url('/images/hero-sky.jpg')",
            backgroundPosition: 'left 35%',
          }}
        >
          <div className="relative z-10">
            <div className="app-tile mx-auto mb-8 w-[84px] h-[84px] rounded-[24px] grid place-items-center">
              <DevPilotLogo className="w-[62%] h-[62%]" alt="" />
            </div>
            <h2 className="font-display text-white text-[36px] sm:text-[64px] leading-[1.02] [text-shadow:0_2px_24px_rgba(7,17,56,.35)]">
              Your next app is
              <br />
              <span className="text-[#CFE2FF]">one sentence away.</span>
            </h2>
            <p className="mt-5 text-[17px] sm:text-[19px] text-white/90 max-w-[480px] mx-auto [text-shadow:0_1px_12px_rgba(7,17,56,.4)]">
              Describe it, watch it build, and ship it today. Free to start.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={onGetStarted} className="btn-hot h-12 px-6 gap-2 text-[15.5px] font-semibold">
                Start building free
                <PiArrowRightBold className="w-4 h-4" />
              </button>
              <a href="#how-it-works" className="btn-white h-12 px-6 text-[15.5px]">
                See how it works
              </a>
            </div>
          </div>
          <div className="sky-hero-fade absolute inset-x-0 bottom-0 h-40 opacity-60 pointer-events-none" />
        </div>
      </div>
    </section>
  );
}
