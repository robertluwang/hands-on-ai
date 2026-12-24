# Grok Build in VS Code — Setup Guide

This is a hands-on guide for using **Grok Build** inside VS Code on this Mac. It complements the [CLI profile setup guide](https://github.com/robertluwang/hands-on-ai/blob/main/grok/grok-build-cli-free-plan-opnerouter-deekseek.md), which sets up the CLI with two isolated profiles (`~/.grok` for the xAI free plan and `~/.grok-openrouter` for OpenRouter / DeepSeek).

Verified on **2026-12-24** against VS Code 1.151.1, Grok CLI 2.0.25, and extension versions listed below.

## 0. Decision: buttons that run the Grok CLI directly

After reviewing the available VS Code integration options, this setup uses a small **local extension** — **Grok Buttons** (`grok-buttons-vscode/`, installed as `local.grok-buttons@0.0.4`) — rather than a sidebar chat extension:

- It adds three buttons to the editor title toolbar: **xAI Free Plan**, **OpenRouter Free**, and **DeepSeek V4 Flash**.
- Each button opens a fresh VS Code terminal in the workspace folder, exports the right `GROK_HOME` in that terminal's environment, and starts the `grok` TUI (with the DeepSeek model flag where needed) once the shell is ready.
- It is a thin launcher only: 100% TUI fidelity, no ACP layer, no extra service, no telemetry, and it uses the same profiles and logins the CLI already has.

The community GUI extensions (AFK Pilot, ACP Client/Pro) and the existing terminal options are still documented below as alternatives, because the right choice depends on whether you want a chat panel or the terminal TUI.

## 1. What actually exists

There is no official xAI / SpaceXAI extension for VS Code. Grok Build ships two first-party surfaces:

- the **CLI / TUI** (`grok`)
- the **Agents Window** desktop app — a separate VS Code-based editor downloaded from `cursor.com/download`, which uses Open VSX for extensions. It is not a plugin for the VS Code you already have.

Grok's own ACP docs list **Zed, Neovim (CodeCompanion, avante.nvim), Emacs, and marimo** as compatible clients, with JetBrains "coming soon". VS Code is not on that list.

So the working options in your existing VS Code are:

| Option | Extension / ID | Version tested | What you get |
|---|---|---|---|
| **Grok Buttons** (chosen here; local) | `local.grok-buttons` (source in [`grok-buttons-vscode/`](./grok-buttons-vscode/)) | 0.0.4 | Three editor-title buttons that open the xAI, OpenRouter, or DeepSeek profile straight in a VS Code terminal. Direct CLI/TUI, no ACP layer, no telemetry. Needs VS Code 1.90+. |
| **AFK Pilot** (most complete GUI) | `PawelHuryn.grok-vscode-phuryn` | 5.1.0 | Full sidebar chat over ACP (`grok agent stdio`): permission cards with native diff preview, Grok Plan mode, model/effort picker, sessions, voice, remote control — plus Claude Code, Codex, etc. Needs VS Code 1.106+. License: FSL-1.1-MIT. |
| **ACP Pro** | `duclvz.acp-pro` | 0.4.9 | Generic ACP chat UI. Ships a default "Grok Build" entry (via `npx @xai-official/grok@latest agent stdio`). Needs VS Code 1.96+. |
| **ACP Client** | `formulahendry.acp-client` | 0.2.0 | Generic ACP chat UI. Does not preconfigure Grok; you add a custom agent. Needs VS Code 1.85+. |
| **Grok Build Launcher** | `mikesoft.vscode-grok-build-launcher` | 0.1.12 | Opens the `grok` TUI in a dedicated side terminal. No GUI chat, 100% TUI fidelity, no telemetry. Needs VS Code 1.103+. |
| **Integrated terminal** | none | — | Just run `grok` (or your `grok-or` / `grok-ds` aliases) in VS Code's terminal. |

All community extensions above are **not official xAI software**. AFK Pilot's README explicitly says it is not affiliated with or endorsed by SpaceXAI (formerly xAI). It is source-available under FSL-1.1-MIT, telemetry is on by default, and optional remote/voice features leave your machine only when you turn them on — review those before using it in sensitive repos. Grok Buttons is a local, unlisted extension built from this folder; it collects no telemetry.

## 2. State of this machine

Checked before writing:

- **VS Code**: 1.151.1 at `/Applications/Visual Studio Code.app` — new enough for every option above.
- **`code` CLI**: not on `PATH` in this shell. Use the full path:
  ```bash
  "/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code"
  ```
  or run **Shell Command: Install 'code' command in PATH** from the Command Palette once.
- **Grok CLI**: 2.0.25. `~/.local/bin/grok` → `~/.grok/bin/grok` → `agent-host`. AFK Pilot's auto-discovery checks `~/.grok/bin/grok` first, so it will find it without `grok.cliPath`.
- **Default profile** (`~/.grok`): logged in; `grok models` shows `grok-4.7` (default).
- **OpenRouter profile** (`~/.grok-openrouter`): exists; `GROK_HOME="$HOME/.grok-openrouter" grok models` shows `openrouter-free` (default, 128k context) and `deepseek-v4-flash` (1,048,576 context).
- **`OPENROUTER_API_KEY`**: exported from `~/.bashrc` on this machine. `launchctl getenv OPENROUTER_API_KEY` was empty when re-checked, so the key is available to terminals started from an interactive shell that sources `~/.bashrc`; if an OpenRouter button ever fails with 401/403, see Troubleshooting.
- **Installed extensions**: `local.grok-buttons@0.0.4` is installed in VS Code. No ACP/GUI extension is installed yet. AFK Pilot 5.1.0 was test-installed only into a throwaway extensions directory to verify the install command.
- **Shell startup** (`~/.bashrc`): the old interactive `read -p "run ssh-agent for github?"` prompt and double `ssh-agent` spawn were removed because they blocked shell startup and swallowed the command sent by the buttons. The shell now reuses one agent across terminals via `~/.ssh/ssh-agent.env` (backup of the old file: `~/.bashrc.bak-20261224-gh`).

## 3. Chosen setup: Grok Buttons (direct CLI in terminal)

Source, README, and packaged VSIX live in [`grok-buttons-vscode/`](./grok-buttons-vscode/).

### 3.1 What the buttons do

Three icons appear in the editor title toolbar (top-right of the tab bar, next to the editor actions):

| Icon | Tooltip / Command | Terminal name | Terminal environment | Command sent to the terminal |
|---|---|---|---|---|
| ✦ `$(sparkle)` | Grok: xAI Free Plan | `Grok · xAI` | `GROK_HOME=$HOME/.grok` | `grok` |
| 🌐 `$(globe)` | Grok: OpenRouter Free | `Grok · OpenRouter` | `GROK_HOME=$HOME/.grok-openrouter` | `grok` |
| ⚡ `$(zap)` | Grok: DeepSeek V4 Flash | `Grok · DeepSeek` | `GROK_HOME=$HOME/.grok-openrouter` | `grok -m deepseek-v4-flash` |

`GROK_HOME` is set as a terminal environment variable (via the terminal's `env` option), not as an inline `GROK_HOME=... grok` prefix. An inline prefix only applies to the single `grok` process, so `echo $GROK_HOME` / `env | grep GROK` in the shell would be empty; with the terminal-level variable it stays set for the whole terminal session, including child processes and after `grok` exits.

The command is sent through VS Code shell integration after the shell reports ready (after startup files finish and the first prompt appears), so startup prompts cannot swallow or split the command. If shell integration is disabled or times out, it falls back to typing the command into the terminal.

The same three actions are also available from the Command Palette under the same names. The commands set `GROK_HOME` explicitly, so they do **not** depend on the `grok-free` / `grok-or` / `grok-ds` shell aliases.

### 3.2 Install / rebuild

Already installed as `local.grok-buttons@0.0.4`. To rebuild after editing the extension:

```bash
cd /path/to/grok-buttons-vscode
npx --yes @vscode/vsce package --allow-missing-repository --out grok-buttons-0.0.4.vsix

"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" \
  --install-extension grok-buttons-0.0.4.vsix --force
```

Then run **Developer: Reload Window** in VS Code. Extension changes are only loaded on window reload, so an already-open window keeps running the old version until reloaded.

### 3.3 Where the terminals open

- Default (`"grokButtons.openIn": "editorSide"`): a **terminal editor in the rightmost editor group**, full height on the right. With a single editor group, the first click splits the editor and opens the terminal on the right; later clicks add tabs to that same right-hand group instead of creating more columns. The bottom panel is not used.
- Optional (`"grokButtons.openIn": "terminalView"`): a terminal in the **Terminal view**, wherever that view is docked — for example the right Secondary Side Bar alongside Claude Code. VS Code does not let an extension create a terminal directly into the Secondary Side Bar, so this requires moving the whole Terminal view first:
  1. Command Palette → **View: Move Panel Views To Secondary Side Bar** (or drag the TERMINAL view into the Secondary Side Bar).
  2. Set `"grokButtons.openIn": "terminalView"` in user settings.
  3. Reload the window.

  Caveat: moving the Terminal view moves all terminal tabs out of the bottom panel; current VS Code cannot show terminals in both places at once.

Put `grokButtons.openIn` in user settings — it is a UI placement preference, not a per-repo setting. To close a Grok terminal, close its terminal tab or run `exit` in the TUI.

### 3.4 Working directory and environment

- The terminal starts in the active file's workspace folder; if no file is active, the first workspace folder; if no folder is open, the home directory.
- The integrated terminal launches your shell, so `PATH` (including `~/.local/bin` where `grok` lives, via `~/.bashrc`; `~/.zshrc` has the same entry) and `OPENROUTER_API_KEY` (via `~/.bashrc`) are inherited from your shell environment.
- `GROK_HOME` is added by the extension for each terminal, so it is visible to the shell and to anything launched from that terminal. In a button terminal, `echo $GROK_HOME` should print the expected profile folder (`~/.grok` or `~/.grok-openrouter`).
- If VS Code was launched from Dock/Spotlight and the shell environment did not reach it, make sure `OPENROUTER_API_KEY` is visible to VS Code. Either launch VS Code from a shell that has the key:
  ```bash
  source ~/.zshrc
  "/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" /path/to/repo
  ```
  or, on macOS, pass it to GUI apps and fully restart VS Code:
  ```bash
  launchctl setenv OPENROUTER_API_KEY "$OPENROUTER_API_KEY"
  ```
  (Do not put the key in `.vscode/settings.json`; settings files are plain text and easy to commit.)

### 3.5 Extension settings

| Setting | Default | Notes |
|---|---|---|
| `grokButtons.openIn` | `"editorSide"` | `"editorSide"` = rightmost editor group terminal editor; `"terminalView"` = Terminal view wherever docked (see 3.3). |

## 4. Alternative: AFK Pilot (GUI sidebar)

If you want a GUI chat panel instead of the TUI, AFK Pilot is the most complete community option.

### 4.1 Install

From VS Code: **Extensions** (`Cmd+Shift+X`) → search **AFK Pilot** → publisher **PawelHuryn** → **Install**.

Or from a terminal:

```bash
"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" \
  --install-extension PawelHuryn.grok-vscode-phuryn
```

The install was verified in an isolated profile: `pawelhuryn.grok-vscode-phuryn@5.1.0` installs cleanly. Reload the window if VS Code asks.

### 4.2 Open it

Press `Cmd+;` (Windows/Linux: `Ctrl+;`), or run **AFK Pilot: Open** from the Command Palette. It opens in the Secondary Side Bar by default. Use the editor's **Move View** controls if you want it on the left.

Before anything runs, the workspace must be **trusted**: AFK Pilot stays disabled in Restricted Mode. Accept the trust prompt (or **Manage → Trust**) for the folder you are working in.

### 4.3 Connect the default xAI profile (do nothing)

With no workspace override, AFK Pilot runs the `grok` it discovers with your normal environment, so Grok Build uses `~/.grok` and your existing login.

1. Open the AFK Pilot panel and choose **Grok Build** when asked which agent to connect (or go to **Settings → Providers → Grok Build**).
2. Because `grok` is already installed and logged in, the onboarding's install/sign-in step should be unnecessary. If AFK Pilot offers a CLI update, that is its normal in-place updater; skip it if you pin CLI versions.
3. The model pill should show **Grok 4.7**. If it does, you are done.

If Grok is not found, see Troubleshooting for `grok.cliPath`.

### 4.4 Use the OpenRouter / DeepSeek profile in a workspace

AFK Pilot has a VS Code-only, per-window setting, `grok.homeDirectory`. It must be set in **workspace settings** and is latched when the extension activates.

Create or edit `<repo>/.vscode/settings.json`:

```json
{
  "grok.homeDirectory": "~/.grok-openrouter"
}
```

Then:

1. Make sure the folder is trusted (workspace settings are ignored until then, and the extension is disabled while untrusted).
2. Run **Developer: Reload Window** — changing `grok.homeDirectory` requires a reload because the value is read at activation.
3. Open AFK Pilot and connect/sign in to Grok Build for that folder if prompted. AFK Pilot runs the CLI with `GROK_HOME` pointing at that folder (and passes `--no-leader` while isolated); it does not copy or merge config — the CLI reads `~/.grok-openrouter/config.toml` itself.
4. Open the model pill. It should list **OpenRouter Free** and **DeepSeek V4 Flash** — the same models the CLI advertises over ACP for that home (verified via `session/new`: default `openrouter-free`, plus `deepseek-v4-flash`).

What `grok.homeDirectory` accepts and does:

- Absolute path, or `~/...` (expanded); anything else is ignored with a warning.
- Empty (default) keeps the inherited `GROK_HOME` or `~/.grok`.
- Applies to Grok and to terminals the extension opens while isolated; it is scoped per VS Code window, so one repo can use xAI and another OpenRouter.
- It is **not** a user-setting override for the CLI outside that VS Code window; your aliases in the shell are unaffected.

**Important — `OPENROUTER_API_KEY` must reach the VS Code process.** The OpenRouter models use `env_key = "OPENROUTER_API_KEY"`. AFK Pilot passes its own environment to `grok` and auto-loads workspace `.env` values, but only for this allowlist: `XAI_API_KEY`, `GROK_CODE_XAI_API_KEY`, `GROK_VOICE_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_API_KEY`. `OPENROUTER_API_KEY` is **not** in that list. Launch VS Code from a shell that has the key, or `launchctl setenv` and restart, as in 3.4.

**Don't confuse AFK Pilot's "DeepSeek" provider with your OpenRouter DeepSeek model.** AFK Pilot lists its own DeepSeek harness as a separate agent: it installs a pinned `dsh` runtime and stores a DeepSeek API key in its own secure storage. That is unrelated to `~/.grok-openrouter/config.toml`, `OPENROUTER_API_KEY`, or the `deepseek-v4-flash` model entry above.

### 4.5 Suggested settings

Put machine-wide preferences in user settings and only `grok.homeDirectory` in the repo's `.vscode/settings.json`:

| Setting | Default | Notes |
|---|---|---|
| `grok.cliPath` | `""` | Leave empty when `grok` is on `PATH`. Set to `~/.local/bin/grok` only if discovery fails. |
| `grok.homeDirectory` | `""` | Workspace-only override described above; requires reload. |
| `grok.defaultModel` | `""` | Empty uses the CLI's default. For an OpenRouter workspace you can set `"deepseek-v4-flash"`; if the model is unavailable for a session it silently falls back to the CLI default. |
| `grok.defaultMode` | `""` | Grok starts in **Auto accept** on new installs and **Agent** on existing installs (unless you pick another mode in the UI). New installs auto-approve tools — change this if you want to approve each action. |
| `grok.defaultEffort` | `""` | Reasoning effort passed to `grok agent stdio` (`none` … `xhigh`); optional. |
| `grok.showThinking` | `false` | Show reasoning traces; optional. |
| `grok.telemetry.enabled` | `true` | Anonymous usage telemetry (no message content, code, or paths). Set `false` to opt out; VS Code's global `telemetry.telemetryLevel` is honored too. |

AFK Pilot also offers Remote Control (`afkpilot.com`), voice dictation, and its own worktree/project panels. None are required for basic VS Code use; skip signing in to those unless you want them.

## 5. Alternative: generic ACP clients

Both clients talk ACP to `grok agent stdio`. Prefer pointing `command` at your installed binary; the shipped defaults use `npx @xai-official/grok@latest`, which downloads and runs a separate npm build instead of your existing CLI and login/profile.

### 5.1 ACP Client (`formulahendry.acp-client`)

ACP Client has no built-in Grok entry. Add entries under `acp.agents` in settings (this setting holds the whole agent map, so include any other agents you want to keep):

```json
{
  "acp.agents": {
    "Grok Build (xAI)": {
      "command": "grok",
      "args": ["agent", "--no-leader", "stdio"],
      "env": {}
    },
    "Grok Build (OpenRouter)": {
      "command": "grok",
      "args": ["agent", "--no-leader", "stdio"],
      "env": {
        "GROK_HOME": "$HOME/.grok-openrouter"
      }
    }
  },
  "acp.defaultWorkingDirectory": "",
  "acp.autoApprovePermissions": "ask"
}
```

`OPENROUTER_API_KEY` is inherited from the VS Code process (launch VS Code from your shell as above); it is not put in settings. `--no-leader` forces a fresh local agent, which is what was verified against both profiles. Then open the ACP Client activity-bar icon, pick the agent, connect, and open chat (`Cmd+Shift+A` opens the chat panel). Protocol traffic is logged to the **ACP Traffic** output channel by default (`acp.logTraffic`).

### 5.2 ACP Pro (`duclvz.acp-pro`)

ACP Pro ships a Grok Build entry, but it is the `npx` form. Edit `acpPro.agents` and replace the Grok entry's command/args with your local binary:

```json
{
  "name": "Grok Build",
  "command": "grok",
  "args": ["agent", "--no-leader", "stdio"],
  "env": {}
}
```

For OpenRouter, either add a second entry with `"GROK_HOME": "$HOME/.grok-openrouter"` in `env`, or just use AFK Pilot's per-workspace `grok.homeDirectory`.

These clients are lighter than AFK Pilot but also less Grok-aware: they lack AFK Pilot's plan-mode gate and its diff/permission-card workflow, and model/effort handling depends on how completely each client implements current ACP session config options.

## 6. Alternative: other terminal options

Grok Buttons already covers the one-click TUI use case; these are the manual or existing-extension equivalents.

- **Integrated terminal**: `Cmd+`` → run `grok` (default xAI profile), `grok-or` (OpenRouter default), or `grok-ds` (DeepSeek). The aliases from the CLI guide work normally in an interactive terminal.
- **Grok Build Launcher** (`mikesoft.vscode-grok-build-launcher`): install it and run its command to open `grok` in a dedicated side terminal next to the editor. Its only meaningful setting is `grokBuildLauncher.cliCommand` (default `grok`, machine-level scope only — workspace values are ignored), which you can point at an absolute path. It always runs plain `grok`, so for OpenRouter create a tiny wrapper script and point `cliCommand` at it:
  ```sh
  #!/bin/sh
  # ~/bin/grok-or
  export GROK_HOME="$HOME/.grok-openrouter"
  exec "$HOME/.local/bin/grok" "$@"
  ```
  ```bash
  chmod +x ~/bin/grok-or
  ```
  The launcher collects no telemetry.
- Another community option is `SergeyOhanyan.grok-build` ("Grok Build for Cursor and VSCode", v1.0.10), a full ACP sidebar. It is the same category as AFK Pilot but smaller and less reviewed; prefer AFK Pilot unless you specifically need it.

## 7. Verification checklist

Run these in a terminal:

```bash
grok --version                                  # expect 2.0.25 or newer
grok models                                     # expect grok-4.7 (default)
GROK_HOME="$HOME/.grok-openrouter" grok models  # expect openrouter-free, deepseek-v4-flash
```

Then in VS Code:

1. **Grok Buttons**: three icons (sparkle, globe, zap) appear at the top-right of the editor title bar. Click each one in turn:
   - ✦ opens a terminal named `Grok · xAI` in the rightmost editor group and starts the TUI with the xAI profile; the model should be Grok 4.7.
   - 🌐 opens `Grok · OpenRouter`; the model should be OpenRouter Free.
   - ⚡ opens `Grok · DeepSeek`; the model should be DeepSeek V4 Flash. If it answers a prompt, the key reached the terminal.
   - In each terminal, `echo $GROK_HOME` shows the profile folder (`~/.grok` or `~/.grok-openrouter`) — the variable is part of the terminal environment, not just the `grok` command.
   - If an OpenRouter terminal returns 401/403, the VS Code process does not see `OPENROUTER_API_KEY` — see Troubleshooting.
2. **AFK Pilot** (only if you installed the alternative): **Default workspace**: the model pill shows **Grok 4.7**; send a harmless prompt (e.g. "list the top-level files"). You should see a permission card before any tool that writes or runs commands unless Auto accept is active.
3. **AFK Pilot OpenRouter workspace** (only if used): after setting `grok.homeDirectory`, trusting, and reloading, the pill shows **OpenRouter Free** and **DeepSeek V4 Flash**. Send a prompt; if you get 401/403, the VS Code process still does not see `OPENROUTER_API_KEY`.
4. Approve a proposed edit once and confirm it opens in VS Code's **native diff** before accepting (applicable to ACP-based alternatives; the TUI shows its own approval prompt).

## 8. Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Grok Buttons missing from the editor title bar | No editor tab is open, or the window has not reloaded since install/update. Run **Developer: Reload Window** and confirm Extensions shows **Grok Buttons** (`local.grok-buttons` 0.0.4) enabled. |
| Button terminal shows only `GROK_HOME=... grok` was not run / `env \| grep GROK` is empty | Fixed in 0.0.4: `GROK_HOME` is passed as the terminal's own environment variable and the command is executed via shell integration after the prompt is ready. Reload the window so VS Code loads 0.0.4, then click again; `echo $GROK_HOME` should be non-empty. |
| Button terminal stops at `run ssh-agent for github?` or shows `ROK_HOME=... command not found` | A blocking interactive prompt in `~/.bashrc` consumed the typed command during shell startup. The local `~/.bashrc` was changed to reuse an ssh-agent non-interactively via `~/.ssh/ssh-agent.env`; if you restore the old file, remove the `read -p` prompt. |
| Grok button opens the terminal in the bottom panel instead of the right side | The window is still running an older version of the extension, or `"grokButtons.openIn"` is set to `"terminalView"` (which uses whatever dock position the Terminal view has). Reload the window; the default `"editorSide"` opens a terminal editor in the rightmost editor group. |
| `grok: command not found` in a Grok terminal | The terminal's `PATH` does not include `~/.local/bin`. Check `~/.zshrc` exports it and that `~/.local/bin/grok --version` works in a fresh terminal. |
| OpenRouter button still shows xAI models / wrong profile | The button sets `GROK_HOME=$HOME/.grok-openrouter` in the terminal environment. Check `echo $GROK_HOME`, confirm `~/.grok-openrouter/config.toml` exists, and that `GROK_HOME="$HOME/.grok-openrouter" grok models` lists the OpenRouter models. |
| OpenRouter prompts fail with 401/403 or "using its own API key" | `OPENROUTER_API_KEY` is not in the VS Code terminal environment. Launch VS Code from a shell that sources the file exporting it (`~/.bashrc` on this machine), or `launchctl setenv OPENROUTER_API_KEY "$OPENROUTER_API_KEY"` and fully restart VS Code. Workspace `.env` is not forwarded for this key. OpenRouter's free model can still rate-limit even with a valid key. |
| AFK Pilot panel is empty / disabled | Workspace is in Restricted Mode. **Manage → Trust** the folder, or open a trusted folder. Extension requires VS Code 1.106+. |
| AFK Pilot: "grok not found" or connection fails immediately | Auto-discovery checks `~/.grok/bin/grok`, then `PATH`; if VS Code runs with a different `PATH`, set `"grok.cliPath": "~/.local/bin/grok"` explicitly and test that path with `--version` in a terminal. |
| AFK Pilot: edited `grok.homeDirectory`, nothing changed | Reload the window (**Developer: Reload Window**). The value is read at activation. Also confirm it is in **workspace** settings, the path is absolute or starts with `~/`, and the folder is trusted. |
| AFK Pilot OpenRouter workspace still shows Grok models | `grok.homeDirectory` was ignored (bad path), set in user settings instead of workspace settings, or the window was not reloaded. Check the AFK Pilot log/output for warnings. |
| AFK Pilot: `XAI_API_KEY` seems ignored on the default profile | If `~/.grok/auth.json` exists, the cached OAuth login shadows `XAI_API_KEY`; AFK Pilot logs a warning. Use `AFK Pilot: Log Out` / `grok logout`, then log in with the method you want — and only in the intended profile folder. |
| Plan mode is disabled / writes are still blocked after approving | Plan mode is fail-closed when the CLI is too old or its version cannot be verified. Update the CLI (`grok update`). |
| Remote SSH / WSL window | AFK Pilot runs where the workspace is remote. Install `grok` and sign in on that machine and point `grok.homeDirectory` at a folder on that machine; the setting is local to that remote. AFK Pilot's README says WSL2 + Remote-WSL works. For Grok Buttons, the extension and CLI must be installed on the remote machine (its terminal runs there). |
| Need to switch accounts | **AFK Pilot: Log Out** runs `grok logout` for the CLI used in that window, clearing that profile's credentials. To switch the whole workspace profile, change `grok.homeDirectory`, reload, and connect again. With Grok Buttons, run `GROK_HOME=<profile> grok logout` / `grok login` in a terminal. |
| `code` command not found | Use `/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code`, or install the shell command from the Command Palette. |

## 9. What about the official "Agents Window" app?

If you want guaranteed first-party Grok Build integration and do not need it inside your current VS Code install, Grok Build's **Agents Window** is a standalone desktop editor (VS Code-based, Open VSX marketplace) with Grok Build built in; see the download link in Grok's build docs (`cursor.com/download` at the time of writing). It is a separate app, not a plugin — it will not appear in VS Code's Marketplace list.

If you need your existing VS Code: **Grok Buttons** is the chosen setup here for running the Grok CLI directly in a terminal (one click per profile, TUI fidelity, no ACP layer). AFK Pilot is the most complete GUI alternative, ACP Client/Pro are lighter generic alternatives, and the manual terminal / Grok Build Launcher remain the zero-UI fallbacks.

## References

- Official Grok Build agent/ACP docs: `~/.grok/docs/user-guide/15-agent-mode.md` (compatible clients list, `grok agent stdio` flags)
- Official Grok Build Agents Window docs: `https://docs.grok.com/build/agents-window/`
- Local extension: [`grok-buttons-vscode/README.md`](./grok-buttons-vscode/README.md) · `grok-buttons-vscode/package.json` · `grok-buttons-vscode/extension.js` · `grok-buttons-vscode/grok-buttons-0.0.4.vsix`
- AFK Pilot: `https://marketplace.visualstudio.com/items?itemName=PawelHuryn.grok-vscode-phuryn` · source `https://github.com/phuryn/grok-build-vscode` (README, `docs/INSTALL.md`, `package.nls.json`)
- ACP Client: `https://marketplace.visualstudio.com/items?itemName=formulahendry.acp-client` · `https://open-vsx.org/extension/formulahendry/acp-client`
- ACP Pro: `https://open-vsx.org/extension/duclvz/acp-pro`
- Grok Build Launcher: `https://open-vsx.org/extension/mikesoft/vscode-grok-build-launcher` · source `https://github.com/TheStreamCode/grok-build-launcher`
- CLI profile guide (xAI Free Plan + OpenRouter / DeepSeek): [https://github.com/robertluwang/hands-on-ai/blob/main/grok/grok-build-cli-free-plan-opnerouter-deekseek.md](https://github.com/robertluwang/hands-on-ai/blob/main/grok/grok-build-cli-free-plan-opnerouter-deekseek.md)
