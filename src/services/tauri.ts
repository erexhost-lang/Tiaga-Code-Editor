import { FileNode, CommandResult, WorkspaceInfo, TiagaHarnessInfo } from "../types";

// Check if running in real Tauri environment
const isTauri = typeof window !== "undefined" && ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);

async function invokeTauri<T>(cmd: string, args: Record<string, any> = {}): Promise<T> {
  if (isTauri) {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      return await invoke<T>(cmd, args);
    } catch (err) {
      console.warn(`Tauri invoke '${cmd}' failed, using fallback:`, err);
    }
  }
  return fallbackInvoke<T>(cmd, args);
}

// Browser dev mode mock fallback for seamless testing
function fallbackInvoke<T>(cmd: string, args: Record<string, any>): Promise<T> {
  console.log(`[Mock Tauri] ${cmd}`, args);
  switch (cmd) {
    case "fs_list_directory":
      return Promise.resolve([
        {
          name: "src",
          path: "/workspace/src",
          is_dir: true,
          size: 0,
          children: [
            { name: "main.py", path: "/workspace/src/main.py", is_dir: false, size: 1024, extension: "py" },
            { name: "config.py", path: "/workspace/src/config.py", is_dir: false, size: 512, extension: "py" },
            { name: "auth.py", path: "/workspace/src/auth.py", is_dir: false, size: 2048, extension: "py" }
          ]
        },
        { name: "pyproject.toml", path: "/workspace/pyproject.toml", is_dir: false, size: 450, extension: "toml" },
        { name: "Dockerfile", path: "/workspace/Dockerfile", is_dir: false, size: 300, extension: "dockerfile" },
        { name: "README.md", path: "/workspace/README.md", is_dir: false, size: 1200, extension: "md" }
      ] as unknown as T);
    case "fs_read_file":
      if (args.path?.endsWith("main.py")) {
        return Promise.resolve(`from fastapi import FastAPI, Depends\nfrom .auth import get_current_user\n\napp = FastAPI(title="Blockhost Microservice")\n\n@app.get("/health")\ndef health_check():\n    return {"status": "ok", "cloud": "blockhost"}\n\n@app.get("/api/user")\ndef user_profile(user = Depends(get_current_user)):\n    return {"user": user}\n` as unknown as T);
      }
      return Promise.resolve(`# File: ${args.path}\n\nprint("Hello from Blockhost!")\n` as unknown as T);
    case "fs_write_file":
      return Promise.resolve(undefined as unknown as T);
    case "get_workspace_info":
      return Promise.resolve({
        root_path: "/home/seems/workspace",
        project_name: "Blockhost Microservice",
        project_type: "python",
        git_branch: "main",
        has_docker: true,
        has_bh_config: true
      } as unknown as T);
    case "get_tiaga_harness_info":
      return Promise.resolve({
        binary_path: "/home/seems/Tiaga/.venv/bin/bh",
        is_available: true,
        version: "1.0.0",
        authenticated_user: "Seemsyt"
      } as unknown as T);
    case "run_tiaga_agent":
      return Promise.resolve({
        success: true,
        stdout: `[Tiaga Agent Harness]\nPlanning turn for prompt: "${args.prompt}"\n• Inspected files\n• Applied code patches\n[✓] Finished turn successfully.\n`,
        stderr: "",
        exit_code: 0
      } as unknown as T);
    case "exec_command":
      return Promise.resolve({
        success: true,
        stdout: `Executing: ${args.command} ${args.args?.join(" ")}\n[✓] Done.\n`,
        stderr: "",
        exit_code: 0
      } as unknown as T);
    case "run_bh_command":
      return Promise.resolve({
        success: true,
        stdout: `Blockhost CLI (bh) v1.0.0\n[✓] Action '${args.command}' executed successfully across Blockhost Cloud network.\n`,
        stderr: "",
        exit_code: 0
      } as unknown as T);
    default:
      return Promise.resolve({} as T);
  }
}

export const tauriService = {
  listDirectory: (path: string, maxDepth: number = 3): Promise<FileNode[]> =>
    invokeTauri("fs_list_directory", { path, maxDepth }),

  readFile: (path: string): Promise<string> =>
    invokeTauri("fs_read_file", { path }),

  writeFile: (path: string, content: string): Promise<void> =>
    invokeTauri("fs_write_file", { path, content }),

  createFile: (path: string): Promise<void> =>
    invokeTauri("fs_create_file", { path }),

  createDir: (path: string): Promise<void> =>
    invokeTauri("fs_create_dir", { path }),

  deletePath: (path: string): Promise<void> =>
    invokeTauri("fs_delete_path", { path }),

  renamePath: (oldPath: string, newPath: string): Promise<void> =>
    invokeTauri("fs_rename_path", { oldPath, newPath }),

  execCommand: (cwd: string, command: string, args: string[]): Promise<CommandResult> =>
    invokeTauri("exec_command", { cwd, command, args }),

  runBhCommand: (command: string, args: string[], cwd?: string): Promise<CommandResult> =>
    invokeTauri("run_bh_command", { command, args, cwd }),

  runTiagaAgent: (prompt: string, cwd?: string): Promise<CommandResult> =>
    invokeTauri("run_tiaga_agent", { prompt, cwd }),

  getTiagaHarnessInfo: (): Promise<TiagaHarnessInfo> =>
    invokeTauri("get_tiaga_harness_info"),

  getWorkspaceInfo: (path: string): Promise<WorkspaceInfo> =>
    invokeTauri("get_workspace_info", { path }),
};
