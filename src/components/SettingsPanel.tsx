import React from "react";
import { Settings, Cpu, Key, Monitor, Check } from "lucide-react";

export const SettingsPanel: React.FC = () => {
  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-300 select-none p-3 overflow-y-auto space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 border-b border-zinc-800 pb-2">
        Editor & Agent Settings
      </div>

      {/* AI Model Selection */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
          <Cpu size={12} className="text-blue-400" />
          <span>Vibe Agent Model</span>
        </label>
        <select className="w-full bg-zinc-900 border border-zinc-800 text-xs rounded-lg p-2 text-white outline-none focus:border-blue-500">
          <option value="tiaga-auto">Tiaga Vibe Agent (Auto-optimizing)</option>
          <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
          <option value="gpt-4o">GPT-4o</option>
          <option value="ollama-deepseek">Local Ollama (DeepSeek Coder / Qwen)</option>
        </select>
        <p className="text-[10px] text-zinc-500">
          Selected model will power `Ctrl+K` inline refactors and the Composer sidebar.
        </p>
      </div>

      {/* Blockhost Ecosystem Key */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
          <Key size={12} className="text-blue-400" />
          <span>Blockhost Cloud Auth</span>
        </label>
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span className="text-zinc-300 font-mono">Authenticated as Seemsyt</span>
        </div>
      </div>

      {/* Editor Preferences */}
      <div className="space-y-2 pt-2 border-t border-zinc-800/80">
        <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
          <Monitor size={12} />
          <span>Display & Font</span>
        </span>
        <div className="flex items-center justify-between text-xs bg-zinc-900/40 p-2 rounded border border-zinc-800">
          <span>Font Family</span>
          <span className="font-mono text-[11px] text-zinc-400">JetBrains Mono</span>
        </div>
        <div className="flex items-center justify-between text-xs bg-zinc-900/40 p-2 rounded border border-zinc-800">
          <span>Theme</span>
          <span className="text-zinc-400">Zinc Obsidian Dark</span>
        </div>
      </div>
    </div>
  );
};
