import { Link } from 'react-router-dom';
import { PiArrowRightBold, PiGithubLogoFill } from 'react-icons/pi';
import { DevPilotWordmark } from './DevPilotLogo';

const REPO_URL = 'https://github.com/satyabratapradhan01/DevPilot';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Features', href: '#features' },
      { label: 'Examples', href: '#examples' },
      { label: 'Pricing', href: '#pricing' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: `${REPO_URL}#readme` },
      { label: 'Source code', href: REPO_URL },
      { label: 'Report an issue', href: `${REPO_URL}/issues` },
      { label: 'FAQ', href: '#faq' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign up', to: '/signup' },
      { label: 'Log in', to: '/login' },
      { label: 'Dashboard', to: '/dashboard' },
    ],
  },
];

function FooterLink({ item }) {
  const cls = 'text-[15px] text-[#16130F]/60 hover:text-[#16130F] transition-colors';
  if (item.to) return <Link to={item.to} className={cls}>{item.label}</Link>;
  const external = item.href.startsWith('http');
  return (
    <a href={item.href} className={cls} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {item.label}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#EFEDE7] px-5 sm:px-6 pt-20 pb-8 overflow-hidden">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] gap-10">
          <div className="col-span-2 md:col-span-1 max-w-[340px]">
            <DevPilotWordmark />
            <p className="mt-4 text-[15px] leading-[1.55] text-[#16130F]/60">
              The AI app builder that writes real code, runs it in your browser and lets you keep every file.
            </p>
            <Link to="/signup" className="btn-navy mt-6 h-11 px-5 text-[14.5px]">
              Start free
              <PiArrowRightBold className="w-3.5 h-3.5" />
            </Link>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="eyebrow text-[#16130F]/45 mb-5">{col.title}</h4>
              <ul className="space-y-3">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <FooterLink item={item} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div aria-hidden="true" className="mt-20 select-none pointer-events-none font-display text-center leading-[0.8] text-[22vw] lg:text-[260px] tracking-[-0.05em] text-[#16130F]/[0.06]">
          DevPilot
        </div>

        <div className="mt-6 pt-6 border-t border-black/[0.08] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[13.5px] text-[#16130F]/55">
          <p>© {new Date().getFullYear()} DevPilot. Made in India.</p>
          <p>
            Sky photo by{' '}
            <a href="https://commons.wikimedia.org/wiki/File:White_Cumulus_Clouds_against_Blue_Sky.jpg" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-[#16130F]">
              Vanlewen
            </a>
            ,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-[#16130F]">
              CC BY-SA 4.0
            </a>
            , cropped
          </p>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-[#16130F]">
            <PiGithubLogoFill className="w-4 h-4" /> GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
