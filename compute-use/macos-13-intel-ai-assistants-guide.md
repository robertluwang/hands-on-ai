# Master Review Guide: AI Assistants & Computer Use on macOS 13 (Intel x86_64)

**Target Environment:** Intel Mac (`x86_64`) running **macOS 13 (Ventura)**  
**Scope:** Desktop GUI apps, CLI agents, built-in automation, and full-screen Computer Use options  

---

## 1. Executive Summary

Running modern AI agents with **Computer Use** (mouse clicking, keyboard typing, and cross-app GUI navigation) on an **Intel Mac running macOS 13 (Ventura)** presents two major constraints:
1. **Architecture Lock-in:** First-party consumer apps from **Google Gemini**, **Meta Muse**, and official **DeepSeek Harness (`dsh`)** compile exclusively for **Apple Silicon (`arm64`)**.
2. **OS API Lock-in:** Several newer macOS GUI-control runtimes depend on **macOS 14+ (Sonoma)** `ScreenCaptureKit` or **macOS 15+ (Sequoia)** window-sharing APIs.

Despite those limits, Intel macOS 13 users still have strong native options across both **Desktop GUI** and **CLI** workflows:
* **Best Official Desktop Assistant:** **Claude Desktop** (Universal `.dmg`, native macOS 13 support, Quick Entry, screenshot capture, and MCP Desktop Extensions).
* **Best Desktop + CLI Agent for OpenRouter / DeepSeek APIs:** **OpenCode** (`opencode-desktop-mac-x64.dmg` + native `x86_64` CLI, built-in browser control, local terminal/file execution).
* **Best Hybrid IDE + Desktop Agent with 1-Line GUI Skill:** **Google Antigravity** (App & IDE have native Intel macOS 13 builds; adds OS-wide clicking via `antigravity-computer-use`).
* **Best Turnkey Built-in GUI Computer Use App on Ventura:** **UI-TARS Desktop (`v0.2.4-x64.dmg`)** (native Intel `.dmg` with built-in mouse/keyboard control compatible with macOS 13 and OpenRouter vision models).

---

## 2. Master Compatibility Matrix (Desktop & CLI)

| Assistant / Tool | Desktop App (Intel `x64`) | CLI Tool (Intel `x64`) | macOS 13 Ventura Support | Built-in Automation | Full GUI Computer Use on macOS 13 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Claude** | Yes (Universal `.dmg`) | Yes (`claude` / Claude Code) | **Yes** (Min: macOS 13) | Quick Entry, screenshots, MCP extensions, local files, terminal | **Via MCP Add-on** (e.g., Cua Driver, macOS Automator MCP) |
| **OpenCode** | Yes (`opencode-desktop-mac-x64.dmg`) | Yes (`opencode` CLI) | **Yes** (Min: macOS 13) | Built-in browser control, shell execution, multi-agent tabs, file edits | **Via MCP Add-on** (built-in browser/terminal only by default) |
| **Google Antigravity** | Yes (App & IDE Intel `.dmg`) | Yes (Integrated terminal/agent) | **Yes** (Min: macOS 13) | Built-in browser agent (`@browser`), terminal, workspace automation | **Via 1-Line Skill** (`antigravity-computer-use` supports `x64` Ventura) |
| **DeepSeek (DSH / DSH NEXT)** | Community Fork (`DSH NEXT` `x64`) | Yes (`dsh` Node/Python CLI) | **Partial** (App/CLI run; GUI bundle needs 14+) | Local terminal, file editing, plugin hub, DeepSeek/OpenRouter keys | **Partial** (`dsh-cua-bundle` targets macOS 14+; use MCP on 13) |
| **UI-TARS Desktop** | Yes (`v0.2.4-x64.dmg`) | Yes (`@ui-tars/cli` v0.3+) | **Yes** (Min: macOS 13) | Built-in mouse, keyboard, screenshot loop, and browser operator | **Yes (Built-in)** — works out of the box on Intel Ventura |
| **Open Interpreter** | Yes (Workstation / 01 App) | Yes (`interpreter --os`) | **Yes** (Min: macOS 13) | Code execution, shell, file manipulation, vision-guided `--os` mode | **Yes (Built-in `--os` mode)** via `pyautogui` + Accessibility |
| **Google Gemini** | **No** (Apple Silicon only) | Yes (`gemini` CLI / API) | **No** for Desktop App (Requires M1+ & macOS 15) | Web app only (`gemini.google.com`); CLI supports local files/shell | **CLI / API Only** (no native macOS desktop app on Intel) |
| **Meta Muse** | **No** (Apple Silicon only) | **No** | **No** (Requires M1+ & macOS 14+) | Web/mobile only; v18+ crashes on Ventura | **No** |

---

## 3. Detailed Breakdown by Platform & Brand

### 3.1 Claude (Desktop App + Claude Code CLI)
* **Desktop App:** Universal binary (`.dmg`) officially supports Intel Macs on macOS 13+.
  * **Built-in Automation:** Double-tap `Option` for system-wide Quick Entry, instant window/screen capture, Caps Lock voice dictation, and 1-click **Desktop Extensions (MCP)** for filesystem, Apple Notes, iMessage, and shell tools.
  * **Third-Party APIs:** Enable **Developer Mode** (`Help > Troubleshooting > Enable Developer Mode`) to configure custom inference endpoints or local MCP servers.
  * **Resource Note:** The local **Cowork** VM sandbox consumes up to **4 GB RAM** and **10–16 GB disk space** (`vm_bundles`); disable it if running on an 8 GB Intel Mac.
* **CLI (`Claude Code`):** Runs natively on Intel macOS 13 via Node.js/npm or Homebrew (`brew install --cask claude-code`) for autonomous terminal, git, and file automation.

### 3.2 OpenCode (Desktop App + Terminal CLI)
* **Desktop App:** Ships a dedicated Intel installer (`opencode-desktop-mac-x64.dmg`) supporting macOS 13+ on Intel CPUs (Sandy Bridge/AVX or newer).
  * **Built-in Automation:** Multi-agent session tabs, **built-in browser control/preview**, local file editing, shell command execution, and mobile remote sync.
  * **API Key Friendly:** Natively supports **OpenRouter** (`OPENROUTER_API_KEY`) and **DeepSeek** API keys out of the box.
* **CLI (`opencode`):** Full-featured TUI/CLI binary (`brew install opencode`) sharing the exact same agent runtime, MCP configuration, and provider credentials as the desktop app.
* **Computer Use Path:** Controls its built-in browser and terminal natively; add an external desktop-control MCP server (such as `cua-driver` or `macos-automator-mcp`) for clicking outside the browser.

### 3.3 Google Antigravity (App, IDE & Skill Ecosystem)
* **Desktop App & IDE:** Both standalone applications provide official Intel (`x64`) `.dmg` builds compatible with macOS 13.
  * **Built-in Automation:** Integrated `@browser` agent (controls built-in side-panel browser or Google Chrome v144+ via remote debugging), terminal runner, and multi-file code execution.
* **Full Desktop Computer Use:** Install the `antigravity-computer-use` skill (which explicitly supports Intel `x64` Macs) to add `/computer-use` mouse-and-keyboard control across any macOS 13 window.

### 3.4 DeepSeek Harness & DSH NEXT (Desktop Fork + CLI)
* **Official Status:** DeepSeek's upstream desktop `.dmg` targets Apple Silicon (`arm64`) only.
* **Intel Desktop Workaround (`DSH NEXT`):** Provides native `x64` `.dmg` releases (`DSH-NEXT-*-x64.dmg`) for Intel Macs with a built-in plugin marketplace, browser sidebar, and DeepSeek/OpenRouter API support.
  * **macOS 13 Caveat:** While the Electron shell, chat, and terminal tools run on macOS 13, the built-in macOS GUI bundle (`dsh-cua-bundle`) targets **macOS 14+ ScreenCaptureKit**. On Ventura, rely on terminal/browser plugins or attach an external MCP GUI server.
* **CLI (`dsh`):** The open-source DeepSeek Harness runtime can be run from Terminal on Intel macOS 13 for headless/CLI agent workflows.

### 3.5 Turnkey Built-in Computer Use Specialists (macOS 13 Verified)
When your primary goal is **out-of-the-box OS-wide clicking and typing** on Intel macOS 13 without assembling custom MCP pipelines:
1. **UI-TARS Desktop (`v0.2.4-x64.dmg`):**
   * Native Intel `.dmg` with built-in screen capture, coordinate grounding, mouse clicking, and keyboard input on Ventura.
   * **OpenRouter Tip:** Standard text-only DeepSeek models cannot inspect screenshots. Configure UI-TARS with your OpenRouter base URL (`https://openrouter.ai/api/v1`) and select a vision-action model such as `bytedance/ui-tars-1.5-7b` for GUI tasks.
2. **Open Interpreter (`interpreter --os` CLI & Workstation App):**
   * Runs natively on Intel macOS 13 via Python (`pip install open-interpreter`) or the desktop Workstation wrapper.
   * Passing `--os` enables built-in vision + `pyautogui` screen control using OpenRouter, DeepSeek, Claude, or Gemini API keys.

### 3.6 Google Gemini & Meta Muse (Unsupported on Intel / Ventura)
* **Google Gemini:**
  * *Desktop App:* Requires Apple Silicon (M1+) and macOS 15 (Sequoia). Not available for Intel Macs.
  * *CLI / Web Workaround:* Use `gemini.google.com` as an installed Chrome/Safari web app, or use the official **Gemini CLI** (`@google/gemini-cli`) in Terminal on Intel macOS 13 for local file and shell automation.
* **Meta Muse:**
  * *Desktop App:* Requires Apple Silicon and macOS 14+. Releases such as v18+ will fail to launch on macOS 13 Ventura. No official Intel CLI exists.

---

## 4. Required macOS 13 (Ventura) Permissions & Setup Checklist

To enable any Computer Use or desktop automation agent on macOS 13, configure these system permissions:

1. **Privacy & Security Permissions:**
   * Open **System Settings > Privacy & Security > Accessibility** and toggle **ON** your chosen agent app (e.g., `OpenCode`, `Claude`, `Antigravity`, `UI-TARS`) and `Terminal` / `iTerm2` (if using CLI agents).
   * Open **System Settings > Privacy & Security > Screen Recording** and toggle **ON** the same apps so the vision loop can capture window states.
2. **Bypassing Gatekeeper for Open-Source Intel `.dmg` Builds:**
   * If macOS blocks an unsigned community binary (`UI-TARS` or `DSH NEXT`), run in Terminal:
     ```bash
     xattr -cr /Applications/<AppName>.app
     ```
3. **Recommended Layered Stack for Intel macOS 13:**
   * **Daily Desktop Assistant:** `Claude Desktop` (Quick Entry + MCP extensions)
   * **Primary Coding / API Agent (Desktop + CLI):** `OpenCode Desktop` + `opencode` CLI configured with `OPENROUTER_API_KEY`
   * **Dedicated GUI Screen-Clicking Agent:** `UI-TARS Desktop v0.2.4-x64` (using OpenRouter vision models) or `Open Interpreter --os`
