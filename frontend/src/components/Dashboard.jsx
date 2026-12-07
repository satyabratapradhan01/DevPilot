import { motion } from 'motion/react';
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
  MoreHorizontal,
  ArrowUpRight,
  ArrowRight,
  Send,
  Loader2,
  LogOut
} from 'lucide-react';
import { SiFigma, SiGithub } from 'react-icons/si';
import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ApiContext } from '../context/ApiContext';
import axios from "axios";

export default function Dashboard() {
  const [prompt, setPrompt] = useState('');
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
      const templateRes = await axios.post(
        `${backendUrl}/template`,
        { prompt }
      );

      const { prompts, uiPrompts } = templateRes.data;

      // 2. Build the messages array for the chat API
      const messages = [
        ...prompts.map(content => ({
          role: "user",
          content
        })),
        {
          role: "user",
          content: prompt
        }
      ];

      // 3. Ask AI to generate the project
      const chatRes = await axios.post(
        `${backendUrl}/chat`,
        { messages }
      );

      // 4. Navigate to Editor with all the data needed
      navigate('/editor', {
        state: {
          prompt,
          prompts,
          uiPrompts,
          chatResponse: chatRes.data.response,
          llmMessages: [
            ...messages,
            { role: "assistant", content: chatRes.data.response }
          ]
        }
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
    <div className="flex h-screen bg-[#070707] text-slate-400 overflow-hidden font-sans relative">
      {/* Mobile Menu Toggle */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 right-4 z-50 p-2 bg-white/5 border border-white/10 rounded-xl text-white"
      >
        <MoreHorizontal className="w-5 h-5" />
      </button>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-white/5 flex flex-col bg-[#0a0a0a] transition-transform duration-300 lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 mb-4">
          <div className="flex items-center gap-2 text-white font-black text-xl mb-6">
            <Zap className="text-brand-primary fill-brand-primary w-5 h-5" />
            DevPilot
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
            <input 
              type="text" 
              placeholder="Search Ctrl+K"
              className="w-full bg-white/5 border border-white/5 rounded-lg py-2 pl-9 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-brand-primary/30 transition-all font-medium"
            />
          </div>

          {/* User Profile Hookup */}
          <div className="p-2 rounded-xl bg-white/5 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-colors mb-6">
            <div className="flex items-center gap-2">
              {user?.avatar && !avatarError ? (
                <img
                  src={user.avatar}
                  alt={user.name || 'User'}
                  crossOrigin="anonymous"
                  onError={() => setAvatarError(true)}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white text-xs font-bold">
                  {(user?.name?.[0] || 'U').toUpperCase()}
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white whitespace-nowrap overflow-hidden text-ellipsis w-24">
                  {user?.name || 'Loading...'}
                </span>
                <span className="text-[10px] text-slate-600 truncate max-w-[100px]">
                  {user?.profession || 'Free'}
                </span>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-600 group-hover:text-white transition-colors" />
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.label}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  item.active 
                    ? 'bg-white/10 text-white shadow-sm' 
                    : 'hover:bg-white/5 text-slate-500 hover:text-slate-300'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4 space-y-1 border-t border-white/5">
           {bottomItems.map((item) => (
              <button
                key={item.label}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-500 hover:bg-white/5 hover:text-slate-300 transition-all"
              >
                <item.icon className="w-4 h-4" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.label === 'Docs & Help center' && <ArrowUpRight className="w-3 h-3 opacity-50" />}
              </button>
            ))}
           <button
             onClick={handleLogout}
             className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-red-400/80 hover:bg-red-500/10 hover:text-red-400 transition-all"
           >
             <LogOut className="w-4 h-4" />
             <span className="flex-1 text-left">Log out</span>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col bg-radial-gradient overflow-y-auto scrollbar-hide pt-20 lg:pt-0">
        {/* Decorative Top Gradient */}
        <div className="absolute top-0 inset-x-0 h-[400px] bg-linear-to-b from-brand-primary/10 to-transparent pointer-events-none opacity-50" />

        <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-[600px]">
          <div className="max-w-3xl w-full text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight leading-tight">
                What will you <span className="italic font-serif text-brand-primary">build</span> today?
              </h1>
              <p className="text-slate-500 text-base md:text-lg font-medium">Create stunning apps & websites by chatting with AI.</p>
            </motion.div>

            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ delay: 0.2 }}
               className="relative group lg:w-[110%] lg:-ml-[5%]"
            >
              <div className="absolute -inset-1 bg-linear-to-r from-brand-primary/20 via-brand-secondary/20 to-brand-primary/20 rounded-[2rem] blur-xl opacity-25 group-hover:opacity-40 transition-opacity" />
              <div className="relative bg-[#0d0d0d] border border-white/10 rounded-3xl p-4 shadow-2xl">
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Let's build a landing page for my new startup..."
                  className="w-full h-32 bg-transparent text-white placeholder:text-slate-600 resize-none px-4 py-2 focus:outline-none text-base md:text-lg font-medium"
                  disabled={loading}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      handleBuild();
                    }
                  }}
                />
                
                {/* Error message */}
                {error && (
                  <div className="mx-4 mb-3 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-medium">
                    {error}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-white/5 gap-4">
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] md:text-xs font-semibold text-slate-400 hover:text-white transition-all border border-white/5">
                      <Plus className="w-3.5 h-3.5" />
                      Standard
                      <ChevronDown className="w-3 h-3 opacity-50" />
                    </button>
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] md:text-xs font-semibold text-slate-400 hover:text-white transition-all border border-white/5">
                      <Layout className="w-3.5 h-3.5" />
                      Design System
                      <ChevronDown className="w-3 h-3 opacity-50" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                     <div className="flex items-center gap-1.5 text-xs font-mono text-slate-600">
                        <Zap className="w-3 h-3 animate-pulse" />
                        Plan
                     </div>
                     <button 
                       onClick={handleBuild}
                       disabled={!prompt.trim() || loading}
                       className="px-5 py-2.5 bg-brand-primary text-black font-bold rounded-xl hover:bg-opacity-90 active:scale-95 transition-all text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed glow"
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
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs font-mono text-slate-600 uppercase tracking-widest"
            >
              <span className="w-full md:w-auto mb-2 md:mb-0">or start from</span>
              <button className="flex items-center gap-2 hover:text-white transition-colors">
                <SiFigma className="w-4 h-4" /> Figma
              </button>
              <button className="flex items-center gap-2 hover:text-white transition-colors">
                  <SiGithub className="w-4 h-4" /> GitHub
              </button>
              <button className="flex items-center gap-2 hover:text-white transition-colors">
                 <Layout className="w-4 h-4" /> Team template
              </button>
            </motion.div>
          </div>
        </div>

        {/* Recently Viewed area */}
        <div className="w-full max-w-7xl mx-auto px-6 pb-12 transition-all">
          <div className="flex items-center justify-between mb-8 px-4">
             <h3 className="text-sm font-bold text-white tracking-widest uppercase">Recently viewed</h3>
             <button className="text-[10px] font-mono hover:text-brand-primary transition-colors flex items-center gap-2">View all <ArrowRight size={12} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
             {[1,2,3,4].map(i => (
               <div key={i} className="aspect-video rounded-2xl bg-white/5 border border-white/5 p-4 flex flex-col justify-end group cursor-pointer hover:border-white/20 transition-all">
                  <div className="w-8 h-8 rounded-lg bg-brand-primary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                     <Layout className="w-4 h-4 text-brand-primary" />
                  </div>
                  <h4 className="text-white font-bold text-sm mb-1">Project Delta {i}</h4>
                  <p className="text-[10px] text-slate-600 font-mono">Last edited 2h ago</p>
               </div>
             ))}
          </div>
        </div>
      </main>
    </div>
  );
}
