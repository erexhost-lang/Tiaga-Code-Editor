import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Terminal as TerminalIcon,
  X,
  Play,
  RotateCcw,
  Sparkles,
  Cloud,
  ChevronRight,
  Maximize2,
  Minimize2,
  Copy,
  Plus,
  Bot,
  TestTube2,
  Check,
} from "lucide-react";
import { tauriService } from "../services/tauri";
import { TerminalSession, TerminalEntry } from "../types";

interface TerminalPanelProps {
  isOpen: boolean;
  onClose: () => void;
  cwd: string;
  onAskAgentToFix: (errorContext: string) => void;
  height: number;
  setHeight: (height: number) => void;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  isOpen,
  onClose,
  cwd,
  onAskAgentToFix,
  height,
  setHeight,
}) => {
  // Multi-terminal sessions
  const [sessions, setSessions] = useState<TerminalSession[]>([
    {
      id: "term-bash",
      name: "bash",
      type: "bash",
      history: [
        {
          command: "bh --version",
          output: "Blockhost CLI v1.0.0 (x86_64-linux)\nConnected to Blockhost Cloud (Seemsyt)",
          timestamp: "Ready",
        },
      ],
    },
    {
      id: "term-agent",
      name: "tiaga-agent",
      type: "agent",
      history: [
        {
          command: "bh agent --status",
          output: "Tiaga Autonomous Agent Harness: Online\nTool Registry: CodeEditor, Bash, Git, CloudDeploy\nRuntime: Connected to workspace",
          timestamp: "Ready",
        },
      ],
    },
    {
      id: "term-cloud",
      name: "cloud-logs",
      type: "cloud",
      history: [
        {
          command: "bh logs --follow",
          output: "[PaaS Gateway] Connected to proxy stream\n[blockhost-api] Service healthy on port 8080",
          timestamp: "Streaming",
        },
      ],
    },
  ]);

  const [activeSessionId, setActiveSessionId] = useState<string>("term-bash");
  const [commandInput, setCommandInput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const preMaximizeHeight = useRef(height);

  const terminalBodyRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new output
  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [sessions, activeSessionId]);

  // Resizing logic
  const isDragging = useRef(false);
  const startY = useRef(0);
  const startHeight = useRef(height);

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startY.current = e.clientY;
    startHeight.current = height;
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current) return;
    const delta = startY.current - e.clientY;
    const newHeight = Math.min(
      Math.max(startHeight.current + delta, 120),
      window.innerHeight * 0.8
    );
    setHeight(newHeight);
  }, [setHeight]);

  const handleMouseUp = useCallback(() => {
    if (isDragging.current) {
      isDragging.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const toggleMaximize = () => {
    if (isMaximized) {
      setHeight(preMaximizeHeight.current);
      setIsMaximized(false);
    } else {
      preMaximizeHeight.current = height;
      setHeight(window.innerHeight * 0.75);
      setIsMaximized(true);
    }
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  const runCommand = async (cmdString: string) => {
    if (!cmdString.trim()) return;

    setIsRunning(true);
    const parts = cmdString.trim().split(" ");
    const cmd = parts[0];
    const args = parts.slice(1);

    try {
      let res;
      if (cmd === "bh") {
        if (args[0] === "chat" || args[0] === "agent") {
          res = await tauriService.runTiagaAgent(args.slice(1).join(" ") || "Analyze workspace status", cwd);
        } else {
          res = await tauriService.runBhCommand(args[0] || "help", args.slice(1), cwd);
        }
      } else {
        res = await tauriService.execCommand(cwd, cmd, args);
      }

      const output = res.stdout || res.stderr || (res.success ? "[✓] Command finished successfully" : "[✕] Command failed");
      const isError = !res.success || (res.exit_code !== undefined && res.exit_code !== 0);

      const entry: TerminalEntry = {
        command: cmdString,
        output,
        isError,
        timestamp: new Date().toLocaleTimeString(),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSession.id ? { ...s, history: [...s.history, entry] } : s
        )
      );
    } catch (err: any) {
      const entry: TerminalEntry = {
        command: cmdString,
        output: `Execution error: ${err}`,
        isError: true,
        timestamp: new Date().toLocaleTimeString(),
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSession.id ? { ...s, history: [...s.history, entry] } : s
        )
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleAddNewSession = () => {
    const newId = `term-${Date.now()}`;
    const newSession: TerminalSession = {
      id: newId,
      name: `bash-${sessions.length + 1}`,
      type: "bash",
      history: [
        {
          command: "echo 'New terminal session created'",
          output: `Session initialized in ${cwd}`,
          timestamp: "Ready",
        },
      ],
    };
    setSessions((prev) => [...prev, newSession]);
    setActiveSessionId(newId);
  };

  const handleCloseSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (sessions.length === 1) return;
    const remaining = sessions.filter((s) => s.id !== id);
    setSessions(remaining);
    if (activeSessionId === id) {
      setActiveSessionId(remaining[remaining.length - 1].id);
    }
  };

  const copySessionOutput = () => {
    const text = activeSession.history.map((h) => `$ ${h.command}\n${h.output}`).join("\n\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const clearSession = () => {
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? { ...s, history: [] } : s))
    );
  };

  if (!isOpen) return null;

  return (
    <div
      style={{ height: `${height}px` }}
      className="w-full bg-[#0c0c0e] border-t border-zinc-800 flex flex-col select-none z-20 relative transition-[height] duration-75"
    >
      {/* ── DRAGGABLE RESIZER HANDLE ──────────────────────────────── */}
      <div
        onMouseDown={handleMouseDown}
        onDoubleClick={toggleMaximize}
        className="w-full h-1.5 bg-transparent hover:bg-blue-500/40 active:bg-blue-500/80 cursor-row-resize absolute -top-1 left-0 z-30 flex items-center justify-center transition-colors group"
        title="Drag to resize, double-click to maximize/restore"
      >
        <div className="w-10 h-1 rounded-full bg-zinc-700/60 group-hover:bg-blue-400 group-hover:w-14 transition-all"></div>
      </div>

      {/* ── TERMINAL HEADER & SESSION TABS ───────────────────────── */}
      <div className="h-8 px-2 bg-zinc-950 border-b border-zinc-800/80 flex items-center justify-between text-xs">
        {/* Session Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-[65%]">
          {sessions.map((sess) => {
            const isActive = sess.id === activeSession.id;
            return (
              <div
                key={sess.id}
                onClick={() => setActiveSessionId(sess.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono cursor-pointer transition-colors group ${
                  isActive
                    ? "bg-zinc-800/90 text-white font-semibold border border-zinc-700/50 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"
                }`}
              >
                {sess.type === "agent" ? (
                  <Bot size={12} className="text-blue-400" />
                ) : sess.type === "cloud" ? (
                  <Cloud size={12} className="text-cyan-400" />
                ) : sess.type === "test" ? (
                  <TestTube2 size={12} className="text-amber-400" />
                ) : (
                  <TerminalIcon size={12} className="text-zinc-400" />
                )}
                <span>{sess.name}</span>
                {sessions.length > 1 && (
                  <button
                    onClick={(e) => handleCloseSession(sess.id, e)}
                    className="p-0.5 rounded hover:bg-zinc-700 text-zinc-500 hover:text-zinc-200 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={10} />
                  </button>
                )}
              </div>
            );
          })}
          <button
            onClick={handleAddNewSession}
            className="p-1 hover:bg-zinc-800 rounded text-zinc-500 hover:text-zinc-200 transition-colors"
            title="New Terminal"
          >
            <Plus size={13} />
          </button>
        </div>

        {/* Toolbar Shortcuts */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => runCommand("bh deploy")}
            className="text-[10px] bg-blue-900/30 hover:bg-blue-900/60 text-blue-300 border border-blue-800/50 px-2 py-0.5 rounded transition-colors"
          >
            bh deploy
          </button>
          <button
            onClick={() => runCommand("bh chat 'Check project health'")}
            className="text-[10px] bg-indigo-900/30 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-800/50 px-2 py-0.5 rounded transition-colors flex items-center gap-1"
          >
            <Sparkles size={10} />
            <span>bh agent</span>
          </button>
          <button
            onClick={() => runCommand("git status")}
            className="text-[10px] bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 px-2 py-0.5 rounded transition-colors"
          >
            git status
          </button>

          <div className="h-3 w-px bg-zinc-800 mx-1"></div>

          <button
            onClick={copySessionOutput}
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors"
            title="Copy Output"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          </button>
          <button
            onClick={clearSession}
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors"
            title="Clear Terminal"
          >
            <RotateCcw size={12} />
          </button>
          <button
            onClick={toggleMaximize}
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors"
            title={isMaximized ? "Restore Height" : "Maximize Terminal"}
          >
            {isMaximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors"
            title="Close Terminal Drawer"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* ── TERMINAL LOG BODY ─────────────────────────────────────── */}
      <div
        ref={terminalBodyRef}
        className="flex-1 overflow-y-auto p-3 font-mono text-[12px] space-y-2 bg-[#09090b]/80"
      >
        {activeSession.history.length === 0 ? (
          <div className="text-zinc-600 text-xs italic">Terminal output cleared. Ready for command.</div>
        ) : (
          activeSession.history.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-blue-500 font-bold">➜</span>
                <span className="text-zinc-500 text-[11px] truncate max-w-[200px]">{cwd}</span>
                <span className="text-zinc-200 font-semibold">{item.command}</span>
                <span className="ml-auto text-[10px] text-zinc-600">{item.timestamp}</span>
              </div>
              <pre
                className={`p-2 rounded text-[11px] whitespace-pre-wrap font-mono leading-relaxed ${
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
                    onClick={() =>
                      onAskAgentToFix(`Diagnose and fix this terminal error:\nCommand: ${item.command}\nOutput: ${item.output}`)
                    }
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white shadow-md text-xs font-sans transition-colors"
                  >
                    <Sparkles size={12} />
                    <span>✦ Auto-Fix with Tiaga Agent</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}

        {isRunning && (
          <div className="flex items-center gap-2 text-zinc-400 text-xs">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
            <span>Tiaga harness running command...</span>
          </div>
        )}
      </div>

      {/* ── INTERACTIVE PROMPT INPUT ──────────────────────────────── */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!commandInput.trim() || isRunning) return;
          const cmd = commandInput;
          setCommandInput("");
          runCommand(cmd);
        }}
        className="h-8 border-t border-zinc-800 bg-zinc-950 px-3 flex items-center gap-2"
      >
        <span className="text-blue-500 font-mono text-xs font-bold">➜</span>
        <input
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder={`Run command in ${activeSession.name} (e.g. bh chat, bh dev, pytest, npm run dev)...`}
          className="flex-1 bg-transparent text-xs font-mono text-white placeholder-zinc-600 outline-none"
        />
      </form>
    </div>
  );
};
