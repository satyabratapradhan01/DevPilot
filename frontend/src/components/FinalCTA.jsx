import { ArrowRight, Sparkles } from 'lucide-react';
import { Globe3D } from './ui/Globe3D';

const GLOBAL_MARKERS = [
  { lat: 40.7128, lng: -74.006, label: 'New York' },
  { lat: 51.5074, lng: -0.1278, label: 'London' },
  { lat: 35.6762, lng: 139.6503, label: 'Tokyo' },
  { lat: -33.8688, lng: 151.2093, label: 'Sydney' },
  { lat: 48.8566, lng: 2.3522, label: 'Paris' },
  { lat: 28.6139, lng: 77.209, label: 'New Delhi' },
  { lat: -22.9068, lng: -43.1729, label: 'Rio de Janeiro' },
  { lat: 31.2304, lng: 121.4737, label: 'Shanghai' },
  { lat: 25.2048, lng: 55.2708, label: 'Dubai' },
  { lat: 1.3521, lng: 103.8198, label: 'Singapore' },
  { lat: 37.5665, lng: 126.978, label: 'Seoul' },
];

export default function FinalCTA({ onGetStarted }) {
  return (
    <section className="py-24 px-6 bg-[#F8FAFC] border-t border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto">
        <div className="relative min-h-[400px] w-full overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-md">
          <div className="relative z-10 p-8 sm:p-10 md:p-14 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E0F2FE] border border-[#E2E8F0] text-xs font-semibold text-[#1E40AF] mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>Built for global teams</span>
            </div>

            <h2 className="mb-4 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight text-[#0F172A]">
              Ready to build your site{' '}
              <span className="block text-[#4F46E5]">without the wait?</span>
            </h2>

            <p className="mt-3 max-w-lg text-base md:text-lg text-[#64748B] leading-relaxed">
              Start with a single prompt, refine in real time, and preview your working app in seconds.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onGetStarted}
                className="px-6 py-3 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-sm rounded-xl transition-colors inline-flex items-center gap-2 group shadow-sm cursor-pointer"
              >
                Start for free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <a
                href="#features"
                className="px-6 py-3 bg-[#FFFFFF] hover:bg-[#E0F2FE] text-[#0F172A] hover:text-[#1E40AF] font-semibold text-sm rounded-xl border border-[#E2E8F0] transition-colors inline-flex items-center"
              >
                Learn More
              </a>
            </div>
          </div>

          {/* Interactive 3D Globe anchored at bottom-right */}
          <div className="pointer-events-auto absolute -right-40 -bottom-44 size-[420px] sm:-right-28 sm:-bottom-48 sm:size-[480px] md:-right-20 md:-bottom-56 md:size-[580px] opacity-90 sm:opacity-100">
            <Globe3D
              className="h-full w-full"
              markers={GLOBAL_MARKERS}
              config={{
                atmosphereColor: '#4F46E5',
                atmosphereIntensity: 20,
                bumpScale: 5,
                autoRotateSpeed: 0.3,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
