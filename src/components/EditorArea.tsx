import React, { useState, useRef, useEffect } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import {
  X,
  Sparkles,
  Save,
  Check,
  RotateCcw,
  Play,
  ArrowRight,
  Code2,
} from "lucide-react";
import { EditorTab, InlineAiState } from "../types";

interface EditorAreaProps {
  tabs: EditorTab[];
  activeTabId?: string;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onChangeContent: (id: string, content: string) => void;
  onSaveContent: (id: string) => void;
  onAskComposer: (codeContext: string) => void;
}

export const EditorArea: React.FC<EditorAreaProps> = ({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onChangeContent,
  onSaveContent,
  onAskComposer,
}) => {
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const editorRef = useRef<any>(null);

  // Cursor-Style Inline AI (Ctrl+K)
  const [inlineAi, setInlineAi] = useState<InlineAiState>({
    isOpen: false,
    prompt: "",
    selectedText: "",
    isGenerating: false,
  });

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Define custom shortcut Ctrl+K for Inline AI
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK, () => {
      const selection = editor.getSelection();
      const selectedText = selection
        ? editor.getModel()?.getValueInRange(selection) || ""
        : "";

      setInlineAi({
        isOpen: true,
        prompt: "",
        selectedText,
        isGenerating: false,
        startLineNumber: selection?.startLineNumber,
        endLineNumber: selection?.endLineNumber,
      });
    });

    // Define Ctrl+S for saving
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (activeTab) {
        onSaveContent(activeTab.id);
      }
    });
  };

  // Trigger simulated/vibe AI inline generation
  const handleRunInlineAi = async () => {
    if (!inlineAi.prompt.trim()) return;

    setInlineAi((prev) => ({ ...prev, isGenerating: true }));

    // Simulate smart AI code refactoring based on prompt
    setTimeout(() => {
      let generated = "";
      const p = inlineAi.prompt.toLowerCase();
      const code = inlineAi.selectedText || (activeTab ? activeTab.content : "");

      if (p.includes("type") || p.includes("hint")) {
        generated = code
          .replace(/def ([a-zA-Z0-9_]+)\(([^)]*)\):/g, "def $1($2) -> dict[str, Any]:")
          .replace(/const ([a-zA-Z0-9_]+) =/g, "const $1: any =");
      } else if (p.includes("error") || p.includes("try") || p.includes("catch")) {
        generated = `try:\n    # Refactored for robust exception handling\n    ${code.split("\n").join("\n    ")}\nexcept Exception as e:\n    logger.error("Failed: %s", e)\n    raise`;
      } else if (p.includes("doc") || p.includes("comment")) {
        generated = `"""\n${inlineAi.prompt}\n"""\n${code}`;
      } else {
        generated = `# [Tiaga AI Refactor]: ${inlineAi.prompt}\n` + code;
      }

      setInlineAi((prev) => ({
        ...prev,
        isGenerating: false,
        generatedText: generated,
      }));
    }, 800);
  };

  const handleAcceptAi = () => {
    if (!editorRef.current || !inlineAi.generatedText || !activeTab) return;

    const editor = editorRef.current;
    const selection = editor.getSelection();

    if (selection && !selection.isEmpty()) {
      editor.executeEdits("tiaga-ai", [
        {
          range: selection,
          text: inlineAi.generatedText,
          forceMoveMarkers: true,
        },
      ]);
    } else {
      // Replace entire active document if no selection was made
      onChangeContent(activeTab.id, inlineAi.generatedText);
    }

    setInlineAi({ isOpen: false, prompt: "", selectedText: "", isGenerating: false });
  };

  const handleRejectAi = () => {
    setInlineAi({ isOpen: false, prompt: "", selectedText: "", isGenerating: false });
  };

  if (tabs.length === 0 || !activeTab) {
    return (
      <div className="flex-1 h-full bg-[#09090b] flex flex-col items-center justify-center text-zinc-500 select-none">
        <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 mb-4 shadow-xl">
          <Code2 size={24} />
        </div>
        <h2 className="text-zinc-300 font-semibold text-sm mb-1">Tiaga Studio</h2>
        <p className="text-xs text-zinc-500 mb-4">Vibe Coding Editor for Blockhost Cloud</p>
        <div className="flex flex-col gap-1.5 text-xs text-zinc-400 bg-zinc-900/60 p-3 rounded-lg border border-zinc-800/80 font-mono">
          <div className="flex items-center justify-between gap-6">
            <span>Inline AI Prompt</span>
            <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300 text-[11px]">Ctrl K</kbd>
          </div>
          <div className="flex items-center justify-between gap-6">
            <span>AI Composer Chat</span>
            <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300 text-[11px]">Ctrl L</kbd>
          </div>
          <div className="flex items-center justify-between gap-6">
            <span>Save File</span>
            <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300 text-[11px]">Ctrl S</kbd>
          </div>
          <div className="flex items-center justify-between gap-6">
            <span>Terminal Drawer</span>
            <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300 text-[11px]">Ctrl `</kbd>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full flex flex-col bg-[#09090b] relative overflow-hidden">
      {/* Tab Bar */}
      <div className="h-9 bg-zinc-950 border-b border-zinc-800 flex items-center overflow-x-auto select-none z-10 px-1">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`h-8 flex items-center gap-2 px-3 text-xs border-r border-zinc-800/60 cursor-pointer transition-colors max-w-[200px] group ${
                isActive
                  ? "bg-[#09090b] text-white border-t-2 border-t-blue-500 font-medium"
                  : "bg-zinc-950 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
              }`}
            >
              <span className="truncate font-mono text-[12px]">{tab.name}</span>
              {tab.isDirty && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 group-hover:hidden"></span>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.id);
                }}
                className={`p-0.5 rounded hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 ${
                  tab.isDirty ? "hidden group-hover:block" : ""
                }`}
              >
                <X size={12} />
              </button>
            </div>
          );
        })}

        <div className="ml-auto flex items-center gap-1.5 pr-2">
          {activeTab.isDirty && (
            <button
              onClick={() => onSaveContent(activeTab.id)}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-[11px] border border-blue-500/30 transition-colors"
              title="Save changes (Ctrl+S)"
            >
              <Save size={12} />
              <span>Save</span>
            </button>
          )}
          <button
            onClick={() => {
              const code = editorRef.current?.getValue() || activeTab.content;
              onAskComposer(code);
            }}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 hover:bg-zinc-800 text-[11px] border border-zinc-700/60 transition-colors"
            title="Send to Composer (Ctrl+L)"
          >
            <Sparkles size={12} className="text-blue-400" />
            <span>Ask AI</span>
          </button>
        </div>
      </div>

      {/* Floating Cursor-Style Inline AI (Ctrl+K) */}
      {inlineAi.isOpen && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[540px] bg-zinc-900 border border-blue-500/50 rounded-xl shadow-2xl z-30 p-3 backdrop-blur-md">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-blue-400 animate-pulse" />
            <span className="text-xs font-semibold text-zinc-200">
              Inline AI Generator & Refactor
            </span>
            <kbd className="ml-auto text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
              Esc to close
            </kbd>
          </div>

          <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 focus-within:border-blue-500">
            <input
              type="text"
              autoFocus
              value={inlineAi.prompt}
              onChange={(e) => setInlineAi({ ...inlineAi, prompt: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleRunInlineAi();
                } else if (e.key === "Escape") {
                  handleRejectAi();
                }
              }}
              placeholder="e.g. Add typing and error handling, or optimize this function..."
              className="w-full bg-transparent text-xs text-white placeholder-zinc-500 outline-none font-mono"
            />
            <button
              onClick={handleRunInlineAi}
              disabled={inlineAi.isGenerating || !inlineAi.prompt.trim()}
              className="p-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 transition-colors"
            >
              <ArrowRight size={13} />
            </button>
          </div>

          {/* Quick Preset Pills */}
          <div className="flex items-center gap-1.5 mt-2 overflow-x-auto">
            {["Add Type Hints", "Refactor", "Handle Exceptions", "Add Docstring"].map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  setInlineAi({ ...inlineAi, prompt: preset });
                }}
                className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-0.5 rounded-full border border-zinc-700/60 transition-colors whitespace-nowrap"
              >
                {preset}
              </button>
            ))}
          </div>

          {/* AI Result Preview & Accept/Reject Controls */}
          {inlineAi.generatedText && (
            <div className="mt-3 pt-3 border-t border-zinc-800">
              <div className="text-[11px] text-zinc-400 mb-1.5 flex items-center justify-between">
                <span>Proposed Code Change:</span>
                <span className="text-emerald-400 font-medium">Ready to apply</span>
              </div>
              <pre className="p-2 bg-zinc-950 rounded text-[11px] font-mono text-zinc-300 max-h-36 overflow-y-auto border border-zinc-800/80 mb-2.5">
                {inlineAi.generatedText}
              </pre>
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={handleRejectAi}
                  className="flex items-center gap-1 px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs transition-colors"
                >
                  <RotateCcw size={12} />
                  <span>Reject</span>
                </button>
                <button
                  onClick={handleAcceptAi}
                  className="flex items-center gap-1 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-colors"
                >
                  <Check size={12} />
                  <span>Accept (Ctrl+Enter)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Monaco Editor Container */}
      <div className="flex-1 w-full h-full">
        <Editor
          height="100%"
          language={activeTab.language || "python"}
          theme="vs-dark"
          value={activeTab.content}
          onChange={(val) => onChangeContent(activeTab.id, val || "")}
          onMount={handleEditorMount}
          options={{
            fontSize: 13,
            fontFamily: '"JetBrains Mono", Menlo, Monaco, "Courier New", monospace',
            fontLigatures: true,
            tabSize: 4,
            minimap: { enabled: true, maxColumn: 80 },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            renderLineHighlight: "all",
            bracketPairColorization: { enabled: true },
            lineNumbersMinChars: 3,
            padding: { top: 10, bottom: 10 },
          }}
        />
      </div>
    </div>
  );
};
