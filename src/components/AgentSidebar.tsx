import React, { useState } from "react";
import {
  Sparkles,
  Send,
  Code,
  Check,
  Terminal,
  Play,
  RotateCcw,
  Zap,
  Bot,
  Cloud,
} from "lucide-react";
import { ChatMessage } from "../types";

interface AgentSidebarProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onApplySnippet: (code: string) => void;
  onRunBhAction: (action: string) => void;
  isStreaming: boolean;
}

export const AgentSidebar: React.FC<AgentSidebarProps> = ({
  messages,
  onSendMessage,
  onApplySnippet,
  onRunBhAction,
  isStreaming,
}) => {
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;
    onSendMessage(input);
    setInput("");
  };

  return (
    <div className="h-full w-80 bg-zinc-950 border-l border-zinc-800 flex flex-col select-none z-20">
      {/* Composer Header */}
      <div className="h-9 px-3 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
          <Sparkles size={14} className="text-blue-400" />
          <span>Tiaga AI Composer</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
          <span>Agent Online</span>
        </div>
      </div>

      {/* Quick Action Presets */}
      <div className="p-2 border-b border-zinc-800/80 bg-zinc-950/60 flex flex-wrap gap-1">
        <button
          onClick={() => onRunBhAction("deploy")}
          className="flex items-center gap-1 text-[10px] bg-blue-950/50 hover:bg-blue-900/50 text-blue-300 border border-blue-800/50 px-2 py-0.5 rounded transition-colors"
        >
          <Cloud size={11} />
          <span>bh deploy</span>
        </button>
        <button
          onClick={() => onSendMessage("Explain current file architecture and suggest optimizations")}
          className="flex items-center gap-1 text-[10px] bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 px-2 py-0.5 rounded transition-colors"
        >
          <Zap size={11} className="text-amber-400" />
          <span>Optimize</span>
        </button>
        <button
          onClick={() => onSendMessage("Generate a Dockerfile and docker-compose ready for Blockhost PaaS")}
          className="flex items-center gap-1 text-[10px] bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 px-2 py-0.5 rounded transition-colors"
        >
          <Code size={11} className="text-cyan-400" />
          <span>Dockerfile</span>
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col text-xs rounded-xl p-2.5 ${
              msg.sender === "user"
                ? "bg-blue-600/10 border border-blue-500/20 text-zinc-200 ml-4"
                : "bg-zinc-900/90 border border-zinc-800 text-zinc-300 mr-2"
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1 text-[10px] text-zinc-500 font-mono">
              {msg.sender === "user" ? (
                <span>You</span>
              ) : (
                <div className="flex items-center gap-1 text-blue-400">
                  <Bot size={12} />
                  <span>Tiaga Agent</span>
                </div>
              )}
              <span className="ml-auto">{msg.timestamp}</span>
            </div>

            <div className="whitespace-pre-wrap leading-relaxed text-zinc-200">
              {msg.content}
            </div>

            {msg.codeSnippet && (
              <div className="mt-2 pt-2 border-t border-zinc-800">
                <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-1">
                  <span className="font-mono text-zinc-500">{msg.codeSnippet.language}</span>
                  <button
                    onClick={() => onApplySnippet(msg.codeSnippet!.code)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium text-[10px] transition-colors"
                  >
                    <Check size={11} />
                    <span>Apply to Editor</span>
                  </button>
                </div>
                <pre className="p-2 bg-zinc-950 rounded text-[11px] font-mono text-zinc-300 overflow-x-auto border border-zinc-800/80">
                  {msg.codeSnippet.code}
                </pre>
              </div>
            )}
          </div>
        ))}

        {isStreaming && (
          <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-zinc-400 flex items-center gap-2 animate-pulse">
            <Sparkles size={13} className="text-blue-400" />
            <span>Agent is reasoning and compiling changes...</span>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="p-2 border-t border-zinc-800 bg-zinc-950">
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 focus-within:border-blue-500 rounded-lg px-2.5 py-1.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask agent, @file, or prompt a refactor..."
            className="w-full bg-transparent text-xs text-white placeholder-zinc-500 outline-none font-mono"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isStreaming}
            className="p-1 rounded bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 transition-colors"
          >
            <Send size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};
