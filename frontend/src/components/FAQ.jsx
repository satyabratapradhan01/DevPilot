import { useState } from 'react';
import { PiPlusBold } from 'react-icons/pi';

const FAQS = [
  {
    q: 'What can DevPilot build?',
    a: 'Front-end apps and websites in React with Vite and Tailwind, and back-end services in Node.js. DevPilot reads your prompt, picks the right template, then writes every file plus the shell steps to run it.',
  },
  {
    q: 'Do I need to install anything?',
    a: 'No. Dependencies install and the dev server runs inside your browser using WebContainers. Use a recent Chrome or Edge for the best results.',
  },
  {
    q: 'Can I edit the code myself?',
    a: 'Yes. Every generated file opens in a Monaco editor (the editor behind VS Code). Your edits hot-reload into the running preview, and you can keep asking for changes in chat.',
  },
  {
    q: 'Which AI model writes the code?',
    a: 'Google Gemini 2.5 Flash generates the project, with automatic continuation for long outputs. If Gemini is unavailable, a Groq-hosted model takes over so your build keeps going.',
  },
  {
    q: 'What counts as a generation?',
    a: 'Each prompt or follow-up message you send counts as one generation. Browsing files, editing code and using the preview are free.',
  },
  {
    q: 'How do I sign in?',
    a: 'With Google, with GitHub, or with a 6-digit code sent to your Gmail address. There are no passwords to create or forget.',
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="py-20 sm:py-32 px-5 sm:px-6 bg-[#F7F6F2] border-t border-black/[0.06]">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-20">
        <div>
          <h2 className="font-display text-[38px] sm:text-[56px] leading-[1.02] text-[#16130F]">
            Questions, answered.
          </h2>
          <p className="mt-4 text-[17px] text-[#16130F]/60 max-w-[380px]">
            Something else on your mind? Open an issue on GitHub and we will get back to you.
          </p>
        </div>

        <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="w-full flex items-center justify-between gap-6 py-6 text-left cursor-pointer group"
                  >
                    <span className="text-[18px] sm:text-[19px] font-medium tracking-[-0.015em] text-[#16130F]">{item.q}</span>
                    <span
                      className={`grid place-items-center w-8 h-8 shrink-0 rounded-full transition-all ${
                        isOpen ? 'bg-[#0B2E9E] text-white rotate-45' : 'bg-[#EFEDE7] text-[#16130F] group-hover:bg-[#E5E2DA]'
                      }`}
                    >
                      <PiPlusBold className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-${i}`}
                  role="region"
                  className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <p className="overflow-hidden text-[16px] leading-[1.6] text-[#16130F]/65 pr-12">
                    <span className="block pb-6">{item.a}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
