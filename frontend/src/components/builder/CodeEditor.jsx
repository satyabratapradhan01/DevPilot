import Editor from '@monaco-editor/react';
import { FileText, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';

/**
 * Detect language from file extension for Monaco.
 */
function getLanguage(filename) {
  if (!filename) return 'plaintext';
  const ext = filename.split('.').pop().toLowerCase();
  const map = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    css: 'css',
    html: 'html',
    json: 'json',
    md: 'markdown',
    py: 'python',
  };
  return map[ext] || 'plaintext';
}

function flattenFiles(items, acc = []) {
  for (const item of items) {
    if (item.type === 'file') {
      acc.push(item);
    } else if (item.type === 'folder' && item.children) {
      flattenFiles(item.children, acc);
    }
  }
  return acc;
}

/**
 * Dark Monaco editor wrapped inside a light file-navigation bar for optimal contrast.
 */
export default function CodeEditor({ selectedFile, onCodeChange, files = [], onFileClick }) {
  const flatFiles = useMemo(() => flattenFiles(files), [files]);

  if (!selectedFile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#F8FAFC]">
        <div className="w-14 h-14 rounded-2xl bg-[#E0F2FE] flex items-center justify-center mb-4">
          <FileText className="text-[#1E40AF]" size={24} />
        </div>
        <div className="text-sm font-semibold text-[#0F172A] mb-1">Select a file to inspect or edit</div>
        <div className="text-xs text-[#64748B]">Choose any file from the File Explorer panel</div>
      </div>
    );
  }

  const language = getLanguage(selectedFile.name);
  const pathParts = selectedFile.path.split('/').filter(Boolean);

  return (
    <div className="flex-1 flex flex-col bg-[#FFFFFF] min-w-0 min-h-0">
      {/* Quick File Navigation Strip */}
      {flatFiles.length > 0 && (
        <div className="h-9 px-2 flex items-center gap-1 border-b border-[#E2E8F0] bg-[#F8FAFC] overflow-x-auto scrollbar-hide">
          {flatFiles.slice(0, 12).map((file) => {
            const isActive = file.path === selectedFile.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => onFileClick?.(file)}
                className={`px-2.5 py-1 rounded-lg text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#4F46E5] text-white font-semibold shadow-xs'
                    : 'text-[#64748B] hover:bg-[#E0F2FE]/60 hover:text-[#1E40AF]'
                }`}
              >
                {file.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Breadcrumb & Language Bar */}
      <div className="h-9 px-4 flex items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {pathParts.map((part, i) => (
            <span key={i} className="flex items-center gap-1 flex-shrink-0">
              {i > 0 && <ChevronRight size={12} className="text-[#64748B]" />}
              <span
                className={`text-xs ${
                  i === pathParts.length - 1 ? 'text-[#0F172A] font-semibold' : 'text-[#64748B]'
                }`}
              >
                {part}
              </span>
            </span>
          ))}
        </div>
        <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-mono font-medium flex-shrink-0">
          {language}
        </span>
      </div>

      {/* Dark Monaco Editor for coding readability */}
      <div className="flex-1 min-h-0 bg-[#1E1E1E]">
        <Editor
          height="100%"
          path={selectedFile.path}
          language={language}
          theme="vs-dark"
          value={selectedFile.content || ''}
          onChange={(value) => onCodeChange?.(selectedFile.path, value ?? '')}
          options={{
            readOnly: false,
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: '"JetBrains Mono", "Fira Code", monospace',
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            padding: { top: 16, bottom: 16 },
            lineNumbers: 'on',
            renderWhitespace: 'none',
            bracketPairColorization: { enabled: true },
            scrollbar: {
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
            },
          }}
        />
      </div>
    </div>
  );
}
