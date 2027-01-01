# How to Create an Agent Harness Plugin for Winc (macOS)

A hands-on guide to building, configuring, and validating a declarative **AI agent harness plugin** for **Winc** (tested on **Winc 0.4.0**, **macOS 15**). The plugin adds one-click toolbar buttons that launch CLI coding agents such as **Codex**, **Claude Code**, and **OpenCode** inside Winc's integrated terminal.

> **Companion guide:** For the full reference on Winc configuration, the official `winc.agent` ACP panel, MCP servers, and ACP-vs-TUI behavior, see the **Winc Master Guide** (link added after publication). This tutorial stays focused on building a declarative launcher plugin from scratch.
>
> **One launcher at a time:** This tutorial builds the unified `ai-launchers` plugin (one plugin for Codex, Claude Code, and OpenCode). A per-agent variant (`codex-launcher`) is covered in section 6. Keep only one launcher plugin enabled so duplicate Codex toolbar buttons do not appear.
>
> **Why a launcher instead of `winc.agent`?** Launchers open the agent's real CLI in Winc's integrated terminal, preserving the **full TUI experience** (TUI-local commands such as OpenCode's `/models`, pickers, keybindings). The official `winc.agent` is an ACP client with its own chat panel: it adds reviewed diffs, Keep/Reject and permission cards, but does not reproduce the CLI's TUI.

## 1. Plugin Folder Structure

Create a folder under Winc's global plugins directory. On macOS, always quote the space in `Application Support`:

```shell
mkdir -p "$HOME/Library/Application Support/winc/plugins/ai-launchers"
cd "$HOME/Library/Application Support/winc/plugins/ai-launchers"
```

*(Tip: In Finder or Winc's file picker, press **⌘ + Shift + G** and paste `~/Library/Application Support/winc/plugins` to jump directly into the hidden `~/Library` folder.)*

Global plugin directory locations:

| OS | Path |
| --- | --- |
| macOS | `~/Library/Application Support/winc/plugins/<plugin-id>/` |
| Linux | `$XDG_CONFIG_HOME/winc/plugins/<plugin-id>/` (default `~/.config/winc/plugins/<plugin-id>/`) |
| Windows | `%APPDATA%\winc\plugins\<plugin-id>\` |

Every installable Winc v1 plugin folder contains three non-empty UTF-8 files:

- `plugin.json` — declarative manifest defining settings, inputs, commands, and toolbar buttons
- `README.md` — description and setup instructions shown in **Settings → Plugins**
- `LICENSE` — license text matching the `"license"` field in `plugin.json`

A declarative plugin only wakes up when the user invokes one of its contributions; it does not ship or run arbitrary background code.

## 2. Validated `plugin.json` Schema Rules

Winc's built-in validator enforces these v1 declarative rules:

| Field / Section | Rule |
| --- | --- |
| **Top-level** | Include `"manifestVersion": 1`, `"type": "declarative"`, `"winc": ">=0.1.0"`, `"id"`, `"name"`, `"version"`, `"license"`, and `"permissions": ["process"]`. The schema requires `id`, `name`, `version`, `winc`, `manifestVersion`, `type`, and `license`; `permissions` is what lets your commands start programs. **Do not** include `"author"`. |
| **`settings` & `inputs`** | Use `"key"` (not `"id"`). In `inputs`, use `"title"` (not `"prompt"`). |
| **`commands`** | • `id` **cannot contain `.`** — use hyphens (e.g. `ai-launchers-codex`).<br>• Use `"in": "terminal"` (not `"output": "terminal"`).<br>• Omit `"shell": true` — with `"permissions": ["process"]` a command must be a single program call with `args`.<br>• Omit string entries in `"requires"` (`requires` expects objects).<br>• Use `"cwd": "."` instead of `"${workspaceFolder}"`, which can pass through unexpanded on macOS and fail with `os error 2`. |
| **`buttons`** | Allowed keys are `command`, `where`, `title`, `icon`, `when`. Use `"where": "toolbar"` and `"title"` (not `id`, `label`, `location`, or `tooltip`). |

## 3. Create the Three Plugin Files

### `plugin.json`

Putting multiple agents into one unified `ai-launchers` plugin lets you enable it and grant the `process` permission once while configuring every binary path in a single Settings page:

```json
{
  "$schema": "https://winc.si/schema/plugin.schema.json",
  "manifestVersion": 1,
  "type": "declarative",
  "winc": ">=0.1.0",
  "id": "ai-launchers",
  "name": "AI Agent Launchers",
  "version": "0.1.0",
  "description": "Adds toolbar buttons to launch Codex CLI, Claude Code, and OpenCode in the integrated terminal.",
  "license": "MIT",
  "permissions": ["process"],
  "contributes": {
    "settings": [
      {
        "key": "codexBinary",
        "type": "string",
        "title": "Codex binary path",
        "default": "codex"
      },
      {
        "key": "codexDefaultProfile",
        "type": "choice",
        "title": "Codex default profile",
        "options": ["default", "openrouter"],
        "default": "openrouter"
      },
      {
        "key": "claudeBinary",
        "type": "string",
        "title": "Claude binary path",
        "default": "claude"
      },
      {
        "key": "opencodeBinary",
        "type": "string",
        "title": "OpenCode binary path",
        "default": "opencode"
      }
    ],
    "inputs": [
      {
        "key": "codexProfile",
        "type": "choice",
        "title": "Select Codex profile",
        "options": ["default", "openrouter"],
        "default": "${setting:codexDefaultProfile}"
      }
    ],
    "commands": [
      {
        "id": "ai-launchers-codex",
        "title": "Run Codex CLI",
        "command": "${setting:codexBinary}",
        "args": ["--profile", "${input:codexProfile}"],
        "cwd": ".",
        "in": "terminal",
        "env": { "TERM": "xterm-256color" }
      },
      {
        "id": "ai-launchers-claude",
        "title": "Run Claude Code",
        "command": "${setting:claudeBinary}",
        "args": [],
        "cwd": ".",
        "in": "terminal",
        "env": { "TERM": "xterm-256color" }
      },
      {
        "id": "ai-launchers-opencode",
        "title": "Run OpenCode",
        "command": "${setting:opencodeBinary}",
        "args": [],
        "cwd": ".",
        "in": "terminal",
        "env": { "TERM": "xterm-256color" }
      }
    ],
    "buttons": [
      {
        "command": "ai-launchers-codex",
        "title": "Codex",
        "where": "toolbar"
      },
      {
        "command": "ai-launchers-claude",
        "title": "Claude",
        "where": "toolbar"
      },
      {
        "command": "ai-launchers-opencode",
        "title": "OpenCode",
        "where": "toolbar"
      }
    ]
  }
}
```

The `openrouter` profile name above must match a real profile file in your Codex config (`~/.codex/openrouter.config.toml`, loaded by `codex --profile openrouter`). The `default` profile reads the base `~/.codex/config.toml` and needs no file; a missing profile file is silently ignored and falls back to the base config. Adjust the profile names to the ones you actually use.

### `README.md`

```markdown
# AI Agent Launchers

Declarative Winc plugin that adds **Codex**, **Claude**, and **OpenCode** toolbar buttons to launch CLI coding agents in the integrated terminal.

## Setup

1. Place this folder in Winc's plugins folder (or use **Settings → Plugins → Add Plugin → Load Development Plugin** for a folder outside it).
2. Open **Settings → Plugins → Installed**, turn on **AI Agent Launchers**, and approve the `process` permission.
3. On macOS GUI launches, if an agent is installed with `nvm` or another version manager, set its binary path in plugin settings to a wrapper script that sets up `PATH` (see the main guide).
```

### `LICENSE`

Save a standard MIT license in the same folder, e.g.:

```text
MIT License

Copyright (c) <year> <your name>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 4. Handle macOS GUI `PATH` (Wrapper Script Pattern)

When Winc is launched from Finder or the Dock, it does not inherit your interactive shell's `PATH`. If a CLI agent fails with `command not found`, create a wrapper script that prepares `PATH` and then `exec`s the agent.

Example for `codex`:

```shell
mkdir -p ~/.winc
cat > ~/.winc/run-codex.sh <<'EOF'
#!/usr/bin/env bash
# nvm-managed Node CLIs:
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
# Or prepend custom bin directories instead of using nvm:
# export PATH="$HOME/.local/bin:$HOME/.opencode/bin:$HOME/.hermes/node/bin:$PATH"
exec codex "$@"
EOF
chmod +x ~/.winc/run-codex.sh
```

Then in Winc open **Settings → Plugins → Installed → AI Agent Launchers → Settings** and set **Codex binary path** to the full absolute path (for example `/Users/<you>/.winc/run-codex.sh`).

Repeat with `exec claude "$@"` or `exec opencode "$@"` for any other agent.

Alternative: start Winc from a shell that already has your full `PATH` by running `winc .` from the project folder.

## 5. Load, Enable & Extend

1. **Load:** A folder placed in Winc's plugins directory (`~/Library/Application Support/winc/plugins/ai-launchers` on macOS) is loaded automatically as an installed plugin. Restart Winc (or reload plugins), then open **Settings → Plugins → Installed**. Use **Add Plugin → Load Development Plugin** only for a folder kept outside the plugins directory — selecting a folder inside it reports that it is already loaded as an installed plugin.
2. **Validate & enable:** Run the validator, then confirm there are zero yellow warning triangles in the **Overview** tab, turn on **AI Agent Launchers**, and approve the `process` permission:

   ```shell
   winc plugin check "$HOME/Library/Application Support/winc/plugins/ai-launchers"
   ```

   A clean manifest prints `0 errors, 0 warnings`.
3. **Run:** Click **Codex**, **Claude**, or **OpenCode** on the plugin toolbar directly below the editor tabs. You can bind shortcuts in **Settings → Shortcuts**.
4. **Add another agent:** Duplicate one entry in `settings`, `commands`, and `buttons` inside `plugin.json` using a new hyphenated command ID (for example `ai-launchers-kiro` or `ai-launchers-dsh`), save, and reload the plugin.

If `winc` is not on your `PATH`, call the app binary directly: `/Applications/winc.app/Contents/MacOS/winc plugin check ...`.

## 6. Per-Agent Variant: `codex-launcher`

The unified `ai-launchers` plugin scales to several agents in one manifest. The per-agent variant `codex-launcher` repeats the same pattern for **Codex only** — useful as a minimal first plugin or when you want each agent in its own separate plugin.

Folder: `~/Library/Application Support/winc/plugins/codex-launcher/` (same global plugins directory, with its own `README.md` and `LICENSE`).

```json
{
  "$schema": "https://winc.si/schema/plugin.schema.json",
  "manifestVersion": 1,
  "type": "declarative",
  "winc": ">=0.1.0",
  "id": "codex-launcher",
  "name": "Codex Launcher",
  "version": "0.1.0",
  "description": "Adds a toolbar button and profile selector prompt to launch the Codex CLI in the integrated terminal.",
  "license": "MIT",
  "permissions": ["process"],
  "contributes": {
    "settings": [
      {
        "key": "codexBinary",
        "type": "string",
        "title": "Codex binary path",
        "default": "codex"
      },
      {
        "key": "defaultProfile",
        "type": "choice",
        "title": "Default profile",
        "options": ["default", "openrouter"],
        "default": "openrouter"
      }
    ],
    "inputs": [
      {
        "key": "profile",
        "type": "choice",
        "title": "Select Codex profile",
        "options": ["default", "openrouter"],
        "default": "${setting:defaultProfile}"
      }
    ],
    "commands": [
      {
        "id": "codex-launcher-run",
        "title": "Run Codex CLI",
        "command": "${setting:codexBinary}",
        "args": ["--profile", "${input:profile}"],
        "cwd": ".",
        "in": "terminal",
        "env": { "TERM": "xterm-256color" }
      }
    ],
    "buttons": [
      {
        "command": "codex-launcher-run",
        "title": "Codex",
        "where": "toolbar"
      }
    ]
  }
}
```

Differences from `ai-launchers`:

- One `settings` entry per binary and one `inputs` entry for the profile selector, but only a single command (`codex-launcher-run`) and single **Codex** toolbar button.
- Command IDs are globally unique across plugins, so choose an ID that does not collide (e.g. `codex-launcher-run` vs `ai-launchers-codex`).
- Enable **either** `ai-launchers` **or** `codex-launcher`, not both.

## 7. Troubleshooting Quick Reference

- **`missing required field "winc"`** → Add `"winc": ">=0.1.0"` at top level.
- **`unknown key "author"` / `"id"` / `"label"`** → Remove `"author"`; rename `id` → `key` in `settings`/`inputs`; rename `prompt` → `title` in `inputs`; use `command`, `where`, `title` in `buttons`.
- **`command and dialog ids can't contain "."`** → Replace dots with hyphens.
- **`missing required field "in"`** → Use `"in": "terminal"` instead of `"output": "terminal"`.
- **`"requires[1]" must be an object`** → Remove `"requires": ["process"]` from `commands`.
- **`"command" isn't a single program call`** → Remove `"shell": true` from `commands` and keep `"permissions": ["process"]` at top level.
- **`Couldn't start "/bin/bash": ... os error 2`** → Change `"cwd": "${workspaceFolder}"` to `"cwd": "."`.
- **`codex: command not found` on GUI launch** → Set the agent's binary path setting to an executable wrapper script that sets `PATH`.
- **Unexpected model** → The `options` and `default` values in `settings` and `inputs` must match the actual profile file names in `~/.codex/<profile>.config.toml`. A missing profile file is silently ignored and falls back to the base config (`default`).
