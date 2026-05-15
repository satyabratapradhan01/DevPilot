import { motion } from 'motion/react';
import { ChevronRight, Code2, Cpu, Globe, Terminal } from 'lucide-react';

export default function ProductShowcase() {
  return (
    <section id="product" className="py-24 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-brand-primary font-mono text-xs uppercase tracking-[0.3em] font-bold mb-4 block">The Interface</span>
            <h2 className="text-5xl md:text-6xl font-bold mb-8 tracking-tighter leading-none">Code, then <br/> Publish.</h2>
            <p className="text-lg text-slate-400 mb-10 leading-relaxed">
              DevPilot bridges the gap between visual design and technical implementation. 
              We generate clean, type-safe React code that follows your existing 
              standards, giving you the speed of a builder with the power of an IDE.
            </p>

            <div className="space-y-6">
              {[
                { icon: Terminal, title: 'Component Marketplace', desc: 'Plug into hundreds of production-ready React components.' },
                { icon: Code2, title: 'Clean Code Export', desc: 'Zero lock-in. Export standard Tailwind and React code anytime.' },
                { icon: Globe, title: 'Serverless Deployment', desc: 'Deploy to the edge in seconds with automated SSL and scale.' }
              ].map((item, i) => (
                <div key={item.title} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-brand-primary" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1">{item.title}</h4>
                    <p className="text-slate-400 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40, rotate: 2 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            {/* Mockup Frame */}
            <div className="relative z-10 glass p-3 rounded-[2.5rem] shadow-2xl shadow-brand-primary/20">
              <div className="bg-slate-900 rounded-[2rem] overflow-hidden aspect-video relative">
                 {/* Mock UI Contents */}
                 <div className="absolute inset-0 flex">
                   {/* Sidebar */}
                   <div className="w-16 border-r border-white/5 bg-slate-950 flex flex-col items-center py-4 gap-4">
                     <div className="w-8 h-8 rounded-lg bg-white/10" />
                     <div className="w-8 h-8 rounded-lg bg-white/5" />
                     <div className="w-8 h-8 rounded-lg bg-white/5" />
                   </div>
                   {/* Main Area */}
                   <div className="flex-1 flex flex-col bg-slate-900 pt-8 px-8">
                     <div className="h-4 w-32 bg-white/5 rounded-full mb-6" />
                     <div className="grid grid-cols-2 gap-4 flex-1 pb-8">
                       <div className="rounded-2xl border border-white/5 bg-slate-950 p-4">
                         <div className="h-2 w-16 bg-brand-primary/20 rounded-full mb-4" />
                         <div className="space-y-2">
                           <div className="h-1.5 w-full bg-white/5 rounded-full" />
                           <div className="h-1.5 w-3/4 bg-white/5 rounded-full" />
                         </div>
                       </div>
                       <div className="rounded-2xl border border-white/5 bg-slate-950 p-4">
                         <div className="h-2 w-16 bg-brand-secondary/20 rounded-full mb-4" />
                         <div className="space-y-2">
                           <div className="h-1.5 w-full bg-white/5 rounded-full" />
                           <div className="h-1.5 w-1/2 bg-white/5 rounded-full" />
                         </div>
                       </div>
                       <div className="col-span-2 rounded-2xl border border-white/5 bg-linear-to-br from-brand-primary/10 to-brand-secondary/10 p-4">
                         <div className="flex items-center gap-4">
                            <Cpu className="w-8 h-8 text-brand-primary" />
                            <div className="h-4 w-24 bg-white/10 rounded-full" />
                         </div>
                       </div>
                     </div>
                   </div>
                 </div>
                 
                 {/* Overlay Gradient */}
                 <div className="absolute inset-0 bg-linear-to-t from-slate-900/80 via-transparent pointer-events-none" />
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-brand-primary/20 blur-[60px] rounded-full" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-brand-secondary/20 blur-[60px] rounded-full" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
