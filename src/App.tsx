import React, { useState, useEffect } from "react";
import { TitleBar } from "./components/TitleBar";
import { ActivityBar, SidebarView } from "./components/ActivityBar";
import { FileTree } from "./components/FileTree";
import { EditorArea } from "./components/EditorArea";
import { AgentSidebar } from "./components/AgentSidebar";
import { TerminalPanel } from "./components/TerminalPanel";
import { StatusBar } from "./components/StatusBar";
import { CloudPanel } from "./components/CloudPanel";
import { SearchPanel } from "./components/SearchPanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { tauriService } from "./services/tauri";
import { FileNode, EditorTab, ChatMessage, WorkspaceInfo } from "./types";

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceInfo | null>(null);
  const [files, setFiles] = useState<FileNode[]>([]);
  const [tabs, setTabs] = useState<EditorTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | undefined>(undefined);
  const [activeView, setActiveView] = useState<SidebarView>("explorer");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isComposerOpen, setIsComposerOpen] = useState(true);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  // Initial welcome message from the Tiaga Vibe Agent
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "agent",
      content:
        "Welcome to Tiaga Studio! I am your vibe-coding assistant deeply integrated with the Blockhost ecosystem.\n\nHighlight code and hit `Ctrl+K` for inline generation, or chat with me here to scaffold full features, write tests, and deploy directly to Blockhost Cloud.",
      timestamp: "Just now",
      actions: [
        { label: "Deploy to Cloud", action: "deploy" },
        { label: "Refactor active file", action: "refactor" },
      ],
    },
  ]);

  const rootPath = workspace?.root_path || "/home/seems/workspace";

  // Load workspace info and file tree on mount
  useEffect(() => {
    async function loadWorkspace() {
      try {
        const info = await tauriService.getWorkspaceInfo("/home/seems/blockhost");
        setWorkspace(info);
        const fileList = await tauriService.listDirectory(info.root_path || "/home/seems/blockhost");
        setFiles(fileList);

        // Auto-open first file if present
        const firstFile = findFirstFile(fileList);
        if (firstFile) {
          openFile(firstFile);
        }
      } catch (e) {
        console.error("Failed to load workspace:", e);
      }
    }
    loadWorkspace();
  }, []);

  // Global hotkeys (Ctrl+P, Ctrl+L, Ctrl+`, Ctrl+B)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setIsComposerOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key === "`") {
        e.preventDefault();
        setIsTerminalOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setActiveView("search");
        setIsSidebarOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const findFirstFile = (nodes: FileNode[]): FileNode | null => {
    for (const node of nodes) {
      if (!node.is_dir) return node;
      if (node.children) {
        const found = findFirstFile(node.children);
        if (found) return found;
      }
    }
    return null;
  };

  const getLanguageFromExt = (ext?: string): string => {
    switch (ext?.toLowerCase()) {
      case "py": return "python";
      case "ts": return "typescript";
      case "tsx": return "typescript";
      case "js": return "javascript";
      case "jsx": return "javascript";
      case "rs": return "rust";
      case "json": return "json";
      case "html": return "html";
      case "css": return "css";
      case "md": return "markdown";
      case "toml": return "toml";
      case "yaml":
      case "yml": return "yaml";
      case "dockerfile": return "dockerfile";
      default: return "plaintext";
    }
  };

  const openFile = async (node: FileNode) => {
    const existing = tabs.find((t) => t.path === node.path);
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }

    try {
      const content = await tauriService.readFile(node.path);
      const newTab: EditorTab = {
        id: `tab-${Date.now()}-${node.name}`,
        name: node.name,
        path: node.path,
        content: content || "",
        originalContent: content || "",
        isDirty: false,
        language: getLanguageFromExt(node.extension),
      };

      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(newTab.id);
    } catch (err) {
      console.error("Failed to read file", err);
    }
  };

  const closeTab = (id: string) => {
    const newTabs = tabs.filter((t) => t.id !== id);
    setTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs.length > 0 ? newTabs[newTabs.length - 1].id : undefined);
    }
  };

  const changeContent = (id: string, content: string) => {
    setTabs((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, content, isDirty: content !== t.originalContent } : t
      )
    );
  };

  const saveContent = async (id: string) => {
    const tab = tabs.find((t) => t.id === id);
    if (!tab) return;

    try {
      await tauriService.writeFile(tab.path, tab.content);
      setTabs((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, originalContent: tab.content, isDirty: false } : t
        )
      );
    } catch (err) {
      console.error("Failed to save file", err);
    }
  };

  const refreshFiles = async () => {
    if (!workspace) return;
    const list = await tauriService.listDirectory(workspace.root_path);
    setFiles(list);
  };

  const createFile = async (parentPath: string) => {
    const name = prompt("Enter file name (e.g. service.py):");
    if (!name) return;
    const path = `${parentPath}/${name}`;
    await tauriService.createFile(path);
    await refreshFiles();
  };

  const deletePath = async (path: string) => {
    await tauriService.deletePath(path);
    setTabs((prev) => prev.filter((t) => t.path !== path));
    await refreshFiles();
  };

  // Agent Chat & Composer handler
  const handleSendMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      content: text,
      timestamp: "Now",
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);

    setTimeout(() => {
      let reply = "";
      let snippet: any = undefined;

      const lower = text.toLowerCase();
      if (lower.includes("docker") || lower.includes("container")) {
        reply = "Here is an optimized production multi-stage Dockerfile configured for Blockhost Cloud PaaS deployment:";
        snippet = {
          language: "dockerfile",
          code: `FROM python:3.12-slim AS builder\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\nFROM python:3.12-slim\nWORKDIR /app\nCOPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages\nCOPY . .\nEXPOSE 8000\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`,
        };
      } else if (lower.includes("test")) {
        reply = "Here is an automated pytest test suite for your service with session isolation:";
        snippet = {
          language: "python",
          code: `import pytest\nfrom fastapi.testclient import TestClient\nfrom main import app\n\nclient = TestClient(app)\n\ndef test_health():\n    res = client.get("/health")\n    assert res.status_code == 200\n    assert res.json()["cloud"] == "blockhost"`,
        };
      } else {
        reply = `I analyzed your workspace. Here is an optimized implementation for "${text}":`;
        snippet = {
          language: "python",
          code: `# Generated by Tiaga Vibe Agent for Blockhost\nfrom typing import Any\n\nasync def process_payload(data: dict[str, Any]) -> dict[str, Any]:\n    """Process payload with full cloud verification."""\n    return {"success": True, "data": data}`,
        };
      }

      const agentMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "agent",
        content: reply,
        timestamp: "Now",
        codeSnippet: snippet,
      };

      setMessages((prev) => [...prev, agentMsg]);
      setIsStreaming(false);
    }, 900);
  };

  const handleApplySnippet = (code: string) => {
    if (activeTabId) {
      changeContent(activeTabId, code);
    }
  };

  const handleRunBhAction = (action: string) => {
    setIsTerminalOpen(true);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "system",
        content: `Executing Blockhost action: bh ${action}`,
        timestamp: "Now",
      },
    ]);
  };

  const activeTab = tabs.find((t) => t.id === activeTabId);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-zinc-950 font-sans select-none text-zinc-100">
      {/* 1. Header Title Bar */}
      <TitleBar
        workspace={workspace}
        onOpenSearch={() => {
          setActiveView("search");
          setIsSidebarOpen(true);
        }}
        onToggleTerminal={() => setIsTerminalOpen(!isTerminalOpen)}
        onToggleComposer={() => setIsComposerOpen(!isComposerOpen)}
      />

      {/* 2. Main Workbench Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Activity Bar */}
        <ActivityBar
          activeView={activeView}
          setActiveView={setActiveView}
          isOpen={isSidebarOpen}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {/* Primary Sidebar (Explorer / Search / Cloud / Settings) */}
        {isSidebarOpen && (
          <div className="w-64 h-full border-r border-zinc-800 bg-zinc-950 flex flex-col z-10 shrink-0">
            {activeView === "explorer" && (
              <FileTree
                files={files}
                onSelectFile={openFile}
                activeFilePath={activeTab?.path}
                onRefresh={refreshFiles}
                onCreateFile={createFile}
                onDeletePath={deletePath}
                rootPath={rootPath}
              />
            )}
            {activeView === "search" && (
              <SearchPanel files={files} onSelectFile={openFile} />
            )}
            {activeView === "cloud" && (
              <CloudPanel
                onTriggerDeploy={() => handleRunBhAction("deploy")}
                onOpenTerminalWithCommand={(cmd) => {
                  setIsTerminalOpen(true);
                }}
              />
            )}
            {activeView === "settings" && <SettingsPanel />}
          </div>
        )}

        {/* Center: Editor Area & Collapsible Terminal */}
        <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
          <EditorArea
            tabs={tabs}
            activeTabId={activeTabId}
            onSelectTab={setActiveTabId}
            onCloseTab={closeTab}
            onChangeContent={changeContent}
            onSaveContent={saveContent}
            onAskComposer={(code) => {
              setIsComposerOpen(true);
              handleSendMessage(`Help me refactor this code:\n\`\`\`\n${code}\n\`\`\``);
            }}
          />

          <TerminalPanel
            isOpen={isTerminalOpen}
            onClose={() => setIsTerminalOpen(false)}
            cwd={rootPath}
            onAskAgentToFix={(errorCtx) => {
              setIsComposerOpen(true);
              handleSendMessage(`Fix this terminal error:\n\`\`\`\n${errorCtx}\n\`\`\``);
            }}
          />
        </div>

        {/* Right Secondary Sidebar: AI Composer */}
        {isComposerOpen && (
          <AgentSidebar
            messages={messages}
            onSendMessage={handleSendMessage}
            onApplySnippet={handleApplySnippet}
            onRunBhAction={handleRunBhAction}
            isStreaming={isStreaming}
          />
        )}
      </div>

      {/* 3. Bottom Status Bar */}
      <StatusBar
        workspace={workspace}
        activeLanguage={activeTab?.language}
        isAgentActive={true}
      />
    </div>
  );
}
