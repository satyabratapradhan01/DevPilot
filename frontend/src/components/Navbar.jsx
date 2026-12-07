import { Menu, X, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import DevPilotLogo from './DevPilotLogo';

const NAV_LINKS = [
  { label: 'Examples', href: '#examples' },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
];

export default function Navbar({ onLogin, onSignUp, onDashboard, isLoggedIn }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/85 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <DevPilotLogo className="w-8 h-8 transition-transform group-hover:scale-105" />
          <span className="font-bold text-lg tracking-tight text-white">DevPilot</span>
        </button>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-[#E0F2FE]/80 hover:text-white transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isLoggedIn ? (
            <button
              onClick={onDashboard}
              className="px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              Open Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                onClick={onLogin}
                className="px-3.5 py-2 text-sm font-medium text-[#E0F2FE]/90 hover:text-white transition-colors cursor-pointer"
              >
                Log in
              </button>
              <button
                onClick={onSignUp}
                className="px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold rounded-xl transition-colors shadow-sm cursor-pointer"
              >
                Start for free
              </button>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          className="md:hidden text-white hover:text-[#E0F2FE] p-1.5 rounded-lg transition-colors cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-[#0F172A]/95 border-t border-white/10 px-6 py-5 flex flex-col gap-4 shadow-md">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-[#E0F2FE]/85 hover:text-white py-1 transition-colors"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            {isLoggedIn ? (
              <button
                onClick={() => {
                  onDashboard();
                  setIsOpen(false);
                }}
                className="w-full py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold rounded-xl text-sm transition-colors"
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    onLogin();
                    setIsOpen(false);
                  }}
                  className="w-full py-2.5 text-sm font-medium text-white hover:bg-white/10 border border-white/15 rounded-xl transition-colors"
                >
                  Log in
                </button>
                <button
                  onClick={() => {
                    onSignUp();
                    setIsOpen(false);
                  }}
                  className="w-full py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold rounded-xl text-sm transition-colors"
                >
                  Start for free
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
