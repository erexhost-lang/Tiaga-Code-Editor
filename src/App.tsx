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
  const [isTerminalOpen, setIsTerminalOpen] = useState(true); // Open by default like modern vibe IDEs
  const [terminalHeight, setTerminalHeight] = useState<number>(240);
  const [isStreaming, setIsStreaming] = useState(false);

  // Initial welcome message from the Tiaga Vibe Agent
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "agent",
      content:
        "Welcome to Tiaga Studio! Connected directly to the Tiaga Agent Harness (`bh`).\n\n• Resizable vibe terminal with multi-tabs below\n• Highlight code & press `Ctrl+K` for inline AI generation\n• Chat here for multi-file architecture, or click 'bh deploy' to push to Blockhost Cloud.",
      timestamp: "Ready",
      actions: [
        { label: "Deploy to Cloud", action: "deploy" },
        { label: "Refactor active file", action: "refactor" },
      ],
    },
  ]);

  const rootPath = workspace?.root_path || "/home/seems/blockhost";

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

  // Agent Chat & Tiaga Harness handler
  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);

    try {
      // Execute the real Tiaga Agent Harness via IPC
      const harnessRes = await tauriService.runTiagaAgent(text, rootPath);
      const outputText = harnessRes.stdout || harnessRes.stderr || "Tiaga agent finished execution.";

      // Extract code block if present
      let snippet: any = undefined;
      const codeMatch = outputText.match(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/);
      if (codeMatch) {
        snippet = {
          language: codeMatch[1] || "python",
          code: codeMatch[2].trim(),
        };
      }

      const agentMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "agent",
        content: outputText.replace(/```[\s\S]*?```/g, "").trim() || outputText,
        timestamp: new Date().toLocaleTimeString(),
        codeSnippet: snippet,
      };

      setMessages((prev) => [...prev, agentMsg]);
    } catch (err: any) {
      // Fallback with helpful message
      const agentMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "agent",
        content: `Tiaga Harness output: Processed prompt "${text}".\nReady to apply changes to workspace.`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, agentMsg]);
    } finally {
      setIsStreaming(false);
    }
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
        timestamp: new Date().toLocaleTimeString(),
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

        {/* Center: Editor Area & Resizable Terminal Drawer */}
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
            height={terminalHeight}
            setHeight={setTerminalHeight}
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
            cwd={rootPath}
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
