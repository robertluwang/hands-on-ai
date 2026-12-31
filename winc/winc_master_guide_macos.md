# Winc Master Guide (Verified Edition)

Accurate reference for **Winc 0.4.0 on macOS (x86_64)** and the official `winc.agent` plugin, written for using Winc as a lightweight coding IDE plus an agent harness around **existing CLI agents** (Codex, Claude Code, OpenCode, Pi, Antigravity, GitHub Copilot, Grok).

Everything below was checked against the installed app, its plugins, and real config files on this machine on **2026-12-31**. Paths are macOS-specific; Linux/Windows notes are included where relevant.

---

## 1. What Winc Actually Is

Winc is a native Rust code editor (not a TOML-configured terminal orchestrator). Verified components referenced in the app binary:

| Component | Role |
| --- | --- |
| `winc-core`, `winc-syntax`, `winc-backend` | Editing, undo/diff, syntax highlighting, unified local/remote file access |
| `winc-pty` | Separate PTY helper binary (`/Applications/winc.app/Contents/MacOS/winc-pty`) for the integrated terminal |
| `winc-server`, `winc-watch` | Remote (SSH) server and filesystem watcher |
| `winc-preview` | Native previews (Markdown, SVG, images, PDF, Word, spreadsheets) |
| Plugins (`winc.agent`, `winc.markdown-export`, `winc.ipynb`, …) | Optional extensions; declarative `plugin.json` or code plugins running as child processes |

Key facts:

- Version installed: **0.4.0** (`winc --version`).
- Config is **JSON**, not TOML. There is no `~/.config/winc/`, no `config.toml`, no `tasks.toml`, no `quick-launchers.toml`, and no built-in task runner.
- Plugins are **directories** with `plugin.json` + `README.md` + `LICENSE`, not `<id>.toml` manifests.
- The `winc` CLI only opens files/folders and manages plugin authoring; it has **no** `winc plugins install/add/link/disable` commands.
- Global modules can be turned off individually in **Settings → Modules** (Git, terminal, SSH remote, LSP, plugins, …).

---

## 2. Real File Locations (macOS)

| Path | What it is |
| --- | --- |
| `~/Library/Application Support/winc/config.json` | Global settings |
| `~/Library/Application Support/winc/state.json` | App state: approved plugin permissions, sessions/windows/tabs, plugin sources/update checks, recent folders, trusted repos, app version |
| `~/Library/Application Support/winc/telemetry.json` | Telemetry install ID and last-sent day |
| `~/Library/Application Support/winc/plugins/<plugin-id>/` | Installed plugins (`plugin.json`, `README.md`, `LICENSE`, optional binary/source files) |
| `~/Library/Application Support/winc/shell/bash/winc.bash` | Shell integration (OSC 7 + OSC 133) |
| `~/Library/Application Support/winc/terminals/` | Saved terminal buffers |
| `~/Library/Application Support/winc/backups/` | Backup locks/metadata |
| `~/.config/winc-agent/mcp.json` | MCP servers exposed to every `winc.agent` chat (currently `{"mcpServers": {}}`) |
| `~/.cache/winc-agent/state.json` | `winc.agent` choices: selected provider/agent, model per agent, recent chat sessions |
| `~/.cache/winc-agent/registry.json` | Cached Agent Client Protocol (ACP) agent registry |
| `~/.cache/winc-agent/agents/<agent>-<version>/` | Adapters/programs `winc.agent` installed itself (currently `codex-acp-2.18.0`, `claude-acp-0.120.1`, `pi-acp-0.0.36`) |
| `<project>/.winc/config.json` | Optional project-level overrides |
| `<project>/.winc/run.json` | Project run configurations (created by the Run panel's "Add Run Configuration") |

There is no `~/.config/winc/` on this machine.

### 2.1 `config.json` — actual schema on this machine

```json
{
  "terminal": { "enabled": true },
  "git": { "enabled": true },
  "keyboard": { "keymap": "vscode" },
  "plugins": {
    "enabled": true,
    "active": {
      "ai-launchers": true,
      "codex-launcher": false,
      "winc.agent": true,
      "winc.markdown-export": true
    }
  },
  "theme": "dark"
}
```

Notes:

- Only these keys are actually set. The binary also recognizes other setting keys internally (e.g. `update.autoCheck`, `network.proxy`, `terminal.cursor_style`, `lsp.*`, `format.*`, `files.*`), but the old guide's `[core]`, `[editor]`, `[keybindings]` TOML schema is fictional.
- Keyboard behavior comes from `keyboard.keymap` (currently `"vscode"`), not from a keybinding table in `config.json`.
- Telemetry is controlled by environment (`DO_NOT_TRACK`, `WINC_TELEMETRY`) and `telemetry.json`, not by `[core] telemetry`.

### 2.2 Plugin state on this machine

| Plugin | Type | Installed version | Enabled | Notes |
| --- | --- | --- | --- | --- |
| `winc.agent` | code (official) | **1.3.0** | **yes** | Requires Winc `>=0.4.0`; registry already offers **1.7.0** |
| `winc.markdown-export` | declarative (official) | 1.1.2 | yes | Uses `pandoc` for HTML/PDF/DOCX |
| `winc.ipynb` | code (official, official registry source recorded) | 1.1.0 | not in `active` map | Installed/approved state not listed in `approvedPlugins` |
| `ai-launchers` | declarative (local dev plugin) | 0.1.0 | **yes** | Unified launcher: toolbar buttons for Codex/Claude/OpenCode; approved permission `process` |
| `codex-launcher` | declarative (local dev plugin) | 0.1.0 | **no** | Per-agent example: single Codex toolbar button; approved permission `process`; kept disabled so only one launcher is active |

Approved permissions in `state.json`:

- `winc.agent`: `file` scope `all`, `edit`, `terminals`, `process`, plus a `codeActivation` signature pointing at `${plugin:dir}/.winc-bin/winc-agent`.
- Local launchers: `process`.
- `winc.markdown-export`: `process` scoped to `pandoc`.

`winc.agent` registers an update check; `state.json` records upstream `winc.agent` **1.7.0** (and `winc.ipynb` **1.2.0**) as available. Update via **Settings → Plugins** in the app.

---

## 3. CLI Usage

`winc --help` is the source of truth. Real commands:

```bash
winc                          # restore last opened folder
winc .                        # open current folder
winc file.rs:12:5             # open file at line/column
winc -a .                     # add folder to the current window
winc -d a.txt b.txt           # diff view
winc -w file                   # wait until tabs close (use as Git editor)
cargo build 2>&1 | winc -      # pipe stdin into a tab
winc -n .                     # force separate process

# Plugin authoring only:
winc plugin new [--code] <id> [-o folder]
winc plugin check [folder]
winc plugin pack [folder] [-o file.zip]
winc plugin import-vscode <extension-folder> [-o folder]
```

The command may not be on `PATH`; the installed binary is `/Applications/winc.app/Contents/MacOS/winc`. In Winc, use the command palette action to install/uninstall the shell command.

---

## 4. `winc.agent` — Real Behavior

`winc.agent` is an Agent Client Protocol (ACP) client built into a right-hand panel. It is **not** a model-provider gateway: it starts coding-agent processes and talks ACP to them, so the models, logins, and API keys are whatever each agent CLI already uses.

### 4.1 What it contributes (verified from `plugin.json`)

| Contribution | Reality |
| --- | --- |
| Panel page `agent` | Right-side panel beside the editor, opened by the status-bar button at the right end (no default `Alt+A` binding) |
| Menu actions | **Attach to Agent chat** (image files) and **Add selection to Agent chat** |
| Keybinding | `Alt+Cmd+I` on macOS (`Ctrl+Alt+I` on Linux/Windows) adds the editor selection — or current `file:line` when nothing is selected — to the next message |
| Settings | `Anthropic API key file`, `OpenAI API key file`, `Gemini API key file`, `Concise chat` (boolean, default off) |
| Permissions | `process`, `file` scope `all`, `edit`, `terminals` |
| Requirements | `node` and `npm` on `PATH`; `curl`, `tar`; `shasum`/`sha256sum`; Winc terminal module |

There are **no** palette commands named "Agent: Plan Workspace Changes", "Inline Code Refactor", or "Contextual Diagnostics". There is **no** provider TOML file and no `[provider]`/`models = [...]` schema.

### 4.2 How it runs your existing CLI agents

1. It loads the ACP agent list from `cdn.agentclientprotocol.com` (max once/day) and caches it in `~/.cache/winc-agent/registry.json` (46 agents currently).
2. When you pick an agent:
   - If the agent program itself speaks ACP and is already on `PATH` (e.g. `opencode`, `agy`, `gemini`, `codex`/`claude` where supported), it uses **your installed program**.
   - Agents that need an adapter (`codex-acp`, `claude-acp`, `pi-acp`) get an npm adapter installed under `~/.cache/winc-agent/agents/`; the adapter launches your own `codex`/`claude`/`pi` from `PATH` when new enough. Your existing login/version is used.
   - Otherwise it downloads the agent's program from the ACP registry, verifies SHA-256, and unpacks it into `~/.cache/winc-agent/agents/<name>-<version>/`.
3. **Add custom…** in the agent picker lets you run any ACP-speaking command with arguments and environment variables.

Your machine's cached state shows these agents have been used: `opencode`, `codex-acp`, `claude-acp`, `github-copilot-cli`, `pi-acp`, `cursor`, `antigravity-acp`, `grok-build`. Remembered choices:

| Agent | Model |
| --- | --- |
| `opencode` | `opencode/deepseek-v4.1-flash-free` |
| `claude-acp` | `default` |
| `github-copilot-cli` | `openrouter/or-free-nemotron` |
| `pi-acp` | `openrouter/nvidia/nemotron-3-ultra-550b-a55b:free` |

Installed CLI agents on this machine (all in `~/.local/bin` except OpenCode):

| CLI | Path | Version |
| --- | --- | --- |
| `codex` | `~/.local/bin/codex` | 0.179.0 |
| `claude` | `~/.local/bin/claude` | 2.1.353 |
| `opencode` | `~/.opencode/bin/opencode` | 2.6.1 |
| `pi` | `~/.local/bin/pi` | 1.12.0 |
| `agy` | `~/.local/bin/agy` | 1.6.4 |
| `copilot` | `~/.local/bin/copilot` | present |
| `grok` | `~/.local/bin/grok` | present |
| `gemini` | not installed | — |
| `pandoc` | `/usr/local/bin/pandoc` | present |

### 4.3 Models and providers — where they really live

- **Model/thinking/mode dropdowns** beside **Send** come from what the selected ACP agent reports. The plugin only remembers the choice per agent in `~/.cache/winc-agent/state.json`; it does not define model lists.
- **API keys**: the plugin never stores keys. The three key-file settings point to files containing only a key; at agent start it passes `ANTHROPIC_API_KEY` (Claude Code), `CODEX_API_KEY` (Codex), or `GEMINI_API_KEY` (Gemini CLI) to the agent process. With no Claude key file, `ANTHROPIC_API_KEY` is set empty on purpose so a stray environment key is not used. None of these settings are currently configured (`pluginSettings` absent from `state.json`).
- **OpenRouter is not a `winc.agent` provider.** To use OpenRouter with Codex, configure the Codex CLI itself. On this machine Codex has `~/.codex/deepseek.config.toml` (renamed from the old `deekseek` typo) which selects `model_provider = "openrouter"`, `model = "deepseek/deepseek-v4-flash"`, `env_key = "OPENROUTER_API_KEY"`. Launch it as:
  ```bash
  codex --profile deepseek     # loads ~/.codex/deepseek.config.toml
  ```
  `OPENROUTER_API_KEY` is exported in `~/.bashrc` (and `~/.config/secrets/ai.env` is sourced there).
- Other CLIs keep their own provider config (`~/.config/opencode/`, `~/.claude/settings.json` using `apiKeyHelper` + `OPENROUTER_API_KEY`, `~/.grok`/`~/.grok-openrouter`, etc.). `winc.agent` simply inherits what those programs do.

### 4.3.1 ACP panel vs the agent's own TUI (important)

Winc is an **ACP client**, not the CLI's TUI. `winc.agent` launches the agent's ACP mode (for OpenCode that is `opencode acp`, i.e. `OPENCODE_CLIENT=acp`). The panel renders the chat itself, so TUI-only features do not carry over:

- **Slash commands are only what the agent advertises over ACP** (`available_commands_update`). The panel builds its slash list purely from that message (`src/acp.rs` → `availableCommands`, rendered by `src/slash.rs`). For OpenCode this is the project's custom commands, built-in `/compact`, and skills — **not** TUI-local commands such as `/models`, `/agents`, `/sessions`, `/new`, `/undo`, `/editor`.
- Typing `/models` in the Winc panel is therefore sent as an ordinary prompt (the agent receives the literal text `/models`), not an interactive picker. It may look like it works only because the model then calls its own `models` tool.
- **Model / thinking level / mode** are switched with the compact dropdowns under the chat input (ACP `session/set_config_option`), not with `/models`. `Ctrl+X M` is TUI-only too. The panel remembers per-agent choices in `~/.cache/winc-agent/state.json`.
- Other TUI interactions (agent picker, session picker, undo dialog, editor hand-off) have their own panel equivalents: agent picker at the top, **History**, **Keep/Reject** on changed files, and attached selections via `Alt+Cmd+I`.
- If you want a `/models`-like entry in Winc's slash list, add a custom OpenCode command named `models` in your OpenCode config; it appears as a prompt command, not a picker. Alternatively use OpenCode's TUI in a Winc terminal (Track B) when you need full TUI behavior.

This applies generally: any TUI-only command of Claude Code, Codex, Pi, etc. is absent from the ACP slash list unless the agent advertises it. See also the local note `winc-acp.md` (accurate on this point).

**Main difference from a terminal launcher:** launcher plugins such as `ai-launchers` run the agent's real CLI in Winc's integrated terminal, so you get the full TUI experience (TUI-local slash commands like `/models`, pickers, keybindings, TUI-specific UI). `winc.agent` instead renders its own ACP chat panel: it gives structured diffs, Keep/Reject, permissions cards and MCP integration, but lacks the CLI's TUI user experience. Use the ACP panel for review-first work and a terminal launcher when you need the full TUI.

### 4.4 macOS GUI `PATH` caveat

Winc launched from Finder/Dock does not read `~/.bashrc`, and `launchctl getenv PATH` is empty on this machine. Your CLIs live in `~/.local/bin`, `~/.opencode/bin`, and Node in `~/.hermes/node/bin`. Two reliable options:

1. Launch Winc from a shell that has your PATH: `winc .` (or `open -a winc` after PATH is exported in the environment — from a shell this inherits the shell's environment only for `open` launched apps in some cases; the `winc` CLI is the safest).
2. Use absolute-path wrapper scripts for agents that must start from a GUI launch:

```bash
mkdir -p ~/.winc
cat > ~/.winc/run-codex.sh <<'EOF'
#!/usr/bin/env bash
export PATH="$HOME/.local/bin:$HOME/.opencode/bin:$HOME/.hermes/node/bin:$PATH"
exec "$HOME/.local/bin/codex" "$@"
EOF
chmod +x ~/.winc/run-codex.sh
```

For `winc.agent`, the panel resolves agent programs itself (it uses programs on `PATH`, and installs/caches adapters in `~/.cache/winc-agent/agents`). If an agent says "command not found" or fails to start after a Dock launch, either start Winc from a terminal or use a wrapper/adapter path. For the terminal-launcher plugins, point the binary setting at the wrapper path.

### 4.5 MCP servers

`winc.agent` gives every chat the built-in **`winc`** MCP server (read-only): active document + selections, unsaved text, pending changes, and all folders in the window. Additional servers go in `~/.config/winc-agent/mcp.json` in standard MCP format:

```json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "some-server"],
      "env": { "DATABASE_URL": "${DATABASE_URL}" }
    },
    "issues": {
      "url": "https://example.com/mcp",
      "headers": { "Authorization": "Bearer ${file:~/.issues-token}" }
    }
  }
}
```

- `command` + `args`/`env`, or `url` + `headers` (HTTP transport unless `type: "sse"`).
- `${NAME}` reads an env variable; `${NAME:-text}` provides a fallback; `${file:path}` injects a file's contents.
- `MCP servers` below the agent list in the panel shows each server, its tools or error, and per-agent switches. Changes apply to new chats; **Reconnect** applies to the open chat.
- In SSH/WSL/Docker workspaces, servers run inside the workspace and the built-in `winc` server runs via a `sh` script using the plugin's connection.

### 4.6 Daily workflow with `winc.agent`

1. Open the project: `winc .`.
2. Click the agent button at the right end of the status bar (or assign a shortcut in **Settings → Shortcuts**). Choose an agent in the picker; use **Add custom…** for any ACP CLI.
3. Select code in the editor and press **Alt+Cmd+I** (macOS) to attach it with `file:line`. Attach images by file/tab menu or paste/drag.
4. Chat in tabs; each chat keeps its own agent, draft, and changes. **Enter** sends, **Shift+Enter** newline; while working, messages queue (**Stop and send**, **Remove**). Use the model/thinking/mode dropdowns under the input; the lightning button toggles fast mode for Claude/Codex models that expose it.
5. Answer permission cards (**Allow once / Deny / Preview changes**). Commands run in Winc terminals and are shown on tool call rows; **Paste into terminal** only pastes without pressing Enter.
6. Review changed files under the chat with per-file diff, **Keep** / **Reject**, **Keep all** / **Reject all**. Keep the plugin's own review list as the source of truth; Winc buffers are updated in place.
7. Use **History** to resume past chats; use **Concise chat** setting to hide thoughts/tool calls.
8. Update the plugin when convenient: Settings → Plugins (1.7.0 available) — brings guided replies ("Add to the current reply"), suggested next prompts, agent questions UI, chat tabs restored, SSH/WSL/Docker MCP support, and more.

---

## 5. Using Winc as a Lightweight IDE + CLI Agent Harness

Two complementary tracks:

### Track A — `winc.agent` panel (review-first, ACP)

Best when you want structured diffs, per-file accept/reject, permission prompts, model switching, and chat history for **existing agents** (Claude Code, Codex, OpenCode, Pi, Antigravity, Copilot, Grok). Your agent CLI's own login/config is reused; adapter packages are cached under `~/.cache/winc-agent/agents`.

### Track B — CLI agents in split terminals (free-form)

Use the integrated terminal for interactive/autonomous CLI sessions and tests:

- Toggle terminal with the default VS Code keymap binding (`Ctrl+` `` ` ``); split right/down; drag files/selections from the file tree or Git view into a terminal to insert quoted paths (per Winc docs/UI).
- Recommended layout: editor left, agent panel right for reviewed changes, terminal split at bottom-right for long-running commands/tests.
- Terminal shell integration is installed (`~/Library/Application Support/winc/shell/bash/winc.bash`, OSC 133 + OSC 7), giving command/exit-code/CWD tracking.
- Git panel: continuous diffs, stage/commit, branches/worktrees (use one worktree per agent task for isolation).

### Local launcher plugins (optional toolbar buttons)

Two local practice variants exist, and **only one should be enabled at a time** to avoid duplicate toolbar buttons:

- `ai-launchers/plugin.json` — **enabled**; one unified plugin with Codex, Claude Code, and OpenCode buttons. Uses `["deepseek", "default", "openrouter"]` for the Codex profile and runs `${setting:codexBinary} --profile ${input:profile}`.
- `codex-launcher/plugin.json` — **disabled**; the per-agent example with a single Codex button and the same profile choices. Enable it only if you turn `ai-launchers` off.
- Neither plugin registers any keyboard shortcut. They only add toolbar buttons (Codex / Claude / OpenCode for `ai-launchers`; Codex for `codex-launcher`). Their only permission is `process`; commands use `"cwd": "."` and `"in": "terminal"`.
- They are local dev plugins (not in the registry) and validate cleanly (`winc plugin check "<path>"` → 0 errors, 0 warnings).

There is no `quick-launchers.toml` and no `ai-launchers` registry plugin.

Step-by-step build tutorial for these practice plugins: **`winc_plugin_agent_harness.md`** (kept separate from this master reference).

---

## 6. Plugins: Manifest, Registry, Authoring (verified)

### 6.1 Directory layout (installed/local plugin)

```text
~/Library/Application Support/winc/plugins/<plugin-id>/
├── plugin.json     # manifest, UTF-8 JSON, unique keys
├── README.md       # non-empty UTF-8
└── LICENSE         # non-empty UTF-8, matches manifest license
```

Optional: `CHANGELOG.md`, `locales/*.json`, `icons/`, `.winc-bin/` (code plugin binary), source files for code plugins.

### 6.2 `plugin.json` required top-level fields

- `manifestVersion: 1`
- `type`: `"declarative"` (features under `contributes`, no top-level `main`) or `"code"` (requires `main`)
- `id`: at least two dot-separated lowercase segments (`winc.*` reserved for official)
- `name`, `version` (SemVer), `winc` (comma-separated constraints like `">=0.4.0"` or `">=0.2.713"`), `license`
- Optional: `description`, `permissions`, `platforms`, `requires` (objects with `program`, `message`, `url`), `categories`, `contributes`, `main`, `$schema`

### 6.3 Declarative contributions (validated locally)

Declarative plugins contribute `settings`, `inputs`, `commands`, `buttons`, `menus`, `keybindings`, etc. Local validation rules that actually triggered warnings previously:

- `settings`/`inputs` use `key`, not `id`; `inputs` use `title`, not `prompt`.
- Command `id` must not contain `.`; command output `in` is required (`"in": "terminal"`, `"in": "background"`, …).
- With `permissions: ["process"]` only, commands are single program calls (`command` + `args`); omit `shell: true`.
- `requires` entries are objects, not strings.
- Use `"cwd": "."` instead of `${workspaceFolder}`.
- `buttons` keys: `command`, `where` (`"toolbar"`), `title`, `icon`, `when`.

### 6.4 Code plugins

- Manifest sets `main.command` per OS (e.g. `${plugin:dir}/.winc-bin/winc-agent`) and `main.binaries` keyed **`macos-arm64`, `macos-x64`, `linux-arm64`, `linux-x64`, `windows-arm64`, `windows-x64`** (six targets; includes Windows ARM64).
- Code plugins run as processes speaking a JSON-RPC-style plugin protocol (`winc/initialize`, requests/notifications).
- Permissions: `"process"`, `"edit"`, `"terminals"`, `"file"`, or scoped objects like `{"kind":"file","scope":"all"}`, `{"kind":"process","command":"pandoc"}`, `{"kind":"codeActivation","signature":"..."}`.

### 6.5 Registry & installation

- Plugin registry: `DEEIX-AI/winc-registry`. App fetches `index.json` from `https://api.winc.si/plugins/v1/index.json` or `https://raw.githubusercontent.com/DEEIX-AI/winc-registry/main/index.json`.
- `index.json` is JSON with `schemaVersion`, `registryCommit`, `publishedAt`, `tool`, `plugins[]` (fields: `id`, `names`, `descriptions`, `version`, `kind`, `categories`, `permissions`, `platforms`, `winc`, `source`, `download`, `detailSha256`, `registrationSha256`, `status`).
- `plugins/<id>.toml` in the registry is only a **registration pin**, e.g. `winc.agent.toml`:
  ```toml
  repository = "DEEIX-AI/winc-plugins"
  path = "plugins/agent"
  version = "1.7.0"
  commit = "947206deb4ec1c16875076081e8ed1634a0adf95"
  ```
  It is not the plugin manifest; the real manifest is `plugin.json` inside the pinned repo directory.
- Install/update/uninstall plugins through **Settings → Plugins** in Winc. For local development: **Settings → Plugins → Add Plugin → Load Development Plugin**, or keep the plugin folder under `.../winc/plugins/` and run `winc plugin check`.
- There is no `winc plugins install <id>@<ver>`, `winc plugins add --git`, `winc plugins add --archive`, `winc plugins link`, or `winc plugins disable` command.

### 6.6 Official plugin sources

- `DEEIX-AI/winc-plugins`: monorepo with `plugins/agent` (`winc.agent`), `plugins/markdown-export`, `plugins/ipynb`, etc.
- Plugin binaries are `.zip` archives on GitHub release tags like `native-v1.1.9` (for agent 1.7.0), with `sha256` and `size` in `plugin.json`.
- Installed `winc.agent` 1.3.0 stores its native binary at `.../plugins/winc.agent/.winc-bin/winc-agent` (x86_64 Mach-O). Its `.sha256` file stores the manifest archive digest (`27b4105…1f6ed2`); the unpacked executable itself hashes differently (`88614885…81146c`), so don't expect `shasum -a 256` on the executable to equal `.sha256` (that file mirrors the release archive digest).
- Old-guide checksum `e3b0c442…b855` is the SHA-256 of an empty string — wrong.

---

## 7. Security & Secrets Notes for This Machine

- `winc.agent` has `file` scope `all`, `edit`, `terminals`, `process` approved. Agents run commands under your user account; only connect agents/CLIs you trust. Plugin README states the agent's file reads/writes are limited to the workspace folder, but the permission itself is broad (needed for SSH terminals starting in the plugin folder).
- The plugin never stores API keys. It reads single-key files chosen in its settings and passes env vars to the respective agent process. Do not put keys in `config.json` or plugin JSON.
- **Action item:** `~/dev/ai/winc/codex.env` contains a plaintext `OPENROUTER_API_KEY` value under the name `CODEX_API_KEY`, is not referenced by any shell profile, and duplicates secrets from `~/.config/secrets/ai.env`. Delete it or move the value into `~/.config/secrets/ai.env` (already sourced from `~/.bashrc`), and consider rotating the exposed key. `~/.bashrc` also exports `OPENROUTER_API_KEY` directly.
- `~/.config/secrets/ai.env` is mode `0600` and exports `CODEX_API_KEY`, `OPENROUTER_API_KEY`, `TAVILY_API_KEY` (values not shown here).
- Session data (`state.json`, cached agent sessions) can contain prompts and paths; `~/.cache/winc-agent/agents` stores downloaded npm programs.

---

## 8. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `winc: command not found` | Use `/Applications/winc.app/Contents/MacOS/winc` or install shell command from Winc; `PATH` additions in `~/.bashrc` are not read by Dock launches |
| Agent fails to start with "command not found" after Dock launch | Start Winc from terminal (`winc .`) or use a wrapper script in `~/.winc/`; ensure required adapter exists in `~/.cache/winc-agent/agents/` |
| `codex --profile deepseek` fails / wrong model | Real profile file is `~/.codex/deepseek.config.toml`; use `codex --profile deepseek` (old `deekseek` spelling was renamed) |
| `winc.agent` panel missing | Plugin must be enabled in `config.json` → `plugins.active` and approved in `state.json`; check Settings → Plugins; restart/open a folder |
| Agent can't use API billing | Configure key-file setting in `winc.agent` (single line key file) or sign in via agent's own terminal method |
| MCP server not working | Check `~/.config/winc-agent/mcp.json`; view MCP servers in panel; changes apply to new chats, use **Reconnect** on the open chat |
| Plugin validation error | Run `winc plugin check "<plugin folder>"`; see §6.3 rules; check `plugin.json` `winc` constraint against app `0.4.0` |
| Need to update `winc.agent` | Settings → Plugins → update to 1.7.0 (known to be available in `state.json` pluginUpdates) |

---

## 9. Corrections to Older Guides in This Folder

- `winc_master_guide_v2.md`: paths (`~/.config/winc/config.toml`, `plugins/<id>.toml`, `.winc/tasks.toml`, `quick-launchers.toml`), TOML schemas, `winc plugins ...` CLI commands, keybinding tables (`Alt+A`, `Ctrl+Space` launcher), agent palette commands, OpenRouter `winc.agent.toml` config, and checksum example are not real.
- `winc_master_guide_updated.md`: mostly aligned with the real app (JSON config, macOS plugin path, `winc` flags, validated declarative `plugin.json` rules, `.winc/config.json`, `winc plugin pack`). Treat its component table and remote/SSH details as conceptual unless checked against your build; its `.winc/run.json` fragment and section 6 (`terminal.buttonBar`) are proposals/claims not verified here. Its launcher profile example uses the real `deepseek` spelling.
- `winc_plugin_agent_harness.md`: matches the installed `ai-launchers` plugin and macOS path; the plugin validates with 0 errors / 0 warnings. Its `deepseek` profile choice matches `~/.codex/deepseek.config.toml`; its note about `nvm` wrappers still applies in spirit (here PATH is `~/.local/bin`/`~/.opencode/bin`/`~/.hermes/node/bin` instead of nvm).
