import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { PRICING_TIERS } from '../constants';

export default function Pricing({ onSelectPlan }) {
  return (
    <section id="pricing" className="py-24 px-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[500px] bg-brand-secondary/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 text-center">
        <div className="mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Simple, Transparent <br className="hidden md:block"/>Infrastructure.</h2>
          <p className="text-slate-500 max-w-xl mx-auto font-medium">Scale your AI operations with predictable costs and high-performance resources.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PRICING_TIERS.map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`p-8 rounded-[2.5rem] flex flex-col text-left transition-all ${
                tier.highlighted 
                ? 'bg-slate-900 border-2 border-white/10 scale-105 shadow-2xl shadow-white/5 relative z-10' 
                : 'bg-black/50 border border-white/5'
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white text-slate-950 text-[10px] font-black uppercase tracking-widest py-1 px-4 rounded-full">
                  Most Popular
                </div>
              )}
              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                <p className="text-slate-500 text-sm h-10 font-medium">{tier.description}</p>
              </div>
              
              <div className="mb-8">
                <span className="text-5xl font-bold text-white">{tier.price}</span>
                {tier.price !== 'Custom' && <span className="text-slate-600 ml-2">/month</span>}
              </div>

              <div className="space-y-4 mb-10 flex-1">
                {tier.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3 text-sm text-slate-400">
                    <Check className="w-4 h-4 text-white/40 shrink-0" />
                    {feature}
                  </div>
                ))}
              </div>

              <button 
                onClick={onSelectPlan}
                className={`w-full py-4 rounded-2xl font-bold transition-all ${
                tier.highlighted 
                ? 'bg-white text-slate-950 hover:bg-slate-200' 
                : 'bg-white/5 text-white hover:bg-white/10'
              }`}>
                {tier.cta}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
