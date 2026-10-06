import React from "react";
import { GitBranch, Sparkles, Cloud, CheckCircle2 } from "lucide-react";
import { WorkspaceInfo } from "../types";

interface StatusBarProps {
  workspace: WorkspaceInfo | null;
  activeLanguage?: string;
  isAgentActive?: boolean;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  workspace,
  activeLanguage = "Python",
  isAgentActive = true,
}) => {
  return (
    <footer className="h-6 w-full bg-zinc-950 border-t border-zinc-800 flex items-center justify-between px-3 text-[11px] text-zinc-400 select-none z-30 font-mono">
      {/* Left Git & Project Info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 hover:text-white cursor-pointer transition-colors">
          <GitBranch size={11} className="text-zinc-500" />
          <span>{workspace?.git_branch || "main"}</span>
        </div>
        <div className="flex items-center gap-1 text-emerald-400">
          <CheckCircle2 size={11} />
          <span>0 errors</span>
        </div>
      </div>

      {/* Right AI & Cloud Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 text-blue-400">
          <Sparkles size={11} />
          <span>Vibe Agent: Online</span>
        </div>
        <div className="flex items-center gap-1 text-zinc-400">
          <Cloud size={11} className="text-zinc-500" />
          <span>Blockhost PaaS</span>
        </div>
        <span className="text-zinc-600">|</span>
        <span>UTF-8</span>
        <span className="text-zinc-300 font-semibold">{activeLanguage}</span>
      </div>
    </footer>
  );
};
