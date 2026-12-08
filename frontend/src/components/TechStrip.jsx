import {
  SiExpress,
  SiGooglegemini,
  SiJavascript,
  SiNodedotjs,
  SiNpm,
  SiReact,
  SiTailwindcss,
  SiTypescript,
  SiVite,
} from 'react-icons/si';

const STACK = [
  { name: 'React', icon: SiReact },
  { name: 'Vite', icon: SiVite },
  { name: 'Tailwind CSS', icon: SiTailwindcss },
  { name: 'Node.js', icon: SiNodedotjs },
  { name: 'Express', icon: SiExpress },
  { name: 'TypeScript', icon: SiTypescript },
  { name: 'JavaScript', icon: SiJavascript },
  { name: 'npm', icon: SiNpm },
  { name: 'Gemini', icon: SiGooglegemini },
];

function Row({ hidden }) {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10 sm:gap-16 sm:pr-16" aria-hidden={hidden || undefined}>
      {STACK.map((tech) => {
        const Icon = tech.icon;
        return (
          <li key={tech.name} className="flex items-center gap-3 text-[#16130F]/70 whitespace-nowrap">
            <Icon className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
            <span className="text-[19px] sm:text-[24px] font-semibold tracking-[-0.03em]">{tech.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function TechStrip() {
  return (
    <section className="bg-[#F7F6F2] pt-12 sm:pt-16 pb-16 sm:pb-20" aria-label="Supported stack">
      <p className="eyebrow text-center text-[#0B2E9E] text-[12px] sm:text-[13px] tracking-[0.12em] px-5">
        Generates projects on the stack you already ship
      </p>
      <div className="marquee mt-8 sm:mt-10 overflow-hidden">
        <div className="marquee-track flex w-max">
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}
