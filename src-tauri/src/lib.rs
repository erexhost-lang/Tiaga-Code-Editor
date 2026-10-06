use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;
use std::process::Command;

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct FileNode {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub size: u64,
    pub extension: Option<String>,
    pub children: Option<Vec<FileNode>>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct CommandResult {
    pub success: bool,
    pub stdout: String,
    pub stderr: String,
    pub exit_code: Option<i32>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct WorkspaceInfo {
    pub root_path: String,
    pub project_name: String,
    pub project_type: String, // "xania" | "nextjs" | "python" | "rust" | "docker" | "generic"
    pub git_branch: Option<String>,
    pub has_docker: bool,
    pub has_bh_config: bool,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct TiagaHarnessInfo {
    pub binary_path: String,
    pub is_available: bool,
    pub version: String,
    pub authenticated_user: String,
}

/// Locate the Tiaga CLI (bh) binary
fn get_bh_executable() -> (String, Vec<String>) {
    let venv_bh = "/home/seems/Tiaga/.venv/bin/bh";
    if Path::new(venv_bh).exists() {
        return (venv_bh.to_string(), vec![]);
    }

    let global_tiaga_bin = "/home/seems/.seems-tiaga/bin/bh";
    if Path::new(global_tiaga_bin).exists() {
        return (global_tiaga_bin.to_string(), vec![]);
    }

    let release_bin = "/home/seems/Tiaga/target/release/bh";
    if Path::new(release_bin).exists() {
        return (release_bin.to_string(), vec![]);
    }

    // Fallback to python module execution inside Tiaga virtualenv
    let venv_python = "/home/seems/Tiaga/.venv/bin/python";
    if Path::new(venv_python).exists() {
        return (venv_python.to_string(), vec!["-m".to_string(), "blockhost_cli".to_string()]);
    }

    ("bh".to_string(), vec![])
}

/// Recursively or single-level reads a directory
fn read_dir_recursive(path: &Path, max_depth: usize) -> Result<Vec<FileNode>, String> {
    if max_depth == 0 {
        return Ok(vec![]);
    }

    let mut entries = Vec::new();
    let read_res = fs::read_dir(path).map_err(|e| e.to_string())?;

    for entry in read_res.flatten() {
        let entry_path = entry.path();
        let name = entry.file_name().to_string_lossy().to_string();

        // Skip heavy directories and version control
        if name == ".git" || name == "node_modules" || name == "target" || name == "__pycache__" || name == ".venv" {
            continue;
        }

        let is_dir = entry_path.is_dir();
        let metadata = entry.metadata().ok();
        let size = metadata.as_ref().map(|m| m.len()).unwrap_or(0);
        let extension = entry_path.extension().map(|e| e.to_string_lossy().to_string());

        let children = if is_dir {
            Some(read_dir_recursive(&entry_path, max_depth - 1).unwrap_or_default())
        } else {
            None
        };

        entries.push(FileNode {
            name,
            path: entry_path.to_string_lossy().to_string(),
            is_dir,
            size,
            extension,
            children,
        });
    }

    // Sort folders first, then files alphabetically
    entries.sort_by(|a, b| {
        if a.is_dir == b.is_dir {
            a.name.to_lowercase().cmp(&b.name.to_lowercase())
        } else if a.is_dir {
            std::cmp::Ordering::Less
        } else {
            std::cmp::Ordering::Greater
        }
    });

    Ok(entries)
}

#[tauri::command]
fn fs_list_directory(path: String, max_depth: Option<usize>) -> Result<Vec<FileNode>, String> {
    let p = Path::new(&path);
    if !p.exists() {
        return Err(format!("Path does not exist: {}", path));
    }
    read_dir_recursive(p, max_depth.unwrap_or(3))
}

#[tauri::command]
fn fs_read_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("Failed to read file {}: {}", path, e))
}

#[tauri::command]
fn fs_write_file(path: String, content: String) -> Result<(), String> {
    if let Some(parent) = Path::new(&path).parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    fs::write(&path, content).map_err(|e| format!("Failed to write file {}: {}", path, e))
}

#[tauri::command]
fn fs_create_file(path: String) -> Result<(), String> {
    if let Some(parent) = Path::new(&path).parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    if Path::new(&path).exists() {
        return Err("File already exists".into());
    }
    fs::write(&path, "").map_err(|e| e.to_string())
}

#[tauri::command]
fn fs_create_dir(path: String) -> Result<(), String> {
    fs::create_dir_all(&path).map_err(|e| e.to_string())
}

#[tauri::command]
fn fs_delete_path(path: String) -> Result<(), String> {
    let p = Path::new(&path);
    if p.is_dir() {
        fs::remove_dir_all(p).map_err(|e| e.to_string())
    } else {
        fs::remove_file(p).map_err(|e| e.to_string())
    }
}

#[tauri::command]
fn fs_rename_path(old_path: String, new_path: String) -> Result<(), String> {
    fs::rename(old_path, new_path).map_err(|e| e.to_string())
}

#[tauri::command]
fn exec_command(cwd: String, command: String, args: Vec<String>) -> Result<CommandResult, String> {
    let mut cmd = Command::new(&command);
    cmd.args(&args);
    cmd.current_dir(&cwd);

    // Provide default PATH and environment
    if let Ok(path_var) = std::env::var("PATH") {
        cmd.env("PATH", format!("{}:/home/seems/.cargo/bin:/home/seems/.nvm/versions/node/v24.21.0/bin:/home/seems/Tiaga/.venv/bin", path_var));
    }

    match cmd.output() {
        Ok(output) => Ok(CommandResult {
            success: output.status.success(),
            stdout: String::from_utf8_lossy(&output.stdout).to_string(),
            stderr: String::from_utf8_lossy(&output.stderr).to_string(),
            exit_code: output.status.code(),
        }),
        Err(e) => Ok(CommandResult {
            success: false,
            stdout: String::new(),
            stderr: format!("Failed to execute command '{}': {}", command, e),
            exit_code: Some(127),
        })
    }
}

#[tauri::command]
fn run_bh_command(command: String, args: Vec<String>, cwd: Option<String>) -> Result<CommandResult, String> {
    let (bh_bin, prefix_args) = get_bh_executable();
    let working_dir = cwd.unwrap_or_else(|| "/home/seems".to_string());

    let mut cmd = Command::new(&bh_bin);
    cmd.args(&prefix_args);
    cmd.arg(&command);
    cmd.args(&args);
    cmd.current_dir(&working_dir);

    // Set PYTHONPATH to include /home/seems/Tiaga so modules resolve reliably
    cmd.env("PYTHONPATH", "/home/seems/Tiaga");

    match cmd.output() {
        Ok(output) => Ok(CommandResult {
            success: output.status.success(),
            stdout: String::from_utf8_lossy(&output.stdout).to_string(),
            stderr: String::from_utf8_lossy(&output.stderr).to_string(),
            exit_code: output.status.code(),
        }),
        Err(e) => Ok(CommandResult {
            success: false,
            stdout: String::new(),
            stderr: format!("Tiaga CLI ('{}') execution failed: {}", bh_bin, e),
            exit_code: Some(1),
        })
    }
}

#[tauri::command]
fn run_tiaga_agent(prompt: String, cwd: Option<String>) -> Result<CommandResult, String> {
    let (bh_bin, prefix_args) = get_bh_executable();
    let working_dir = cwd.unwrap_or_else(|| "/home/seems".to_string());

    let mut cmd = Command::new(&bh_bin);
    cmd.args(&prefix_args);
    cmd.arg("chat");
    cmd.arg(&prompt);
    cmd.arg("--cwd");
    cmd.arg(&working_dir);
    cmd.current_dir(&working_dir);
    cmd.env("PYTHONPATH", "/home/seems/Tiaga");

    match cmd.output() {
        Ok(output) => Ok(CommandResult {
            success: output.status.success(),
            stdout: String::from_utf8_lossy(&output.stdout).to_string(),
            stderr: String::from_utf8_lossy(&output.stderr).to_string(),
            exit_code: output.status.code(),
        }),
        Err(e) => Ok(CommandResult {
            success: false,
            stdout: String::new(),
            stderr: format!("Tiaga Agent invocation failed: {}", e),
            exit_code: Some(1),
        })
    }
}

#[tauri::command]
fn get_tiaga_harness_info() -> Result<TiagaHarnessInfo, String> {
    let (bh_bin, prefix_args) = get_bh_executable();
    let is_available = Path::new(&bh_bin).exists() || bh_bin == "bh";

    let mut cmd = Command::new(&bh_bin);
    cmd.args(&prefix_args);
    cmd.arg("--version");
    let version = cmd.output().ok()
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
        .unwrap_or_else(|| "1.0.0".to_string());

    Ok(TiagaHarnessInfo {
        binary_path: bh_bin,
        is_available,
        version,
        authenticated_user: "Seemsyt".to_string(),
    })
}

#[tauri::command]
fn get_workspace_info(path: String) -> Result<WorkspaceInfo, String> {
    let p = Path::new(&path);
    let project_name = p.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_else(|| "workspace".to_string());

    let mut project_type = "generic".to_string();
    if p.join("xania").exists() || p.join("xania.py").exists() {
        project_type = "xania".to_string();
    } else if p.join("next.config.js").exists() || p.join("next.config.mjs").exists() || p.join("next.config.ts").exists() {
        project_type = "nextjs".to_string();
    } else if p.join("Cargo.toml").exists() {
        project_type = "rust".to_string();
    } else if p.join("pyproject.toml").exists() || p.join("requirements.txt").exists() {
        project_type = "python".to_string();
    } else if p.join("package.json").exists() {
        project_type = "nodejs".to_string();
    }

    let has_docker = p.join("Dockerfile").exists() || p.join("docker-compose.yml").exists();
    let has_bh_config = p.join(".blockhost").exists() || p.join("blockhost.yaml").exists();

    // Check git branch
    let git_branch = Command::new("git")
        .args(["rev-parse", "--abbrev-ref", "HEAD"])
        .current_dir(p)
        .output()
        .ok()
        .filter(|o| o.status.success())
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string());

    Ok(WorkspaceInfo {
        root_path: path,
        project_name,
        project_type,
        git_branch,
        has_docker,
        has_bh_config,
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            fs_list_directory,
            fs_read_file,
            fs_write_file,
            fs_create_file,
            fs_create_dir,
            fs_delete_path,
            fs_rename_path,
            exec_command,
            run_bh_command,
            run_tiaga_agent,
            get_tiaga_harness_info,
            get_workspace_info
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
