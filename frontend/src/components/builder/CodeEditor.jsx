import Editor from '@monaco-editor/react';
import { FileText, ChevronRight } from 'lucide-react';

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

/**
 * Monaco editor wrapper with breadcrumb path display.
 * Shows file path as breadcrumbs (src > components > App.tsx).
 */
export default function CodeEditor({ selectedFile, onCodeChange }) {
  if (!selectedFile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#0a0a0a]">
        <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center mb-4">
          <FileText className="text-slate-700" size={24} />
        </div>
        <div className="text-sm font-semibold text-slate-600 mb-1">Select a file to view</div>
        <div className="text-xs text-slate-700">Choose a file from the explorer panel</div>
      </div>
    );
  }

  // Build breadcrumb from path: /src/App.tsx → src > App.tsx
  const pathParts = selectedFile.path.split('/').filter(Boolean);

  return (
    <div className="flex-1 flex flex-col bg-[#0a0a0a]">
      {/* Breadcrumb header */}
      <div className="h-10 px-4 flex items-center gap-1 border-b border-white/5 bg-[#0c0c0c] overflow-x-auto scrollbar-hide">
        {pathParts.map((part, i) => (
          <span key={i} className="flex items-center gap-1 flex-shrink-0">
            {i > 0 && <ChevronRight size={12} className="text-slate-700" />}
            <span
              className={`text-xs font-medium ${i === pathParts.length - 1 ? 'text-white' : 'text-slate-500'
                }`}
            >
              {part}
            </span>
          </span>
        ))}
      </div>

      {/* Monaco Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          path={selectedFile.path}
          language={getLanguage(selectedFile.name)}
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
