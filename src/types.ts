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

export interface EditorTab {
  id: string;
  name: string;
  path: string;
  content: string;
  originalContent: string;
  isDirty: boolean;
  language: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "agent" | "system";
  content: string;
  timestamp: string;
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
