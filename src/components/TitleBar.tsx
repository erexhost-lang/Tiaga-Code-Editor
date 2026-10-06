import React from "react";
import { Sparkles, Terminal, Cloud, Command, Search, Cpu } from "lucide-react";
import { WorkspaceInfo } from "../types";

interface TitleBarProps {
  workspace: WorkspaceInfo | null;
  onOpenSearch: () => void;
  onToggleTerminal: () => void;
  onToggleComposer: () => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  workspace,
  onOpenSearch,
  onToggleTerminal,
  onToggleComposer,
}) => {
  return (
    <header className="h-9 w-full bg-zinc-950 border-b border-zinc-800 flex items-center justify-between px-3 text-xs select-none z-30">
      {/* Brand & Workspace */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
          <div className="w-4 h-4 rounded bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-[10px] text-white">
            ▲
          </div>
          <span>Tiaga Studio</span>
        </div>
        <span className="text-zinc-600">/</span>
        <div className="flex items-center gap-1.5 text-zinc-400 bg-zinc-900/80 px-2 py-0.5 rounded border border-zinc-800">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span className="font-mono text-[11px] text-zinc-200">
            {workspace?.project_name || "workspace"}
          </span>
          {workspace?.git_branch && (
            <span className="text-zinc-500 text-[10px] font-mono">
              ({workspace.git_branch})
            </span>
          )}
        </div>
      </div>

      {/* Center Search / Command Bar */}
      <div
        onClick={onOpenSearch}
        className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 px-3 py-1 rounded-md text-zinc-400 cursor-pointer transition-colors w-72 justify-between"
      >
        <div className="flex items-center gap-1.5">
          <Search size={13} className="text-zinc-500" />
          <span className="text-[11px]">Search files, symbols...</span>
        </div>
        <kbd className="text-[10px] font-mono bg-zinc-800 px-1.5 py-0.2 rounded text-zinc-400 border border-zinc-700">
          Ctrl P
        </kbd>
      </div>

      {/* Right Shortcuts & Cloud Status */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleComposer}
          className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-zinc-800 text-zinc-300 transition-colors"
          title="Toggle AI Composer (Ctrl+L)"
        >
          <Sparkles size={13} className="text-blue-400" />
          <span className="text-[11px]">Composer</span>
          <kbd className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded text-zinc-400">Ctrl L</kbd>
        </button>

        <button
          onClick={onToggleTerminal}
          className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-zinc-800 text-zinc-300 transition-colors"
          title="Toggle Terminal (Ctrl+`)"
        >
          <Terminal size={13} className="text-zinc-400" />
          <span className="text-[11px]">Terminal</span>
          <kbd className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded text-zinc-400">Ctrl `</kbd>
        </button>

        <div className="h-3 w-px bg-zinc-800 mx-1"></div>

        <div className="flex items-center gap-1.5 text-zinc-400 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[11px]">
          <Cloud size={13} className="text-blue-400" />
          <span className="text-zinc-300">Blockhost PaaS</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>
      </div>
    </header>
  );
};
