import { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  FolderClosed,
  FolderOpen,
  FileText,
  Search,
} from 'lucide-react';

/**
 * Sort items: folders first (alphabetical), then files (alphabetical).
 * Matches Bolt.new file explorer ordering.
 */
function sortItems(items) {
  const folders = items.filter((i) => i.type === 'folder').sort((a, b) => a.name.localeCompare(b.name));
  const fileItems = items.filter((i) => i.type === 'file').sort((a, b) => a.name.localeCompare(b.name));
  return [...folders, ...fileItems];
}

/**
 * Single file/folder node in the tree.
 */
function FileNode({ item, depth, onFileClick, selectedPath }) {
  const [isExpanded, setIsExpanded] = useState(false);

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
        className={`flex items-center gap-1.5 py-[5px] px-2 cursor-pointer transition-colors text-[13px] ${
          isSelected
            ? 'bg-white/8 text-white'
            : 'text-slate-400 hover:bg-white/[0.03] hover:text-slate-300'
        }`}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={handleClick}
      >
        {item.type === 'folder' ? (
          <span className="text-slate-600 w-4 flex-shrink-0 flex items-center justify-center">
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
        ) : (
          <span className="w-4 flex-shrink-0" />
        )}

        {item.type === 'folder' ? (
          isExpanded ? (
            <FolderOpen size={15} className="text-slate-500 flex-shrink-0" />
          ) : (
            <FolderClosed size={15} className="text-slate-500 flex-shrink-0" />
          )
        ) : (
          <FileText size={15} className="text-slate-600 flex-shrink-0" />
        )}

        <span className="truncate font-medium">{item.name}</span>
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
 * Bolt.new-style file explorer sidebar.
 * Shows a "Files" header with a search icon, then the file tree.
 */
export default function FileExplorer({ files, selectedFile, onFileClick }) {
  return (
    <div className="w-56 lg:w-64 border-r border-white/5 bg-[#0c0c0c] flex flex-col flex-shrink-0">
      {/* Header */}
      <div className="h-10 px-3 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 tracking-wide">Files</span>
        </div>
        <button className="p-1 hover:bg-white/5 rounded text-slate-600 hover:text-slate-400 transition-colors">
          <Search size={14} />
        </button>
      </div>

      {/* File Tree */}
      <div className="flex-1 overflow-y-auto py-1 scrollbar-hide">
        {files.length === 0 ? (
          <div className="text-xs text-slate-700 text-center py-8">
            No files generated yet
          </div>
        ) : (
          sortItems(files).map((file, index) => (
            <FileNode
              key={`${file.path}-${index}`}
              item={file}
              depth={0}
              onFileClick={onFileClick}
              selectedPath={selectedFile?.path}
            />
          ))
        )}
      </div>
    </div>
  );
}
