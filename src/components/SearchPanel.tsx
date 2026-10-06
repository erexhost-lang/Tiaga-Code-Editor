import React, { useState } from "react";
import { Search, FileCode, ArrowRight } from "lucide-react";
import { FileNode } from "../types";

interface SearchPanelProps {
  files: FileNode[];
  onSelectFile: (file: FileNode) => void;
}

export const SearchPanel: React.FC<SearchPanelProps> = ({ files, onSelectFile }) => {
  const [query, setQuery] = useState("");

  const flattenFiles = (nodes: FileNode[]): FileNode[] => {
    let result: FileNode[] = [];
    for (const node of nodes) {
      if (!node.is_dir) {
        result.push(node);
      } else if (node.children) {
        result = result.concat(flattenFiles(node.children));
      }
    }
    return result;
  };

  const allFiles = flattenFiles(files);
  const filtered = query.trim()
    ? allFiles.filter((f) => f.name.toLowerCase().includes(query.toLowerCase()) || f.path.toLowerCase().includes(query.toLowerCase()))
    : allFiles;

  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-300 select-none">
      <div className="px-3 py-2 border-b border-zinc-800 text-xs font-semibold uppercase tracking-wider text-zinc-400">
        Search Workspace
      </div>
      <div className="p-2 border-b border-zinc-800/80">
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 focus-within:border-blue-500">
          <Search size={13} className="text-zinc-500" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search filenames..."
            className="w-full bg-transparent text-xs text-white placeholder-zinc-500 outline-none font-mono"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-1">
        {filtered.length === 0 ? (
          <div className="p-4 text-center text-zinc-500 text-xs">No matching files found.</div>
        ) : (
          filtered.map((f) => (
            <div
              key={f.path}
              onClick={() => onSelectFile(f)}
              className="flex items-center justify-between p-2 rounded hover:bg-zinc-900 cursor-pointer text-xs group transition-colors"
            >
              <div className="flex items-center gap-2 truncate">
                <FileCode size={13} className="text-blue-400" />
                <span className="font-mono text-zinc-200 truncate">{f.name}</span>
              </div>
              <span className="text-[10px] text-zinc-500 font-mono truncate max-w-[120px]">
                {f.path.split("/").slice(-2, -1)[0] || ""}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
