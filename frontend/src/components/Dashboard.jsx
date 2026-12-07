import {
  Plus,
  Search,
  Home,
  Layout,
  Star,
  Clock,
  Users,
  HelpCircle,
  ChevronDown,
  Zap,
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Send,
  Loader2,
  LogOut,
} from 'lucide-react';
import { SiFigma, SiGithub } from 'react-icons/si';
import { useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { ApiContext } from '../context/ApiContext';
import axios from 'axios';
import DevPilotLogo from './DevPilotLogo';

export default function Dashboard() {
  const location = useLocation();
  const [prompt, setPrompt] = useState(location.state?.initialPrompt || '');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [avatarError, setAvatarError] = useState(false);

  const { backendUrl, authUrl } = useContext(ApiContext);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    axios
      .get(`${authUrl}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setUser(res.data.user))
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login', { replace: true });
        }
      });
  }, [authUrl, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const handleBuild = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError('');

    try {
      // 1. Detect template type (react or node)
      const templateRes = await axios.post(`${backendUrl}/template`, { prompt });
      const { prompts, uiPrompts } = templateRes.data;

      // 2. Build the messages array for the chat API
      const messages = [
        ...prompts.map((content) => ({
          role: 'user',
          content,
        })),
        {
          role: 'user',
          content: prompt,
        },
      ];

      // 3. Ask AI to generate the project
      const chatRes = await axios.post(`${backendUrl}/chat`, { messages });

      // 4. Navigate to Editor with all the data needed
      navigate('/editor', {
        state: {
          prompt,
          prompts,
          uiPrompts,
          chatResponse: chatRes.data.response,
          llmMessages: [
            ...messages,
            { role: 'assistant', content: chatRes.data.response },
          ],
        },
      });
    } catch (err) {
      console.error('Build error:', err);
      setError(
        err.response?.data?.message ||
          err.message ||
          'Something went wrong. Is the backend running?'
      );
    } finally {
      setLoading(false);
    }
  };

  const sidebarItems = [
    { icon: Home, label: 'Home', active: true },
    { icon: Layout, label: 'Projects' },
    { icon: Star, label: 'Starred' },
    { icon: Clock, label: 'Recently viewed' },
  ];

  const bottomItems = [
    { icon: Users, label: 'Shared with you' },
    { icon: HelpCircle, label: 'Docs & Help center' },
  ];

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-[#0F172A] overflow-hidden font-sans relative">
      {/* Mobile Menu Toggle */}
      <button
        type="button"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        aria-expanded={isSidebarOpen}
        className="lg:hidden fixed top-4 right-4 z-50 p-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl text-[#0F172A] shadow-sm cursor-pointer hover:border-[#818CF8] transition-colors"
      >
        {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="lg:hidden fixed inset-0 bg-[#0F172A]/20 z-30"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-[#E2E8F0] flex flex-col bg-[#FFFFFF] transition-transform duration-300 lg:relative lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 mb-4">
          <div className="flex items-center gap-2.5 text-[#0F172A] font-black text-xl mb-6">
            <DevPilotLogo className="w-8 h-8" />
            DevPilot
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B]" />
            <input
              type="text"
              aria-label="Search projects"
              placeholder="Search Ctrl+K"
              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg py-2 pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5] transition-all font-medium"
            />
          </div>

          {/* User Profile */}
          <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between group cursor-pointer hover:border-[#818CF8] transition-colors mb-6">
            <div className="flex items-center gap-2.5">
              {user?.avatar && !avatarError ? (
                <img
                  src={user.avatar}
                  alt={user.name || 'User'}
                  crossOrigin="anonymous"
                  onError={() => setAvatarError(true)}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-[#4F46E5] flex items-center justify-center text-white text-xs font-bold">
                  {(user?.name?.[0] || 'U').toUpperCase()}
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-[#0F172A] whitespace-nowrap overflow-hidden text-ellipsis w-24">
                  {user?.name || 'Loading...'}
                </span>
                <span className="text-xs text-[#64748B] truncate max-w-[110px]">
                  {user?.profession || 'Free'}
                </span>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#0F172A] transition-colors" />
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.label}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  item.active
                    ? 'bg-[#E0F2FE] text-[#1E40AF] font-semibold'
                    : 'hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4 space-y-1 border-t border-[#E2E8F0]">
          {bottomItems.map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-all cursor-pointer"
            >
              <item.icon className="w-4 h-4" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.label === 'Docs & Help center' && (
                <ArrowUpRight className="w-3 h-3 opacity-50" />
              )}
            </button>
          ))}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-[#DC2626] hover:bg-[#DC2626]/10 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="flex-1 text-left">Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col bg-[#F8FAFC] overflow-y-auto scrollbar-hide pt-20 lg:pt-0">
        <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-[560px]">
          <div className="max-w-3xl w-full text-center relative z-10">
            <div className="mb-10">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-semibold mb-4">
                AI Website & App Builder
              </span>
              <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight leading-tight text-[#0F172A]">
                What will you <span className="text-[#4F46E5]">build</span> today?
              </h1>
              <p className="text-[#64748B] text-base md:text-lg font-medium">
                Create stunning apps & websites by chatting with AI.
              </p>
            </div>

            <div className="relative w-full">
              <div className="relative bg-[#FFFFFF] border border-[#E2E8F0] focus-within:border-[#4F46E5] rounded-2xl p-4 shadow-md transition-colors">
                <label htmlFor="dashboard-prompt" className="sr-only">
                  Enter your app prompt
                </label>
                <textarea
                  id="dashboard-prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Let's build a landing page for my new startup..."
                  className="w-full h-32 bg-transparent text-[#0F172A] placeholder:text-[#64748B] resize-none px-4 py-2 focus:outline-none text-base md:text-lg font-medium"
                  disabled={loading}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      handleBuild();
                    }
                  }}
                />

                {error && (
                  <div role="alert" className="mx-4 mb-3 px-4 py-2 bg-[#DC2626]/10 border border-[#DC2626]/25 rounded-xl text-[#DC2626] text-sm font-medium">
                    {error}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-[#E2E8F0] gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#E0F2FE] text-xs font-semibold text-[#64748B] hover:text-[#1E40AF] transition-colors border border-[#E2E8F0] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Standard
                      <ChevronDown className="w-3 h-3 opacity-50" />
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#E0F2FE] text-xs font-semibold text-[#64748B] hover:text-[#1E40AF] transition-colors border border-[#E2E8F0] cursor-pointer"
                    >
                      <Layout className="w-3.5 h-3.5" />
                      Design System
                      <ChevronDown className="w-3 h-3 opacity-50" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="flex items-center gap-1.5 text-xs font-mono text-[#64748B]">
                      <Zap className="w-3 h-3 text-[#4F46E5]" />
                      Plan
                    </div>
                    <button
                      type="button"
                      onClick={handleBuild}
                      disabled={!prompt.trim() || loading}
                      className="px-5 py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold rounded-xl transition-colors text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          Build now
                          <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs font-mono text-[#64748B] uppercase tracking-widest">
              <span className="w-full md:w-auto mb-2 md:mb-0">or start from</span>
              <button type="button" className="flex items-center gap-2 hover:text-[#4F46E5] transition-colors cursor-pointer">
                <SiFigma className="w-4 h-4" /> Figma
              </button>
              <button type="button" className="flex items-center gap-2 hover:text-[#4F46E5] transition-colors cursor-pointer">
                <SiGithub className="w-4 h-4" /> GitHub
              </button>
              <button type="button" className="flex items-center gap-2 hover:text-[#4F46E5] transition-colors cursor-pointer">
                <Layout className="w-4 h-4" /> Team template
              </button>
            </div>
          </div>
        </div>

        {/* Recently Viewed area */}
        <div className="w-full max-w-7xl mx-auto px-6 pb-12">
          <div className="flex items-center justify-between mb-6 px-2">
            <h3 className="text-sm font-bold text-[#0F172A] tracking-widest uppercase">
              Recently viewed
            </h3>
            <button className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] transition-colors flex items-center gap-1.5 cursor-pointer">
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="aspect-video rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-sm p-4 flex flex-col justify-end group cursor-pointer hover:border-[#818CF8] hover:shadow-md transition-all"
              >
                <div className="w-8 h-8 rounded-lg bg-[#E0F2FE] flex items-center justify-center mb-4 group-hover:bg-[#4F46E5] group-hover:text-white text-[#1E40AF] transition-colors">
                  <Layout className="w-4 h-4" />
                </div>
                <h4 className="text-[#0F172A] font-bold text-sm mb-1">Project Delta {i}</h4>
                <p className="text-[11px] text-[#64748B] font-mono">Last edited 2h ago</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
