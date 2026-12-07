import { Loader2 } from 'lucide-react';

/**
 * Reusable loading spinner with status text.
 * Used in PreviewFrame and other builder components.
 */
export default function Loader({ status = 'Loading...', subtitle = '' }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-12">
      <div className="w-full h-full bg-[#FFFFFF] border border-[#E2E8F0] shadow-sm rounded-2xl flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-14 h-14 rounded-full bg-[#E0F2FE] flex items-center justify-center mb-5">
          <Loader2 className="text-[#4F46E5] animate-spin" size={28} />
        </div>
        <div className="text-sm font-semibold text-[#0F172A]">{status}</div>
        {subtitle && (
          <div className="mt-3 text-[10px] font-mono text-[#64748B] uppercase tracking-[0.3em]">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
