import { motion } from 'motion/react';
import { ArrowRight, Zap } from 'lucide-react';

export default function FinalCTA({ onGetStarted }) {
  return (
    <section className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative glass p-12 md:p-20 rounded-[3rem] text-center overflow-hidden"
        >
          {/* Background Decorative Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-secondary/10 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

          <div className="relative z-10">
            <Zap className="w-12 h-12 text-brand-primary mx-auto mb-8 animate-pulse" />
            <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-8 leading-none">
              Ready to ship <br className="hidden md:block"/> at the speed of thought?
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
              Stop fighting with grid systems and browser inconsistencies. Build your next 
              project with the precision of code and the speed of DevPilot.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={onGetStarted}
                className="px-8 py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all flex items-center gap-2 group scale-100 hover:scale-105 active:scale-95 shadow-2xl shadow-white/10"
              >
                Create Account Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="text-slate-500 font-bold hover:text-white transition-colors">
                Talk to Sales
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
