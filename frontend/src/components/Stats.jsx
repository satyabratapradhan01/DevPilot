import { STATS } from '../constants';

export default function Stats() {
  return (
    <section className="py-16 border-y border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <div className="text-4xl md:text-5xl font-black text-[#0F172A] mb-2 tracking-tighter">
                {stat.value}<span className="text-[#4F46E5]">{stat.suffix}</span>
              </div>
              <div className="text-xs font-mono text-[#64748B] uppercase tracking-[0.2em]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
