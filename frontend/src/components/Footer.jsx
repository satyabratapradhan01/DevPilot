import { Link } from 'react-router-dom';
import DevPilotLogo from './DevPilotLogo';

const FOOTER_COLUMNS = [
  {
    title: 'Pages',
    links: [
      { label: 'Examples', href: '#examples' },
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Workspace', to: '/dashboard' },
    ],
  },
  {
    title: 'Socials',
    links: [
      { label: 'GitHub', href: 'https://github.com' },
      { label: 'Discord', href: '#' },
      { label: 'Twitter', href: '#' },
      { label: 'LinkedIn', href: '#' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '#' },
      { label: 'Terms of Service', href: '#' },
      { label: 'Cookie Policy', href: '#' },
    ],
  },
  {
    title: 'Register',
    links: [
      { label: 'Sign Up', to: '/signup' },
      { label: 'Login', to: '/login' },
      { label: 'Dashboard', to: '/dashboard' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="pt-16 pb-10 px-6 border-t border-[#E2E8F0] bg-[#FFFFFF] overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between gap-12">
          {/* Brand + Copyright */}
          <div className="max-w-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <DevPilotLogo className="w-7 h-7" />
              <span className="font-bold text-base tracking-tight text-[#0F172A]">DevPilot</span>
            </div>
            <p className="text-sm text-[#64748B]">
              © copyright DevPilot 2026. All rights reserved.
            </p>
          </div>

          {/* Four Link Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-10 lg:gap-14">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold text-[#0F172A] mb-4">{col.title}</h4>
                <ul className="space-y-3 text-sm text-[#64748B]">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      {item.to ? (
                        <Link
                          to={item.to}
                          className="hover:text-[#4F46E5] transition-colors"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          className="hover:text-[#4F46E5] transition-colors"
                          {...(item.href.startsWith('http')
                            ? { target: '_blank', rel: 'noreferrer' }
                            : {})}
                        >
                          {item.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Oversized Subtle Brand Wordmark */}
        <div
          aria-hidden="true"
          className="mt-16 pt-4 text-center select-none pointer-events-none"
        >
          <span className="text-6xl sm:text-8xl md:text-[10rem] lg:text-[12rem] font-extrabold tracking-tight leading-none bg-linear-to-b from-[#E2E8F0] to-[#F8FAFC] bg-clip-text text-transparent">
            DevPilot
          </span>
        </div>
      </div>
    </footer>
  );
}
