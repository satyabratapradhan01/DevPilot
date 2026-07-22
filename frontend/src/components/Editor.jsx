import { motion } from 'motion/react';
import { 
  Plus, 
  Send, 
  ChevronLeft, 
  Eye, 
  Code2, 
  Database, 
  Settings, 
  Share2, 
  Rocket, 
  CheckCircle2, 
  Circle,
  Clock,
  Maximize2,
  Terminal,
  FolderTree
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Editor({ prompt, onBack }) {
  const [messages, setMessages] = useState([
    { role: 'user', content: prompt || 'Build a modern legal dashboard with dark mode.' }
  ]);
  const [activeTab, setActiveTab] = useState('preview');
  const [isGenerating, setIsGenerating] = useState(true);
  const [showChat, setShowChat] = useState(true);

  // Mock plan steps
  const steps = [
    { label: 'Scaffold Vite + React project', status: 'completed' },
    { label: 'Set up Tailwind CSS configuration', status: 'completed' },
    { label: 'Implement UI components and layout', status: 'working' },
    { label: 'Integrate dynamic data hooks', status: 'pending' },
    { label: 'Run build to verify', status: 'pending' },
  ];

  useEffect(() => {
    // Simulate generation completion
    const timer = setTimeout(() => setIsGenerating(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#070707] text-slate-400 overflow-hidden font-sans">
      {/* Header */}
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-2 md:px-4 bg-[#0a0a0a] z-20">
        <div className="flex items-center gap-4 lg:gap-12">
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={onBack}
              className="p-1.5 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center">
                <span className="text-brand-primary text-[10px] font-black italic">DP</span>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                 <span className="text-white font-bold text-sm truncate max-w-[100px] md:max-w-none">project-delta-v1</span>
                 <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary text-[10px] font-bold border border-brand-primary/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                    Live
                 </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <button 
             onClick={() => setShowChat(!showChat)}
             className={`lg:hidden p-2 rounded-lg transition-all ${showChat ? 'bg-brand-primary/10 text-brand-primary' : 'text-slate-500 hover:text-white'}`}
          >
            <Terminal className="w-4 h-4" />
          </button>
          <button className="hidden md:block p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all">
            <Settings className="w-4 h-4" />
          </button>
          <div className="hidden md:block h-4 w-px bg-white/5 mx-1" />
          <button className="hidden sm:flex items-center gap-2 px-3 py-1.5 h-9 bg-white/5 hover:bg-white/10 text-xs font-bold text-white rounded-lg transition-all border border-white/5">
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Share</span>
          </button>
          <button className="flex items-center gap-2 px-3 md:px-4 py-1.5 h-9 bg-brand-primary text-black font-bold text-xs rounded-lg hover:bg-opacity-90 transition-all glow">
            <Rocket className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Publish</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Chat Panel */}
        <div className={`fixed inset-y-0 left-0 z-30 w-full lg:w-[450px] lg:relative lg:translate-x-0 border-r border-white/5 flex flex-col bg-[#070707] transition-transform duration-300 ${showChat ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="lg:hidden p-4 border-b border-white/5 flex items-center justify-between">
             <span className="text-xs font-bold text-white uppercase tracking-widest">DevPilot Chat</span>
             <button onClick={() => setShowChat(false)} className="p-1 hover:bg-white/5 rounded-lg"><ChevronLeft size={16} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                {msg.role === 'user' ? (
                  <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tr-sm p-4 max-w-[90%] text-white text-sm font-medium">
                    {msg.content}
                  </div>
                ) : (
                  <div className="w-full space-y-6">
                    <div className="flex items-center gap-2 text-white font-black text-xs italic opacity-50">
                      DEVPILOT
                    </div>
                    <div className="text-slate-300 text-sm leading-relaxed">
                      Let me check the current project structure first.
                    </div>
                    
                    {/* Activity Section */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 overflow-hidden">
                       <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                             <Terminal size={14} className="text-brand-primary" />
                             2 commands executed
                          </div>
                          <ChevronLeft className="w-3 h-3 -rotate-90 text-slate-600" />
                       </div>
                       <div className="text-xs font-mono text-slate-400 opacity-60 bg-black/50 p-3 rounded-lg border border-white/5">
                          $ npm install lucide-react motion/react<br/>
                          $ vite build...
                       </div>
                    </div>

                    <p className="text-sm text-slate-400">
                      Empty project. I'll build a full-featured landing page with React + Vite + Framer Motion.
                    </p>

                    {/* Plan Steps */}
                    <div className="space-y-3 pl-4">
                       <h4 className="text-[10px] font-mono font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">Plan</h4>
                       {steps.map((step, idx) => (
                         <div key={idx} className="flex items-center gap-3 group">
                           {step.status === 'completed' ? (
                             <CheckCircle2 size={16} className="text-brand-accent" />
                           ) : step.status === 'working' ? (
                             <div className="w-4 h-4 rounded-full border-2 border-brand-primary border-t-transparent animate-spin" />
                           ) : (
                             <Circle size={16} className="text-slate-700" />
                           )}
                           <span className={`text-xs font-medium transition-colors ${
                              step.status === 'completed' ? 'text-slate-300' : 
                              step.status === 'working' ? 'text-brand-primary' : 'text-slate-600'
                           }`}>
                             {step.label}
                           </span>
                         </div>
                       ))}
                    </div>

                    {isGenerating && (
                      <div className="flex items-center gap-4 p-4 bg-brand-primary/5 border border-brand-primary/10 rounded-2xl">
                         <Rocket className="w-5 h-5 text-brand-primary animate-bounce" />
                         <div className="flex-1">
                            <div className="text-xs font-bold text-brand-primary mb-1">Generating your site...</div>
                            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                               <motion.div 
                                 initial={{ width: 0 }}
                                 animate={{ width: "70%" }}
                                 transition={{ duration: 5 }}
                                 className="h-full bg-brand-primary shadow-[0_0_10px_rgba(56,189,248,0.5)]" 
                               />
                            </div>
                         </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Prompt input area */}
          <div className="p-4 border-t border-white/5 bg-[#0a0a0a]">
            <div className="relative group">
               <div className="absolute -inset-0.5 bg-linear-to-r from-brand-primary/20 to-brand-secondary/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
               <div className="relative bg-[#0d0d0d] border border-white/10 rounded-xl p-3 flex flex-col gap-3">
                  <textarea 
                    placeholder="How can DevPilot help you today? (or /command)"
                    className="w-full h-24 bg-transparent text-slate-200 placeholder:text-slate-600 resize-none px-2 py-1 focus:outline-none text-sm font-medium"
                  />
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-1.5">
                        <button className="p-1.5 hover:bg-white/5 rounded-lg text-slate-600 transition-colors">
                           <Plus size={16} />
                        </button>
                        <button className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/5 text-[10px] font-mono text-slate-600">
                           Standard <ChevronLeft size={10} className="-rotate-90" />
                        </button>
                     </div>
                     <div className="flex items-center gap-3">
                        <button className="flex items-center gap-1.5 text-[10px] font-mono text-slate-700">
                           <Clock size={12} /> Plan
                        </button>
                        <button className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-600 hover:bg-brand-primary hover:text-black transition-all">
                           <Send size={14} />
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="flex-1 bg-[#121212] relative overflow-hidden flex flex-col">
          <div className="p-2 border-b border-white/5 flex items-center justify-between bg-[#0a0a0a]">
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
               <button 
                 onClick={() => setActiveTab('preview')}
                 className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold transition-all ${
                   activeTab === 'preview' ? 'bg-white/10 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                 }`}
               >
                 <Eye className="w-3 md:w-3.5 h-3 md:h-3.5" />
                 Preview
               </button>
               <button 
                 onClick={() => setActiveTab('code')}
                 className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold transition-all ${
                   activeTab === 'code' ? 'bg-white/10 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                 }`}
               >
                 <Code2 className="w-3 md:w-3.5 h-3 md:h-3.5" />
                 Code
               </button>
               <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold text-slate-500 hover:text-slate-300 transition-all">
                 <Database className="w-3 md:w-3.5 h-3 md:h-3.5" />
                 Console
               </button>
            </div>
            <div className="flex items-center gap-3 px-4">
               <button className="hover:text-white transition-colors text-slate-600"><Maximize2 size={14} /></button>
               <button className="hover:text-white transition-colors text-slate-600"><Rocket size={14} /></button>
            </div>
          </div>

          {activeTab === 'preview' ? (
            <div className="flex-1 flex flex-col relative">
               <div className="p-2 px-4 flex items-center justify-between text-[10px] font-mono text-slate-600 bg-black/20">
                  <div className="flex items-center gap-3">
                     <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-brand-accent" />
                        Rendering Preview
                     </span>
                     <div className="h-3 w-px bg-white/5" />
                     <span className="opacity-40">localhost:3000</span>
                  </div>
               </div>
               
               <div className="flex-1 flex items-center justify-center p-12 overflow-y-auto">
                   <div className="w-full h-full glass rounded-3xl flex flex-col items-center justify-center animate-pulse">
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
                         <Rocket className="text-white/20" size={32} />
                      </div>
                      <div className="text-xl font-bold text-white/20">Your preview will appear here</div>
                      <div className="mt-4 text-xs font-mono text-white/10 uppercase tracking-[0.3em]">Assembling UI Components</div>
                   </div>
               </div>
            </div>
          ) : (
            <div className="flex-1 flex overflow-hidden">
               {/* Explorer sidebar */}
               <div className="w-64 border-r border-white/5 bg-[#0a0a0a] flex flex-col">
                  <div className="p-4 flex items-center justify-between border-b border-white/5">
                     <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">Explorer</span>
                     <button className="text-slate-600 hover:text-white transition-colors"><FolderTree size={14} /></button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 py-6 space-y-4">
                     <div className="space-y-1">
                        <div className="text-[10px] font-mono text-slate-700 uppercase mb-2">Source</div>
                        <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-brand-primary/10 text-brand-primary text-xs font-bold">
                           <Code2 size={14} /> App.jsx
                        </div>
                        <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-slate-500 text-xs hover:bg-white/5 transition-colors">
                           <Code2 size={14} /> main.jsx
                        </div>
                        <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-slate-500 text-xs hover:bg-white/5 transition-colors">
                           <Database size={14} /> index.css
                        </div>
                     </div>
                     <div className="space-y-1">
                        <div className="text-[10px] font-mono text-slate-700 uppercase mb-2">Components</div>
                        {['Header', 'Hero', 'Footer', 'Card'].map(name => (
                           <div key={name} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-slate-500 text-xs hover:bg-white/5 transition-colors">
                              <Code2 size={14} /> {name}.jsx
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
               {/* Editor area */}
               <div className="flex-1 flex flex-col bg-[#070707]">
                  <div className="flex-1 p-8 font-mono text-sm overflow-y-auto">
                     <div className="flex gap-4">
                        <div className="text-slate-700 text-right w-8 select-none">
                           {Array.from({length: 20}).map((_, i) => <div key={i}>{i+1}</div>)}
                        </div>
                        <div className="text-brand-primary">
                           <span className="text-brand-secondary">import</span> &#123; useState &#125; <span className="text-brand-secondary">from</span> <span className="text-brand-accent">'react'</span>;<br/>
                           <span className="text-brand-secondary">import</span> Navbar <span className="text-brand-secondary">from</span> <span className="text-brand-accent">'./components/Navbar'</span>;<br/>
                           <br/>
                           <span className="text-brand-secondary">export default function</span> <span className="text-white">App</span>() &#123;<br/>
                           &nbsp;&nbsp;<span className="text-brand-secondary">return</span> (<br/>
                           &nbsp;&nbsp;&nbsp;&nbsp;&lt;<span className="text-brand-secondary">div</span> className=<span className="text-brand-accent">"min-h-screen grid-bg"</span>&gt;<br/>
                           &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;<span className="text-brand-secondary">Navbar</span> /&gt;<br/>
                           &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;<span className="text-brand-secondary">main</span> className=<span className="text-brand-accent">"p-8"</span>&gt;<br/>
                           &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;<span className="text-brand-secondary">h1</span>&gt;Hello World&lt;/<span className="text-brand-secondary">h1</span>&gt;<br/>
                           &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;/<span className="text-brand-secondary">main</span>&gt;<br/>
                           &nbsp;&nbsp;&nbsp;&nbsp;&lt;/<span className="text-brand-secondary">div</span>&gt;<br/>
                           &nbsp;&nbsp;);<br/>
                           &#125;
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
