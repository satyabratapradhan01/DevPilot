import { useMemo, useState } from 'react';
import { RotateCw, TriangleAlert } from 'lucide-react';
import DevPilotLogo from '../components/DevPilotLogo';

/** Only previews served by the WebContainer runtime may be framed here. */
function previewUrl(raw) {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && /\.webcontainer-api\.io$/.test(u.hostname) ? u.href : null;
  } catch {
    return null;
  }
}

/**
 * /preview?url=…  The running app in its own tab.
 * Opening a WebContainer URL directly as a top-level tab shows its
 * "Connect to Project" screen; framed on DevPilot's origin it connects
 * to the editor's runtime on its own, like the preview pane does.
 */
export default function PreviewTab() {
  const url = useMemo(() => previewUrl(new URLSearchParams(window.location.search).get('url') || ''), []);
  const [key, setKey] = useState(0);

  if (!url) {
    return (
      <div className="h-[100dvh] grid place-items-center bg-[#F3F2EE] p-6 text-center text-[#16130F]">
        <div>
          <span className="inline-grid place-items-center w-11 h-11 rounded-full bg-[#FDECEC] text-[#E3202D]"><TriangleAlert className="w-5 h-5" /></span>
          <p className="mt-3 text-[15px] font-semibold">This preview link is not valid</p>
          <p className="mt-1 text-[13px] text-[#16130F]/55">Open the preview from the editor with the New tab button.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] relative bg-white">
      <iframe
        key={key}
        src={url}
        title="App preview"
        className="w-full h-full border-0"
        allow="cross-origin-isolated; clipboard-read; clipboard-write"
      />
      {/* Small, out-of-the-way controls */}
      <div className="group fixed bottom-4 right-4 flex items-center gap-1 p-1 rounded-full bg-[#16130F]/85 backdrop-blur text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,.6)] opacity-60 hover:opacity-100 transition-opacity">
        <DevPilotLogo className="w-7 h-7 rounded-full" alt="DevPilot preview" tone="light" />
        <button
          type="button"
          onClick={() => setKey((k) => k + 1)}
          aria-label="Reload preview"
          title="Reload"
          className="grid place-items-center w-7 h-7 rounded-full hover:bg-white/15 cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
