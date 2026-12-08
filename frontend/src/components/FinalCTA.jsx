import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PiArrowRightBold } from 'react-icons/pi';
import DevPilotLogo from './DevPilotLogo';

const LINE_1 = 'Your next app is';
const LINE_2 = 'one sentence away.';

const MOTES = [
  { left: '12%', top: '24%', size: 4, duration: 7, delay: 0 },
  { left: '22%', top: '68%', size: 3, duration: 9, delay: 1.2 },
  { left: '34%', top: '18%', size: 5, duration: 8.5, delay: 0.5 },
  { left: '66%', top: '22%', size: 4, duration: 7.5, delay: 1.8 },
  { left: '78%', top: '64%', size: 5, duration: 9.5, delay: 0.7 },
  { left: '86%', top: '34%', size: 3, duration: 6.8, delay: 2.1 },
  { left: '18%', top: '44%', size: 3, duration: 8, delay: 2.8 },
  { left: '74%', top: '46%', size: 4, duration: 8.2, delay: 1.4 },
];

function RevealLine({ text, startIndex = 0, className = '', reduce = false }) {
  const words = text.split(' ');
  let cursor = startIndex;

  return (
    <span className={className} aria-hidden="true">
      {words.map((word, wIdx) => {
        const letters = word.split('');
        const wordStart = cursor;
        cursor += letters.length + 1;

        return (
          <span key={wIdx} className="inline-block whitespace-nowrap">
            {letters.map((char, cIdx) =>
              reduce ? (
                <span key={cIdx} className="inline-block">
                  {char}
                </span>
              ) : (
                <motion.span
                  key={cIdx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{
                    duration: 0.44,
                    delay: (wordStart + cIdx) * 0.022,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              )
            )}
            {wIdx < words.length - 1 && <span>&nbsp;</span>}
          </span>
        );
      })}
    </span>
  );
}

export default function FinalCTA({ onGetStarted }) {
  const cardRef = useRef(null);
  const reduce = useReducedMotion();

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section className="px-5 sm:px-6 pb-20 sm:pb-32 bg-[#F7F6F2]">
      <div className="max-w-[1200px] mx-auto">
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          className="group sky-hero relative overflow-hidden rounded-[28px] px-5 sm:px-6 py-16 sm:py-28 text-center"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(7,17,56,.45), rgba(10,34,131,.35)), radial-gradient(ellipse 60% 55% at 50% 45%, rgba(9,30,110,.55), transparent 75%), url('/images/hero-sky.jpg')",
            backgroundPosition: 'left 35%',
          }}
        >
          {/* Pointer-reactive atmospheric light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(207, 226, 255, 0.16), transparent 65%)',
            }}
          />

          {/* Ambient drifting light motes */}
          {!reduce && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {MOTES.map((m, idx) => (
                <motion.span
                  key={idx}
                  className="absolute rounded-full bg-white/60 blur-[0.5px]"
                  style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
                  animate={{
                    y: [0, -22, 0],
                    opacity: [0.15, 0.65, 0.15],
                    scale: [1, 1.25, 1],
                  }}
                  transition={{
                    duration: m.duration,
                    delay: m.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>
          )}

          <div className="relative z-10">
            {/* Levitating app badge with pulsing aurora ring */}
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.78, y: 16 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ type: 'spring', stiffness: 240, damping: 20 }}
              className="relative mx-auto mb-8 w-[84px] h-[84px]"
            >
              {!reduce && (
                <>
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[24px] border border-white/40"
                    animate={{ scale: [1, 1.42], opacity: [0.55, 0] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
                  />
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[24px] border border-[#CFE2FF]/35"
                    animate={{ scale: [1, 1.65], opacity: [0.4, 0] }}
                    transition={{ duration: 2.8, delay: 1.4, repeat: Infinity, ease: 'easeOut' }}
                  />
                </>
              )}

              <motion.div
                animate={reduce ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={reduce ? undefined : { scale: 1.08, rotate: -3 }}
                className="app-tile relative w-full h-full rounded-[24px] grid place-items-center cursor-default"
              >
                <DevPilotLogo variant="mark" className="w-[58%] h-[58%]" alt="" />
              </motion.div>

              <motion.div
                aria-hidden="true"
                animate={reduce ? undefined : { scaleX: [1, 0.84, 1], opacity: [0.55, 0.3, 0.55] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                className="app-tile-shadow mx-auto mt-2.5 h-2.5 w-14 rounded-full"
              />
            </motion.div>

            <h2
              aria-label={`${LINE_1} ${LINE_2}`}
              className="font-display text-white text-[36px] sm:text-[64px] leading-[1.02] [text-shadow:0_2px_24px_rgba(7,17,56,.35)]"
            >
              <RevealLine text={LINE_1} startIndex={0} reduce={reduce} />
              <br />
              <RevealLine
                text={LINE_2}
                startIndex={LINE_1.length + 1}
                className="text-[#CFE2FF]"
                reduce={reduce}
              />
            </h2>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-[17px] sm:text-[19px] text-white/90 max-w-[480px] mx-auto [text-shadow:0_1px_12px_rgba(7,17,56,.4)]"
            >
              Describe it, watch it build, and ship it today. Free to start.
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.button
                type="button"
                onClick={onGetStarted}
                whileHover={reduce ? undefined : { scale: 1.03, y: -1 }}
                whileTap={reduce ? undefined : { scale: 0.98 }}
                className="group/cta btn-hot overflow-hidden h-12 px-6 gap-2 text-[15.5px] font-semibold cursor-pointer"
              >
                {!reduce && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
                    animate={{ x: ['0%', '420%'] }}
                    transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }}
                  />
                )}
                <span className="relative">Start building free</span>
                <PiArrowRightBold className="relative w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
              </motion.button>

              <motion.a
                href="#how-it-works"
                whileHover={reduce ? undefined : { scale: 1.02, y: -1 }}
                whileTap={reduce ? undefined : { scale: 0.98 }}
                className="btn-white h-12 px-6 text-[15.5px]"
              >
                See how it works
              </motion.a>
            </motion.div>
          </div>
          <div className="sky-hero-fade absolute inset-x-0 bottom-0 h-40 opacity-60 pointer-events-none" />
        </div>
      </div>
    </section>
  );
}
