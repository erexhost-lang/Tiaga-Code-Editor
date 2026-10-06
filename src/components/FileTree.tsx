import React, { useState } from "react";
import {
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  FileJson,
  File,
  ChevronRight,
  ChevronDown,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { FileNode } from "../types";

interface FileTreeProps {
  files: FileNode[];
  onSelectFile: (file: FileNode) => void;
  activeFilePath?: string;
  onRefresh: () => void;
  onCreateFile: (parentPath: string) => void;
  onDeletePath: (path: string) => void;
  rootPath: string;
}

const getFileIcon = (name: string, ext?: string) => {
  if (name.toLowerCase() === "dockerfile") {
    return <FileCode size={14} className="text-cyan-400" />;
  }
  switch (ext?.toLowerCase()) {
    case "py":
      return <FileCode size={14} className="text-yellow-400" />;
    case "ts":
    case "tsx":
      return <FileCode size={14} className="text-blue-400" />;
    case "js":
    case "jsx":
      return <FileCode size={14} className="text-amber-400" />;
    case "rs":
      return <FileCode size={14} className="text-orange-400" />;
    case "json":
      return <FileJson size={14} className="text-amber-300" />;
    case "md":
      return <FileText size={14} className="text-sky-400" />;
    case "toml":
    case "yaml":
    case "yml":
      return <FileCode size={14} className="text-emerald-400" />;
    default:
      return <File size={14} className="text-zinc-400" />;
  }
};

const TreeNode: React.FC<{
  node: FileNode;
  level: number;
  onSelectFile: (file: FileNode) => void;
  activeFilePath?: string;
  onDeletePath: (path: string) => void;
}> = ({ node, level, onSelectFile, activeFilePath, onDeletePath }) => {
  const [isOpen, setIsOpen] = useState(level < 1); // Expand first level by default

  const isSelected = activeFilePath === node.path;

  if (node.is_dir) {
    return (
      <div className="select-none">
        <div
          onClick={() => setIsOpen(!isOpen)}
          style={{ paddingLeft: `${level * 12 + 8}px` }}
          className="flex items-center gap-1.5 py-1 px-2 hover:bg-zinc-900 rounded cursor-pointer text-zinc-300 text-xs group"
        >
          {isOpen ? <ChevronDown size={13} className="text-zinc-500" /> : <ChevronRight size={13} className="text-zinc-500" />}
          {isOpen ? <FolderOpen size={14} className="text-blue-400" /> : <Folder size={14} className="text-blue-400" />}
          <span className="font-mono text-[12px] truncate">{node.name}</span>
        </div>
        {isOpen && node.children && (
          <div>
            {node.children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                level={level + 1}
                onSelectFile={onSelectFile}
                activeFilePath={activeFilePath}
                onDeletePath={onDeletePath}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={() => onSelectFile(node)}
      style={{ paddingLeft: `${level * 12 + 20}px` }}
      className={`flex items-center justify-between py-1 px-2 rounded cursor-pointer text-xs group transition-colors ${
        isSelected
          ? "bg-zinc-800 text-white font-medium"
          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
      }`}
    >
      <div className="flex items-center gap-1.5 truncate">
        {getFileIcon(node.name, node.extension)}
        <span className="font-mono text-[12px] truncate">{node.name}</span>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (confirm(`Delete ${node.name}?`)) {
            onDeletePath(node.path);
          }
        }}
        className="opacity-0 group-hover:opacity-100 hover:text-red-400 p-0.5 text-zinc-500 rounded"
        title="Delete file"
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
};

export const FileTree: React.FC<FileTreeProps> = ({
  files,
  onSelectFile,
  activeFilePath,
  onRefresh,
  onCreateFile,
  onDeletePath,
  rootPath,
}) => {
  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-300 select-none">
      {/* Explorer Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800 text-xs font-semibold uppercase tracking-wider text-zinc-400">
        <span>Files</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onCreateFile(rootPath)}
            title="New File"
            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <Plus size={14} />
          </button>
          <button
            onClick={onRefresh}
            title="Refresh Files"
            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Tree Content */}
      <div className="flex-1 overflow-y-auto py-1 px-1">
        {files.length === 0 ? (
          <div className="p-4 text-center text-zinc-500 text-xs">
            No files found in workspace.
          </div>
        ) : (
          files.map((node) => (
            <TreeNode
              key={node.path}
              node={node}
              level={0}
              onSelectFile={onSelectFile}
              activeFilePath={activeFilePath}
              onDeletePath={onDeletePath}
            />
          ))
        )}
      </div>
    </div>
  );
};
