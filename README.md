# Tiaga Studio (Vibe Coding IDE)

<p align="center">
  <img src="public/tauri.svg" width="90" alt="Tiaga Studio Logo" />
</p>

<p align="center">
  <b>A modern, high-performance "Vibe Coding" AI code editor built with Tauri v2, React, TypeScript, and Monaco Editor.</b><br>
  <i>Tailor-made for the Blockhost Cloud ecosystem.</i>
</p>

---

## ⚡ Features

### 1. `Ctrl+K` Inline AI Generator & Refactoring (Cursor-Style)
- Highlight any code block and press `Ctrl+K` to invoke an inline floating prompt.
- Stream changes, refactor functions, generate docstrings, and handle exceptions.
- Preview proposed diffs with instant **Accept (`Ctrl+Enter`)** and **Reject (`Esc`)**.

### 2. `Ctrl+L` AI Composer & Multi-File Orchestrator
- Dedicated chat drawer with full workspace context.
- Generate complete microservices, test suites, and Dockerfiles with 1-click **Apply to Editor**.
- Directly invoke the **Blockhost CLI (`bh`)** to deploy, test, and monitor services.

### 3. Integrated Native Terminal & AI Debug
- Fast terminal connected to a Rust process runner.
- Quick action pills: `bh deploy`, `git status`, `bh status`.
- **Automatic AI Error Debug**: If a bash or test command fails, a 1-click **"Ask Agent to Fix Error"** button diagnoses the failure and drafts code fixes.

### 4. 1-Click Blockhost PaaS & VPS Management
- Built-in **Blockhost Cloud Panel** displays active PaaS web services and databases.
- Real-time VPS fleet monitor (Starter, Growth, Pro, Scale) with direct SSH shortcuts.

### 5. Blazing-Fast Desktop Performance (Tauri v2 + Rust)
- **Ultra-lightweight binary**: ~10–18 MB (compared to 150MB+ for Electron).
- **Minimal RAM**: ~40–80 MB idle footprint.
- **Native Rust File System**: Instant directory indexing, file reading, and atomic writes.

---

## 🛠️ Architecture

```
Tiaga Studio
├── src-tauri/                 # Rust Native Backend (Tauri v2)
│   ├── src/lib.rs             # File system commands, Blockhost CLI bridge, process execution
│   ├── src/main.rs            # Desktop window entrypoint
│   └── tauri.conf.json        # Window dimensions, branding, security permissions
└── src/                       # React 19 + TypeScript + Tailwind Frontend
    ├── components/
    │   ├── TitleBar.tsx       # Command bar, workspace indicators, Blockhost PaaS status
    │   ├── ActivityBar.tsx    # Left dock (Explorer, Search, Composer, Cloud, Settings)
    │   ├── FileTree.tsx       # Recursive file tree with extension icons and context actions
    │   ├── EditorArea.tsx     # Monaco Editor (VS Dark) + Ctrl+K Inline AI popup
    │   ├── AgentSidebar.tsx   # Ctrl+L AI Composer chat & code applicator
    │   ├── TerminalPanel.tsx  # Interactive bash & bh CLI drawer with AI debug trigger
    │   ├── CloudPanel.tsx     # Blockhost Cloud PaaS & VPS fleet dashboard
    │   ├── SearchPanel.tsx    # Fast filename & symbol search
    │   ├── SettingsPanel.tsx  # Model selection (Tiaga Agent, Claude 3.5, GPT-4o, Ollama)
    │   └── StatusBar.tsx      # Branch, errors, line/col, encoding, cloud telemetry
    ├── services/tauri.ts      # Type-safe IPC bridge with browser-mock fallback
    └── App.tsx                # Main workbench layout coordinator
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)
- [Rust & Cargo](https://rustup.rs/) (v1.80+)
- WebKit2GTK (on Linux: `sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev`)

### Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run in Web Browser Preview (Vite):**
   ```bash
   npm run dev
   ```

3. **Run as Desktop App (Tauri v2):**
   ```bash
   npm run tauri dev
   ```

### Production Build

```bash
# Build frontend and desktop binary (.deb / .AppImage / .exe / .dmg)
npm run tauri build
```

---

## 📄 License
MIT © Sims Kushawaha ([Seemsyt](https://github.com/Seemsyt))
