import { Eye, Code2, PanelLeft } from 'lucide-react';
import CodeEditor from './CodeEditor';
import PreviewFrame from './PreviewFrame';

/**
 * Right workspace panel containing Code & Preview tabs, file navigation,
 * dark Monaco editor, and persistent WebContainer preview.
 */
export default function TabView({
  activeTab,
  onTabChange,
  files,
  selectedFile,
  onFileClick,
  webContainer,
  onCodeChange,
  showFileExplorer,
  onToggleFileExplorer,
}) {
  const tabs = [
    { id: 'code', label: 'Code', icon: Code2 },
    { id: 'preview', label: 'Preview', icon: Eye },
  ];

  return (
    <div className="flex-1 bg-[#FFFFFF] relative overflow-hidden flex flex-col min-w-0">
      {/* ── Workspace Toolbar ──────────────────────────────── */}
      <div className="h-11 px-3 border-b border-[#E2E8F0] flex items-center justify-between gap-3 bg-[#FFFFFF]">
        {/* File Explorer Toggle */}
        <button
          type="button"
          onClick={onToggleFileExplorer}
          aria-label={showFileExplorer ? 'Hide file explorer' : 'Show file explorer'}
          aria-expanded={showFileExplorer}
          className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            showFileExplorer
              ? 'bg-[#E0F2FE] text-[#1E40AF] border-[#E2E8F0]'
              : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
          }`}
        >
          <PanelLeft size={14} />
          Files
        </button>

        {/* Code / Preview Switcher with Indigo Active Indicator */}
        <div className="flex items-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-1 mx-auto lg:mx-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#4F46E5] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Contextual Info Highlight */}
        <div className="hidden md:flex items-center">
          <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-medium truncate max-w-[180px]">
            {activeTab === 'code'
              ? selectedFile?.name || 'No file selected'
              : 'WebContainer Runtime'}
          </span>
        </div>
      </div>

      {/* ── Tab Content ─────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden min-w-0 min-h-0">
        <div className={activeTab === 'preview' ? 'flex-1 flex overflow-hidden min-w-0' : 'hidden'}>
          <PreviewFrame webContainer={webContainer} files={files} />
        </div>

        {activeTab === 'code' && (
          <CodeEditor
            selectedFile={selectedFile}
            onCodeChange={onCodeChange}
            files={files}
            onFileClick={onFileClick}
          />
        )}
      </div>
    </div>
  );
}
