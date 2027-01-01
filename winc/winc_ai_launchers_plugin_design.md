# AI Agent Launchers — Winc Plugin Design

https://github.com/robertluwang/winc-plugins

## Why this plugin

Winc has two existing agent-related plugins, but both have limitations:

| Plugin | Limitation |
| --- | --- |
| `winc.agent` | Uses ACP (Agent Chat Protocol) — no TUI integration. Agents run as chat panels, not in the integrated terminal. |
| `dongge2003.winc-quick-agent` | Supports multiple agents but always uses each agent's default profile. No way to switch Codex profiles (`default` vs `openrouter`) or Grok profiles (`xai` vs `openrouter`) at launch time. |

The **AI Agent Launchers** plugin solves both problems:
- Launches every agent in Winc's **integrated terminal** as a full TUI.
- Supports **per-launch profile selection** for Codex and Grok in the dialog.
- Keeps all agents accessible from a single **Agents** toolbar button (Winc limits each toolbar bar to 4 plugin buttons).

---

## Screenshots

<p align="center">
  <img src="https://raw.githubusercontent.com/robertluwang/winc-plugins/main/plugins/ai-launchers/screenshots/agents-dialog.jpg" alt="AI Agent Launchers dialog" width="480">
  <br>
  <em>Dialog with Codex/Grok profile selectors and agent Run buttons</em>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/robertluwang/winc-plugins/main/plugins/ai-launchers/screenshots/agents-running.jpg" alt="Agent terminals running in Winc" width="480">
  <br>
  <em>Agents running in Winc's integrated terminal tabs</em>
</p>

## How it works

The plugin is **declarative** (no code, just a `plugin.json` manifest). It contributes:

1. One **Agents** toolbar button → opens a dialog.
2. A **dialog** with profile selectors at the top and **Run** buttons for each agent.
3. **8 commands** — one per agent — running in the integrated terminal.
4. **2 shell wrapper scripts** (`scripts/run-agent.sh`, `scripts/grok-launcher.sh`) that extend `PATH` and set up environment for agents.

### Architecture

```
Winc toolbar button
    │
    ▼
Dialog: AI Agent Launchers
    │
    ├── Profile selectors: Codex (default|openrouter), Grok (xai|openrouter)
    │
    └── 8 Run buttons
        ├── Codex          → scripts/run-agent.sh codex --profile <profile>
        ├── Claude Code    → scripts/run-agent.sh claude
        ├── OpenCode       → scripts/run-agent.sh opencode
        ├── Pi             → scripts/run-agent.sh pi
        ├── GitHub Copilot → scripts/run-agent.sh copilot --disable-builtin-mcps --deny-url '*'
        ├── Antigravity    → scripts/run-agent.sh agy
        ├── Grok Build     → scripts/grok-launcher.sh grok <profile>
        └── DSH            → scripts/run-agent.sh dsh --profile <dshDefaultProfile>
```

### Dialog behavior

- Choosing a profile value and clicking **Run** applies that profile to the matching agent.
- Agents without profile selectors (Claude, OpenCode, Pi, Copilot, Antigravity, DSH) ignore the profile fields and run with their defaults.
- Clicking **Run** closes the dialog and opens a terminal tab with the agent running.
- Winc remembers non-default profile choices **per project** — reopening the dialog shows your last selection.

---

## Supported agents

| Agent | Binary | Arguments |
| --- | --- | --- |
| **Codex CLI** | `codex` | `--profile <codexProfile>` (dialog: `default` or `openrouter`) |
| **Claude Code** | `claude` | None |
| **OpenCode** | `opencode` | None |
| **Pi** | `pi` | None; uses Pi's own configured defaults |
| **GitHub Copilot** | `copilot` | `--disable-builtin-mcps --deny-url '*'` |
| **Antigravity** | `agy` | None |
| **Grok Build** | `grok` | Uses `GROK_HOME` profile (`~/.grok` or `~/.grok-openrouter`) |
| **DSH** | `dsh` | `--profile <dshDefaultProfile>` (default `pi-tui`) |

### Profiles

**Codex:**
- `default` → `~/.codex/config.toml`
- `openrouter` → `~/.codex/openrouter.config.toml` (launched as `codex --profile openrouter`)

Codex looks up profile files by name: `codex --profile openrouter` reads `~/.codex/openrouter.config.toml`. If the file is missing, Codex silently falls back to the base config.

**Grok Build:**
- `xai` → `GROK_HOME=$HOME/.grok`
- `openrouter` → `GROK_HOME=$HOME/.grok-openrouter`

The `scripts/grok-launcher.sh` wrapper exports the matching `GROK_HOME` before starting `grok`. Each `GROK_HOME` directory contains its own `config.toml` with the provider, model, and API key settings.

**DSH:**
- The `dsh profile` setting (default `pi-tui`) is passed to `dsh --profile <name>`.
- Profile folders live under `~/.dsh/profiles/`.

### Environment and PATH

Winc launched from Finder/Dock starts with a minimal `PATH` (`/usr/bin:/bin:/usr/sbin:/sbin`). The wrapper scripts prepend common install locations so agent binaries resolve:

```
~/.local/bin
~/.opencode/bin
~/.cargo/bin
~/.bun/bin
~/.hermes/node/bin
~/.volta/bin
/opt/homebrew/bin
/usr/local/bin
~/.nvm/versions/node/*/bin
```

The wrappers do **not** read shell startup files (`~/.bashrc`, `~/.zshrc`). API key environment variables (e.g. `OPENROUTER_API_KEY`) must already be in Winc's environment or be configured through the agent's own configuration files.

---

## Settings

Open **Settings → Plugins → Installed → AI Agent Launchers → Plugin Settings**:

| Setting | Default | Description |
| --- | --- | --- |
| `Codex binary path` | `codex` | Executable name or absolute path for Codex CLI |
| `Codex default profile` | `default` | Preselected Codex profile in the dialog |
| `Claude binary path` | `claude` | Executable name or absolute path for Claude Code |
| `OpenCode binary path` | `opencode` | Executable name or absolute path for OpenCode |
| `Pi binary path` | `pi` | Executable name or absolute path for Pi |
| `GitHub Copilot binary path` | `copilot` | Executable name or absolute path for Copilot CLI |
| `Antigravity (agy) binary path` | `agy` | Executable name or absolute path for Antigravity CLI |
| `Grok Build binary path` | `grok` | Executable name or absolute path for Grok Build |
| `Grok default profile` | `xai` | Preselected Grok profile in the dialog |
| `dsh binary path` | `dsh` | Executable name or absolute path for DSH |
| `dsh profile` | `pi-tui` | Profile folder name passed to `dsh --profile` |

---

## Installation

### From the Winc Registry (once published)

**Settings → Plugins → Browse** → find **AI Agent Launchers** → Install.

### From the source repo (before publication)

Three options:

1. **Git URL** — **Settings → Plugins → Add Plugin → Install from Git URL**:
   ```
   https://github.com/robertluwang/winc-plugins.git
   ```
   Enter `plugins/ai-launchers` for **Path (optional)**.

2. **ZIP download** — **Settings → Plugins → Add Plugin → Install from ZIP**:
   ```
   https://github.com/robertluwang/winc-plugins/archive/refs/heads/main.zip
   ```

3. **Development folder** — Clone the repo, then **Settings → Plugins → Add Plugin → Load Development Plugin** and select `plugins/ai-launchers`.

After any method, enable **AI Agent Launchers** and approve the `process` permission.

### Requirements

- **Winc** v0.4.0 or later.
- **macOS or Linux** (uses POSIX shell wrappers).
- **Agent CLIs** installed locally — `codex`, `claude`, `opencode`, `pi`, `copilot`, `agy`, `grok`, `dsh`. Install only the ones you need; missing ones show an error in the terminal when launched.
- **Node.js** if using DSH (or any agent that needs `node`). The wrapper adds nvm's bin directories when available.

---

## Validation

From the repository root:

```sh
winc plugin check plugins/ai-launchers
winc plugin pack plugins/ai-launchers
```

---

## Source layout

```text
winc-plugins/
├── LICENSE
├── README.md
└── plugins/
    └── ai-launchers/
        ├── CHANGELOG.md
        ├── LICENSE
        ├── README.md
        ├── plugin.json          ← manifest
        ├── scripts/
        │   ├── run-agent.sh     ← generic PATH wrapper
        │   └── grok-launcher.sh ← GROK_HOME wrapper
```

### plugin.json structure

- **id:** `robertluwang.ai-launchers`
- **winc:** `>=0.4.0`
- **categories:** `["ai"]`
- **platforms:** `["macos", "linux"]`
- **permissions:** `["process"]`
- **contributes:**
  - `settings` — 11 settings (binary paths + default profiles)
  - `inputs` — 2 dialog input fields (Codex profile, Grok profile)
  - `commands` — 8 terminal commands, all wired through wrapper scripts
  - `dialogs` — 1 dialog with profile fields + Run buttons
  - `buttons` — 1 **Agents** toolbar button

---

## Publishing updates

1. Edit source files in `plugins/ai-launchers/`.
2. Bump `version` in `plugin.json` (SemVer).
3. Update `CHANGELOG.md`.
4. Run `winc plugin check` and `winc plugin pack` to validate.
5. Commit and push to `robertluwang/winc-plugins` `main`.
6. Update `version` and `commit` in the registry registration TOML:
   `plugins/robertluwang.ai-launchers.toml`
7. Push the registry branch to the fork and open/update the PR against `DEEIX-AI/winc-registry`.

---

## License

MIT