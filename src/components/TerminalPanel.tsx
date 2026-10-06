import React, { useState } from "react";
import {
  Terminal,
  X,
  Play,
  RotateCcw,
  Sparkles,
  Cloud,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { tauriService } from "../services/tauri";

interface TerminalPanelProps {
  isOpen: boolean;
  onClose: () => void;
  cwd: string;
  onAskAgentToFix: (errorContext: string) => void;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  isOpen,
  onClose,
  cwd,
  onAskAgentToFix,
}) => {
  const [activeTab, setActiveTab] = useState<"terminal" | "cloud" | "output">("terminal");
  const [commandInput, setCommandInput] = useState("");
  const [history, setHistory] = useState<
    Array<{ command: string; output: string; isError?: boolean }>
  >([
    {
      command: "bh --version",
      output: "Blockhost CLI v1.0.0 (x86_64-linux)\nConnected to Blockhost Cloud (Seemsyt)",
    },
  ]);
  const [isRunning, setIsRunning] = useState(false);

  const runCommand = async (cmdString: string) => {
    if (!cmdString.trim()) return;

    setIsRunning(true);
    const parts = cmdString.trim().split(" ");
    const cmd = parts[0];
    const args = parts.slice(1);

    try {
      let res;
      if (cmd === "bh") {
        res = await tauriService.runBhCommand(args[0] || "help", args.slice(1), cwd);
      } else {
        res = await tauriService.execCommand(cwd, cmd, args);
      }

      const output = res.stdout || res.stderr || (res.success ? "[✓] Success" : "[✕] Command failed");
      const isError = !res.success || res.exit_code !== 0;

      setHistory((prev) => [
        ...prev,
        { command: cmdString, output, isError },
      ]);
    } catch (err: any) {
      setHistory((prev) => [
        ...prev,
        { command: cmdString, output: `Execution error: ${err}`, isError: true },
      ]);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim() || isRunning) return;
    const cmd = commandInput;
    setCommandInput("");
    runCommand(cmd);
  };

  if (!isOpen) return null;

  return (
    <div className="h-56 w-full bg-zinc-950 border-t border-zinc-800 flex flex-col select-none z-20">
      {/* Panel Header */}
      <div className="h-8 px-3 border-b border-zinc-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab("terminal")}
            className={`flex items-center gap-1.5 transition-colors ${
              activeTab === "terminal" ? "text-white font-medium" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Terminal size={13} />
            <span>Terminal</span>
          </button>
          <button
            onClick={() => setActiveTab("cloud")}
            className={`flex items-center gap-1.5 transition-colors ${
              activeTab === "cloud" ? "text-white font-medium" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Cloud size={13} className="text-blue-400" />
            <span>Blockhost PaaS Logs</span>
          </button>
        </div>

        {/* Quick Command Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => runCommand("bh deploy")}
            className="text-[10px] bg-blue-900/40 hover:bg-blue-800/60 text-blue-300 border border-blue-700/50 px-2 py-0.5 rounded transition-colors"
          >
            bh deploy
          </button>
          <button
            onClick={() => runCommand("git status")}
            className="text-[10px] bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 px-2 py-0.5 rounded transition-colors"
          >
            git status
          </button>
          <button
            onClick={() => setHistory([])}
            className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 rounded"
            title="Clear output"
          >
            <RotateCcw size={12} />
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 rounded"
            title="Close Panel"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Terminal Output Stream */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-[12px] space-y-2 bg-black/40">
        {history.map((item, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex items-center gap-1.5 text-zinc-400">
              <span className="text-blue-500">➜</span>
              <span className="text-zinc-500 text-[11px]">{cwd}</span>
              <span className="text-zinc-200 font-semibold">{item.command}</span>
            </div>
            <pre
              className={`p-2 rounded text-[11px] whitespace-pre-wrap ${
                item.isError
                  ? "bg-red-950/20 text-red-300 border border-red-900/40"
                  : "text-zinc-300"
              }`}
            >
              {item.output}
            </pre>
            {item.isError && (
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  onClick={() => onAskAgentToFix(`Command failed: ${item.command}\nOutput: ${item.output}`)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 text-[11px] font-sans transition-colors"
                >
                  <Sparkles size={11} className="text-blue-400" />
                  <span>Ask Agent to Fix Error</span>
                </button>
              </div>
            )}
          </div>
        ))}

        {isRunning && (
          <div className="flex items-center gap-2 text-zinc-500 text-xs">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
            <span>Running command...</span>
          </div>
        )}
      </div>

      {/* Terminal Input */}
      <form
        onSubmit={handleSubmit}
        className="h-8 border-t border-zinc-800 bg-zinc-950 px-3 flex items-center gap-2"
      >
        <span className="text-blue-500 font-mono text-xs">➜</span>
        <input
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder="Run bash command or bh CLI..."
          className="flex-1 bg-transparent text-xs font-mono text-white placeholder-zinc-600 outline-none"
        />
      </form>
    </div>
  );
};
