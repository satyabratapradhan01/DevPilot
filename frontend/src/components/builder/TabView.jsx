import { Eye, Code2, Database } from 'lucide-react';
import FileExplorer from './FileExplorer';
import CodeEditor from './CodeEditor';
import PreviewFrame from './PreviewFrame';

/**
 * Tab bar + content area for Preview | Code | Console.
 * Matches Bolt.new tab design from the reference screenshots.
 */
export default function TabView({
  activeTab,
  onTabChange,
  files,
  selectedFile,
  onFileClick,
  webContainer,
  onCodeChange,
}) {
  const tabs = [
    { id: 'preview', label: 'Preview', icon: Eye },
    { id: 'code', label: 'Code', icon: Code2 },
    { id: 'database', label: 'Database', icon: Database },
  ];

  return (
    <div className="flex-1 bg-[#0a0a0a] relative overflow-hidden flex flex-col">
      {/* ── Tab Bar ─────────────────────────────────────────── */}
      <div className="h-10 border-b border-white/5 flex items-center justify-center bg-[#0c0c0c]">
        <div className="flex items-center bg-white/[0.04] rounded-lg p-[3px]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${isActive
                    ? 'bg-white/10 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-300'
                  }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Tab Content ─────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        <div className={activeTab === 'preview' ? 'flex-1 flex overflow-hidden' : 'hidden'}>
          <PreviewFrame webContainer={webContainer} files={files} />
        </div>

        {activeTab === 'code' && (
          <>
            <FileExplorer
              files={files}
              selectedFile={selectedFile}
              onFileClick={onFileClick}
            />
            <CodeEditor selectedFile={selectedFile} onCodeChange={onCodeChange}/>
          </>
        )}

        {/* {activeTab === 'database' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-5">
              <Database className="text-slate-600" size={28} />
            </div>
            <div className="text-lg font-bold text-slate-500 mb-2">Coming Soon</div>
            <div className="text-xs text-slate-700 max-w-xs">
              Database management will appear here in a future update.
            </div>
          </div>
        )} */}
      </div>
    </div>
  );
}