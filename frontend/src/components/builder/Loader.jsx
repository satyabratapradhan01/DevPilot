import { Loader2 } from 'lucide-react';

/**
 * Reusable loading spinner with status text.
 * Used in PreviewFrame and other builder components.
 */
export default function Loader({ status = 'Loading...', subtitle = '' }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-12">
      <div className="w-full h-full bg-[#0a0a0a] border border-white/5 rounded-2xl flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mb-5">
          <Loader2 className="text-brand-primary animate-spin" size={28} />
        </div>
        <div className="text-sm font-semibold text-white/40">{status}</div>
        {subtitle && (
          <div className="mt-3 text-[10px] font-mono text-white/10 uppercase tracking-[0.3em]">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
