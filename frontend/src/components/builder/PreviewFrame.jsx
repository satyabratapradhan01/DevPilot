import { useState, useEffect, useRef } from 'react';
import Loader from './Loader';

/**
 * WebContainer preview iframe.
 * Boots npm install → npm run dev → shows the live preview.
 * Same logic as original Editor.jsx PreviewFrame — no changes.
 */
export default function PreviewFrame({ webContainer, files }) {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('Booting WebContainer...');
  const hasStartedRef = useRef(false);


  useEffect(() => {
  if (!webContainer || files.length === 0 || hasStartedRef.current) return;
  hasStartedRef.current = true;

  let cancelled = false;

  async function run() {
    try {
      setStatus('Installing dependencies...');
      const installProcess = await webContainer.spawn('npm', ['install']);

      installProcess.output.pipeTo(
        new WritableStream({
          write(data) {
            console.log('[npm install]', data);
          },
        })
      );

      const exitCode = await installProcess.exit;
      if (cancelled) return;
      if (exitCode !== 0) {
        setStatus(`npm install failed (exit code ${exitCode})`);
        return;
      }

      webContainer.on('server-ready', (port, serverUrl) => {
        if (!cancelled) {
          console.log(`Server ready at ${serverUrl}:${port}`);
          setUrl(serverUrl);
          setStatus('');
        }
      });

      setStatus('Starting dev server...');
      await webContainer.spawn('npm', ['run', 'dev']);
    } catch (err) {
      console.error('WebContainer error:', err);
      if (!cancelled) {
        setStatus(`Error: ${err.message}`);
      }
    }
  }

  run();

  return () => {
    cancelled = true;
  };
}, [webContainer, files.length]);

  if (!url) {
    return <Loader status={status} subtitle="WebContainer Runtime" />;
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* URL bar */}
      <div className="h-9 px-4 flex items-center gap-3 text-[11px] font-mono text-slate-600 bg-[#0c0c0c] border-b border-white/5">
        <span className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.4)]" />
          Live
        </span>
        <div className="h-3 w-px bg-white/5" />
        <span className="text-slate-700 truncate">{url}</span>
      </div>

      {/* iframe */}
      <iframe
        src={url}
        className="flex-1 w-full border-0 bg-white"
        title="Preview"
      />
    </div>
  );
}
