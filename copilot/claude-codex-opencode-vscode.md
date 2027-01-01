# Architecture Overview: How All Three Fit Together in VS Code

All three tools treat **VS Code as a frontend** over a shared CLI configuration on disk. If you configure them once in your home directory, both the terminal CLI and the VS Code extension stay in sync.

> **Focused comparison:** for Claude Code vs OpenCode specifically inside VS Code — Keep/Accept review vs Git diff review, why OpenCode needs a Git workspace for diffs, and setup/verification workflows — see [`opencode/claude-vs-opencode-vscode.md`](../opencode/claude-vs-opencode-vscode.md).

| Feature | **Claude Code** | **OpenAI Codex** | **OpenCode (SST)** |
| --- | --- | --- | --- |
| **Extension Type** | Native sidebar/tab GUI chat | Native sidebar GUI chat (`openai.chatgpt`) | Terminal TUI launcher (`sst-dev.opencode`) + community sidebar GUIs |
| **Global Config** | `~/.claude/settings.json` | `~/.codex/config.toml` | OpenCode CLI config + env vars |
| **Project Config** | `.claude/settings.json` / `.claude/settings.local.json` | `.codex/config.toml` + `AGENTS.md` (trusted projects only) | Project-level directory & editor context |
| **Profiles / Switching** | `env` overrides or `apiKeyHelper` in `settings.json` | Separate `~/.codex/<name>.config.toml` files via `codex -p <name>` | Built-in provider/model switching |
| **Diff Review** | Native VS Code diff viewer | Side-by-side diff in GUI panel or Source Control with CLI | VS Code Source Control (`Cmd+Shift+G`) |
| **Default Pricing** | Requires paid Claude plan (Pro+) or API / 3rd-party gateway | Free/Go limited; full VS Code requires Plus+ or API key | Free open-source CLI (bring your own key/model) |

---

## 1. Claude Code in VS Code

### Shared Configuration (`~/.claude/settings.json`)

Permission rules, hooks, plugins, and environment variables in `~/.claude/settings.json` are shared automatically between the CLI and the VS Code extension.

* **GUI-only settings** live in VS Code Settings under `claudeCode.*` (for example, `claudeCode.useTerminal`, `claudeCode.newLook`, and `claudeCode.respectGitIgnore`).
* **Using OpenRouter / custom gateways:** Set `ANTHROPIC_BASE_URL` and model overrides inside `"env"`, and use `"apiKeyHelper"` to read your key dynamically from a script rather than hardcoding secrets.
* **Key caveat:** Because VS Code is a GUI app, it often does not inherit shell variables from `~/.bashrc` or `~/.zshrc` unless launched from a terminal (`source ~/.bashrc && code .`) or read explicitly by your `apiKeyHelper` script.

### Essential VS Code Shortcuts & Commands

* **Toggle focus:** `Cmd+Esc` (Mac) / `Ctrl+Esc` (Linux) / `Alt+Y` (Windows)
* **Open in new tab:** `Cmd+Shift+Esc` (Mac) / `Shift+Alt+Y` (Windows)
* **Dock in sidebar:** Command Palette (`Cmd+Shift+P`) → **Claude Code: Open in Side Bar**
* **Diagnostics:** Run `/status` inside the chat/CLI to inspect active providers, models, `apiKeyHelper` errors, and setting sources.

### Common Fixes

* **`apiKeyHelper` failing (`EXIT=1`):** Verify the script is executable (`chmod +x`), prints **only** the API key to stdout with no extra lines, and points to the right shell rc file (e.g., an uncommented `export OPENROUTER_API_KEY=...` in `~/.bashrc`).
* **`502 Model call failed: upstream returned an invalid response`:** On OpenRouter, an upstream host (like Cohere) may return malformed Anthropic-compatible streaming/thinking blocks. Exclude the flaky provider in OpenRouter **Settings → Providers** or switch to another model ID in `settings.json`.

---

## 2. OpenAI Codex in VS Code

### Shared Configuration & Modern Profiles (`~/.codex/`)

The Codex CLI and the official VS Code extension (`openai.chatgpt`) both read `~/.codex/config.toml`. Since Codex `0.134.0`, legacy `[profiles.name]` tables inside `config.toml` were replaced by **separate profile files**:

* **Base config:** `~/.codex/config.toml` (read by the VS Code sidebar extension and default `codex` runs)
* **Named profile:** `~/.codex/<name>.config.toml` (layered on top of `config.toml` when you run `codex -p <name>`)
* **Project instructions:** `AGENTS.md` at the repository root

### Running Both Free ChatGPT Plan & Paid OpenRouter Models

Do **not** put `model_provider = "openrouter"` at the top level of `~/.codex/config.toml` if you still want ChatGPT login as your default. Instead:

1. Keep `~/.codex/config.toml` on the default OpenAI auth and add your provider block under `[model_providers.openrouter]`.
2. Keep your OpenRouter/DeepSeek overrides inside `~/.codex/openrouter.config.toml`.
3. Use the **VS Code Codex sidebar** for your default ChatGPT account, and run `codex -p openrouter` in **VS Code's integrated terminal** whenever you want OpenRouter/DeepSeek. A missing profile file is ignored and falls back to the base config, so the profile name must match the file name.

### Working with IDE Diffs

When running `codex -p openrouter` in the integrated terminal, Codex edits the same files on disk that VS Code has open:

* Save open files (`Cmd+K S`) before prompting so VS Code auto-reloads changes cleanly.
* Inspect diffs either with `/diff` inside Codex or side-by-side in VS Code's **Source Control** panel (`Cmd+Shift+G`), where you can stage or revert individual hunks.
* *Tip:* Drag the Codex sidebar icon to the **Secondary Side Bar** (right side) so it stays visible beside your code.

---

## 3. OpenCode (by SST) in VS Code

### Official Extension vs. Sidebar Chat GUIs

The official **opencode by SST** extension (`sst-dev.opencode`) is a **terminal TUI launcher**, not a webview sidebar chat like Claude Code. Clicking it spawns `opencode` inside a VS Code terminal tab.

* **If you want to keep the official SST extension:** Press `Cmd+Esc` to toggle OpenCode, drag its terminal tab into the **Secondary Side Bar** (right side) to mimic a side panel, and use `Cmd+Option+K` to insert `@File#line` references directly from your editor.
* **If you want a native sidebar chat GUI (like Claude Code):** Install a community sidebar extension from the VS Code Marketplace (`Cmd+Shift+X`) that connects to your local `opencode serve` process—such as **Opencode Sidebar Chat** (`NovadaysTech.opencode-sidebar-chat`), **OpenCode Sidebar GUI** (`bmpenuelas.opencode-web-sidebar`), or **OpenCode AI Chat** (`YasirArafat.opencode-ai-chat`).

---

## 4. Universal VS Code Setup Checklist

1. **Always launch VS Code with your shell environment when using API keys from `~/.bashrc`:**
```bash
source ~/.bashrc && code .

```


2. **After editing any config file** (`~/.claude/settings.json` or `~/.codex/config.toml`), run **Developer: Reload Window** from the Command Palette (`Cmd+Shift+P`) so the GUI extension reloads the new settings.
3. **Verify each tool in one place:**
* Claude Code: run `/status`
* Codex (default): run `codex` (or open the sidebar)
* Codex (OpenRouter profile): run `codex -p openrouter` in the integrated terminal
* OpenCode: run `opencode` (or open your docked terminal / sidebar GUI)


4. **Never commit secrets** in project-level `.claude/settings.json` or `.codex/config.toml`—keep API keys in `~/.bashrc`, macOS Keychain, or environment variables.