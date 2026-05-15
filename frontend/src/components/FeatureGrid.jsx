import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { FEATURES } from '../constants';

export default function FeatureGrid() {
  return (
    <section id="features" className="py-24 px-6 bg-slate-950">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Built for Makers.</h2>
          <p className="text-slate-500 max-w-xl mx-auto font-medium">Professional tools designed to make web development faster, cleaner, and more robust.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, i) => {
            const Icon = Icons[feature.icon] || Icons.HelpCircle;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-8 rounded-3xl border border-white/5 bg-slate-900/50 hover:bg-slate-900 transition-all hover:border-brand-primary/20"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:bg-brand-primary/10 group-hover:text-brand-primary transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-mono text-brand-primary uppercase tracking-[0.2em] mb-2 block">
                  {feature.category}
                </span>
                <h3 className="text-xl font-bold mb-3 group-hover:text-white transition-colors">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
