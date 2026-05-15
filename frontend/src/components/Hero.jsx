import { motion } from 'motion/react';
import { ArrowRight, Play, Star, Sparkles } from 'lucide-react';

export default function Hero({ onGetStarted }) {
  const titleWords = ["Websites", "for", "Engineers."];

  return (
    <section className="relative pt-32 pb-24 px-6 overflow-hidden grid-bg min-h-[90vh] flex items-center">
      {/* Dynamic Background Elements */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.3, 0.2],
          x: [0, 50, 0],
          y: [0, -30, 0]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-primary/20 blur-[120px] rounded-full pointer-events-none" 
      />
      <motion.div 
        animate={{ 
          scale: [1.2, 1, 1.2],
          opacity: [0.1, 0.2, 0.1],
          x: [0, -40, 0],
          y: [0, 40, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-brand-secondary/10 blur-[100px] rounded-full pointer-events-none" 
      />

      {/* Floating Sparkles */}
      <motion.div
        animate={{ y: [0, -20, 0], opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute top-40 right-[15%] text-brand-primary/20 pointer-events-none hidden lg:block"
      >
        <Sparkles size={48} />
      </motion.div>

      <div className="max-w-7xl mx-auto relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-bold uppercase tracking-[0.2em] mb-10 backdrop-blur-md"
        >
          <motion.span
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Star className="w-3.5 h-3.5 fill-brand-primary text-brand-primary" />
          </motion.span>
          Introducing DevPilot 1.0
        </motion.div>

        <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-8 overflow-hidden">
          {titleWords.map((word, i) => (
            <motion.span
              key={i}
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ 
                delay: 0.2 + (i * 0.1), 
                duration: 0.8, 
                ease: [0.215, 0.61, 0.355, 1] 
              }}
              className={`inline-block mr-4 ${i === 2 ? 'text-gradient' : ''}`}
            >
              {word}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed"
        >
          The code-first website builder. Build production-ready sites with 
          React components, Tailwind CSS, and Git-centric workflows.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <motion.button 
            onClick={onGetStarted}
            whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(255,255,255,0.2)" }}
            whileTap={{ scale: 0.95 }}
            className="px-10 py-5 bg-white text-slate-900 font-bold rounded-2xl transition-all flex items-center gap-3 group shadow-2xl shadow-white/10"
          >
            Start Building 
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>
          
          <motion.button 
            whileHover={{ backgroundColor: "rgba(255,255,255,0.08)" }}
            className="px-10 py-5 glass border-white/5 font-bold rounded-2xl transition-all flex items-center gap-3 group"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
              <Play className="w-4 h-4 fill-white" />
            </div>
            Watch Demo
          </motion.button>
        </motion.div>

        {/* Logo Cloud Subtitle with Scroll Animation */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1 }}
          className="mt-28"
        >
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px w-8 bg-white/5" />
            <p className="text-[10px] font-mono text-slate-600 uppercase tracking-[0.4em]">Trusted by engineers at</p>
            <div className="h-px w-8 bg-white/5" />
          </div>
          
          <div className="flex flex-wrap justify-center items-center gap-x-16 gap-y-10 opacity-30 grayscale transition-all hover:opacity-60 hover:grayscale-0">
             {['Linear', 'Vercel', 'Stripe', 'GitHub', 'Tailwind'].map((logo) => (
               <motion.div 
                 key={logo}
                 whileHover={{ y: -5, opacity: 1 }}
                 className="font-black text-2xl tracking-tighter cursor-default"
               >
                 {logo}
               </motion.div>
             ))}
          </div>
        </motion.div>

        {/* Floating Feature Tags */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="mt-20 flex flex-wrap justify-center gap-x-10 gap-y-6 text-xs font-mono text-slate-400 uppercase tracking-widest bg-white/[0.02] backdrop-blur-sm border border-white/5 p-6 rounded-3xl max-w-3xl mx-auto"
        >
          <span className="flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent"></span>
            </span>
            Zero Latency
          </span>
          <div className="w-px h-4 bg-white/5 mx-2 hidden sm:block" />
          <span className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="w-2 h-2 border border-brand-primary/50 rounded-xs"
            />
            Edge First
          </span>
          <div className="w-px h-4 bg-white/5 mx-2 hidden sm:block" />
          <span className="flex items-center gap-3">
            <div className="flex gap-0.5">
              {[1, 2, 3].map(i => (
                <motion.div 
                  key={i}
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{ duration: 1.5, delay: i * 0.2, repeat: Infinity }}
                  className="w-1 h-1 bg-brand-secondary rounded-full"
                />
              ))}
            </div>
            AI Optimized
          </span>
        </motion.div>
      </div>
    </section>
  );
}
