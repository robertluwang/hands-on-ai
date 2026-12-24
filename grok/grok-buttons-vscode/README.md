# Grok Buttons (local VS Code extension)

Adds three buttons to the editor title toolbar (top-right of the editor tab bar):

| Icon | Tooltip | Terminal env | Command run in a fresh terminal |
|---|---|---|---|
| ✦ | Grok: xAI Free Plan | `GROK_HOME=$HOME/.grok` | `grok` |
| 🌐 | Grok: OpenRouter Free | `GROK_HOME=$HOME/.grok-openrouter` | `grok` |
| ⚡ | Grok: DeepSeek V4 Flash | `GROK_HOME=$HOME/.grok-openrouter` | `grok -m deepseek-v4-flash` |

`GROK_HOME` is passed as a terminal environment variable, not as an inline `GROK_HOME=... grok` prefix, so it stays set for the whole terminal session (for example `echo $GROK_HOME` and `env | grep GROK` show it after Grok exits).

Each click opens a new terminal **in the rightmost editor group** (editor-area terminal, full height on the right; the bottom panel is not used) in the active file's workspace folder (or the first workspace folder / home directory) and starts the Grok TUI there. The command is executed through VS Code shell integration once the shell is ready (after startup files finish and the first prompt appears), so prompts in shell startup files cannot swallow it. With a single editor group, the first click splits the editor and opens the terminal on the right; later clicks add tabs to that same right-hand group.

### Docking in the right Secondary Side Bar instead

VS Code does not let a terminal be created directly into the Secondary Side Bar. To have Grok open there (alongside Claude Code):

1. Move the Terminal view to the right side bar once: Command Palette → **View: Move Panel Views To Secondary Side Bar** (or drag the TERMINAL view into the Secondary Side Bar).
2. Set `"grokButtons.openIn": "terminalView"` in user settings.
3. Reload the window. The buttons now open Grok in the Terminal view, wherever it is docked.

Note: moving the Terminal view moves all terminal tabs out of the bottom panel; current VS Code cannot show terminals in the panel and side bar at the same time.

To close a Grok terminal, close its terminal tab or run `exit` in the TUI.

## Rebuild and reinstall

```bash
cd /Users/aslf/dev/ai/grok/grok-buttons-vscode
npx --yes @vscode/vsce package --allow-missing-repository
"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" \
  --install-extension grok-buttons-0.0.4.vsix --force
```

Then run **Developer: Reload Window** in VS Code if the buttons do not appear immediately.

The launch commands do not depend on shell aliases; `GROK_HOME` is set in the terminal's own environment. The integrated terminal inherits `OPENROUTER_API_KEY` from your shell environment (it is exported from `~/.bashrc` on this machine; use `launchctl setenv` or launch VS Code from a shell if the GUI process does not see it).
