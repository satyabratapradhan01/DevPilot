import { useMemo, useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  FolderClosed,
  FolderOpen,
  FileText,
  Search,
  X,
} from 'lucide-react';

/**
 * Sort items: folders first (alphabetical), then files (alphabetical).
 */
function sortItems(items) {
  const folders = items.filter((i) => i.type === 'folder').sort((a, b) => a.name.localeCompare(b.name));
  const fileItems = items.filter((i) => i.type === 'file').sort((a, b) => a.name.localeCompare(b.name));
  return [...folders, ...fileItems];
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
 * Single file/folder node in the tree.
 */
function FileNode({ item, depth, onFileClick, selectedPath }) {
  const [isExpanded, setIsExpanded] = useState(depth === 0 && item.name === 'src');

  const handleClick = () => {
    if (item.type === 'folder') {
      setIsExpanded(!isExpanded);
    } else {
      onFileClick(item);
    }
  };

  const isSelected = item.type === 'file' && item.path === selectedPath;

  return (
    <div className="select-none">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
        className={`flex items-center gap-1.5 py-1.5 px-2 mx-1.5 rounded-lg cursor-pointer transition-colors text-[13px] ${
          isSelected
            ? 'bg-[#4F46E5] text-white font-semibold shadow-xs'
            : 'text-[#0F172A] hover:bg-[#E0F2FE]/60 hover:text-[#1E40AF]'
        }`}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={handleClick}
      >
        {item.type === 'folder' ? (
          <span className="text-[#64748B] w-4 flex-shrink-0 flex items-center justify-center">
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
        ) : (
          <span className="w-4 flex-shrink-0" />
        )}

        {item.type === 'folder' ? (
          isExpanded ? (
            <FolderOpen size={15} className="text-[#4F46E5] flex-shrink-0" />
          ) : (
            <FolderClosed size={15} className="text-[#4F46E5] flex-shrink-0" />
          )
        ) : (
          <FileText size={15} className={`flex-shrink-0 ${isSelected ? 'text-white' : 'text-[#64748B]'}`} />
        )}

        <span className="truncate">{item.name}</span>
      </div>

      {item.type === 'folder' && isExpanded && item.children && (
        <div>
          {sortItems(item.children).map((child, index) => (
            <FileNode
              key={`${child.path}-${index}`}
              item={child}
              depth={depth + 1}
              onFileClick={onFileClick}
              selectedPath={selectedPath}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Project file explorer panel with search filter and file count indicator.
 */
export default function FileExplorer({ files, selectedFile, onFileClick, className = '' }) {
  const [searchQuery, setSearchQuery] = useState('');

  const allFiles = useMemo(() => flattenFiles(files), [files]);

  const filteredFiles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    return allFiles.filter(
      (f) => f.name.toLowerCase().includes(query) || f.path.toLowerCase().includes(query)
    );
  }, [allFiles, searchQuery]);

  return (
    <div className={`bg-[#FFFFFF] flex flex-col flex-shrink-0 h-full ${className}`}>
      {/* Header */}
      <div className="h-11 px-3 flex items-center justify-between border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">Files</span>
          <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-semibold">
            {allFiles.length}
          </span>
        </div>
      </div>

      {/* Filter Input */}
      <div className="p-2 border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="relative flex items-center">
          <Search size={13} className="absolute left-2.5 text-[#64748B] pointer-events-none" />
          <input
            type="text"
            aria-label="Filter project files"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files..."
            className="w-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-lg py-1.5 pl-8 pr-7 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#4F46E5] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear file search"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* File Tree or Search Results */}
      <div className="flex-1 overflow-y-auto py-2 scrollbar-hide">
        {files.length === 0 ? (
          <div className="text-xs text-[#64748B] text-center py-8 px-4">
            Generated files will appear here
          </div>
        ) : searchQuery.trim() ? (
          filteredFiles.length === 0 ? (
            <div className="text-xs text-[#64748B] text-center py-6 px-4">
              No files match "{searchQuery}"
            </div>
          ) : (
            <div className="space-y-0.5">
              {filteredFiles.map((file) => {
                const isSelected = file.path === selectedFile?.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => onFileClick(file)}
                    className={`w-[calc(100%-12px)] mx-1.5 px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#4F46E5] text-white font-semibold'
                        : 'text-[#0F172A] hover:bg-[#E0F2FE]/60 hover:text-[#1E40AF]'
                    }`}
                  >
                    <FileText
                      size={14}
                      className={`flex-shrink-0 ${isSelected ? 'text-white' : 'text-[#64748B]'}`}
                    />
                    <span className="truncate">{file.path.replace(/^\//, '')}</span>
                  </button>
                );
              })}
            </div>
          )
        ) : (
          <div className="space-y-0.5">
            {sortItems(files).map((file, index) => (
              <FileNode
                key={`${file.path}-${index}`}
                item={file}
                depth={0}
                onFileClick={onFileClick}
                selectedPath={selectedFile?.path}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
