import { Check } from 'lucide-react';
import { PRICING_TIERS } from '../constants';

export default function Pricing({ onSelectPlan }) {
  return (
    <section id="pricing" className="py-24 px-6 relative bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto relative z-10 text-center">
        <div className="mb-16">
          <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-mono uppercase tracking-[0.15em] font-semibold mb-3">
            Pricing
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-[#0F172A]">
            Start free. Scale as you ship.
          </h2>
          <p className="text-[#64748B] max-w-xl mx-auto">
            Transparent plans for solo makers, freelancers, and engineering teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`p-8 rounded-2xl flex flex-col text-left transition-all bg-[#FFFFFF] ${
                tier.highlighted
                  ? 'border-2 border-[#4F46E5] shadow-md relative z-10'
                  : 'border border-[#E2E8F0] shadow-sm hover:shadow-md'
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#4F46E5] text-white text-xs font-bold uppercase tracking-wider py-1 px-4 rounded-full shadow-sm">
                  Most Popular
                </div>
              )}
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-2 text-[#0F172A]">{tier.name}</h3>
                <p className="text-[#64748B] text-sm min-h-10">{tier.description}</p>
              </div>

              <div className="mb-8">
                <span className="text-5xl font-bold text-[#0F172A]">{tier.price}</span>
                {tier.price !== 'Custom' && (
                  <span className="text-[#64748B] ml-2 text-sm">/month</span>
                )}
              </div>

              <div className="space-y-3.5 mb-8 flex-1">
                {tier.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3 text-sm text-[#0F172A]">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    {feature}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onSelectPlan}
                className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer ${
                  tier.highlighted
                    ? 'bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-sm'
                    : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] hover:bg-[#E0F2FE] hover:text-[#1E40AF]'
                }`}
              >
                {tier.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
