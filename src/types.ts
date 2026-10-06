export interface FileNode {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
  extension?: string;
  children?: FileNode[];
}

export interface CommandResult {
  success: boolean;
  stdout: string;
  stderr: string;
  exit_code?: number;
}

export interface WorkspaceInfo {
  root_path: string;
  project_name: string;
  project_type: string; // 'xania' | 'nextjs' | 'python' | 'rust' | 'nodejs' | 'generic'
  git_branch?: string;
  has_docker: boolean;
  has_bh_config: boolean;
}

export interface TiagaHarnessInfo {
  binary_path: string;
  is_available: boolean;
  version: string;
  authenticated_user: string;
}

export interface EditorTab {
  id: string;
  name: string;
  path: string;
  content: string;
  originalContent: string;
  isDirty: boolean;
  language: string;
}

export interface TerminalEntry {
  command: string;
  output: string;
  isError?: boolean;
  timestamp: string;
}

export interface TerminalSession {
  id: string;
  name: string;
  type: "bash" | "agent" | "cloud" | "test";
  history: TerminalEntry[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "agent" | "system";
  content: string;
  timestamp: string;
  isHarnessOutput?: boolean;
  codeSnippet?: {
    language: string;
    code: string;
    targetPath?: string;
  };
  actions?: Array<{
    label: string;
    action: string;
    payload?: any;
  }>;
}

export interface InlineAiState {
  isOpen: boolean;
  prompt: string;
  selectedText: string;
  generatedText?: string;
  isGenerating: boolean;
  startLineNumber?: number;
  endLineNumber?: number;
}
