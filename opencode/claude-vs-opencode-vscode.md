# Claude Code vs OpenCode in VS Code — Setup and Workflow Guide

*Last verified: 24 December 2026, on macOS with VS Code 1.151.1, Claude Code extension 2.1.357, OpenCode CLI v2.6.1, and the `sst-dev.opencode` 1.0.1 extension.*

This guide compares how **Claude Code** and **OpenCode** behave inside VS Code, with focus on the most visible difference: **Claude Code has a built-in proposed-diff review UI with Keep/Reject controls, while OpenCode edits files directly and relies on normal VS Code file watching + Git diffs.**

For the broader Claude Code + Codex + OpenCode setup comparison, see [`claude-codex-opencode-vscode.md`](https://github.com/robertluwang/hands-on-ai/blob/main/copilot/claude-codex-opencode-vscode.md).

---

## 1. TL;DR

| Area | Claude Code in VS Code | OpenCode in VS Code |
|---|---|---|
| **Main UI** | Native VS Code sidebar / panel webview | Terminal TUI launched inside VS Code (official extension is a launcher) |
| **VS Code extension** | `anthropic.claude-code` | `sst-dev.opencode` |
| **Open shortcut** | `Cmd+Esc` (toggle/focus) | `Cmd+Esc` (open OpenCode) |
| **New tab shortcut** | `Cmd+Shift+Esc` | `Cmd+Shift+Esc` |
| **Insert `@` file mention** | `Cmd+Alt+K` (also `Alt+K` in editor) | `Cmd+Alt+K` |
| **Where config lives** | `~/.claude/settings.json` + project `.claude/` | `~/.config/opencode/opencode.json` (server/project) and `~/.config/opencode/cli.json` (terminal client) |
| **Editing model** | Proposes edits through the VS Code extension; user can review and accept/reject | Writes files directly to disk; VS Code picks up the change through its file watcher |
| **Diff / review UI** | Native Claude proposed diff with **Accept / Reject / Keep** controls | VS Code's normal read-only Git diff in Source Control, or `/diff` inside the TUI |
| **Confirmation before edit** | Claude permission prompts / permission modes | OpenCode permission rules in `opencode.json` |
| **Undo last change** | Reject proposed diff, or `/undo` | `/undo` in OpenCode, or Git discard/revert |
| **Sidebar chat parity** | Native sidebar chat | Terminal TUI by default; community sidebar extensions exist |

**Bottom line:** Claude Code treats VS Code as its primary frontend and integrates diff review into the editor. OpenCode treats the filesystem as the source of truth; VS Code is a viewer/editor that reflects changes after OpenCode writes them.

---

## 2. Why Claude Code shows Keep/Accept and OpenCode does not

### Claude Code: proposed edits + review UI

The Claude Code VS Code extension is more than a terminal launcher. It registers webview views in the sidebar/panel and commands for reviewing edits, including:

- `Claude Code: Accept Proposed Changes` (`claude-vscode.acceptProposedDiff`)
- `Claude Code: Reject Proposed Changes` (`claude-vscode.rejectProposedDiff`)
- `Claude Code: Accept Change at Cursor` (`claude-vscode.acceptProposedHunk`)
- `Claude Code: Reject Change at Cursor` (`claude-vscode.rejectProposedHunk`)
- `Claude Code: Review Session Changes`
- `Claude Code: Show Latest Changes`
- `Claude Code: Resolve Merge Conflicts`

When Claude proposes an edit, the extension can show a diff view inside VS Code and let you accept/reject it before it becomes the final content. That is why you see buttons like **Keep** or **Accept** in the Claude Code flow.

### OpenCode: direct writes + filesystem diff

The `sst-dev.opencode` extension is a launcher. It contributes only these commands:

- `Open opencode`
- `Open opencode in new tab`
- `Add Filepath to Terminal` ("Insert At-Mentioned")

It does not provide a Claude-style sidebar review webview or Keep/Accept buttons. When OpenCode edits a file, the change is written to disk immediately. VS Code then:

1. Refreshes an open editor tab if the file is open.
2. Shows the change in **Source Control** if the workspace is a Git repository.
3. Opens a regular read-only **diff editor** when you click the changed file there.

So in OpenCode there is no "pending change" waiting for **Keep**. The change has already happened. Review and undo happen after the fact through:

- VS Code **Source Control → Changes** (Git diff)
- OpenCode `/diff` (diff viewer inside the TUI)
- OpenCode `/undo` (revert the last turn / prompt and its changes)
- Git commands such as `git restore`, `git reset`, or discard in VS Code

> **Note:** OpenCode is a TUI-style tool running inside VS Code's terminal, and its diff review in VS Code depends on **Git**. The workspace folder must be a Git repository (or be inside one). If you open a plain folder with no Git repository, OpenCode still edits files directly, but VS Code has no **Source Control** diff view for those changes — it is just a normal folder with modified files, so no diff view is expected. Keep the workspace under Git if you want after-the-fact diffs in VS Code.

### Also check your OpenCode permission settings

OpenCode can ask permission before edits if configured to do so, but that prompt appears in the **OpenCode TUI**, not as a VS Code Keep button. In this environment `~/.config/opencode/opencode.json` currently has:

```json
"permissions": [
  { "action": "edit", "resource": "*", "effect": "allow" },
  { "action": "bash", "resource": "*", "effect": "allow" }
]
```

Because edits are allowed globally, OpenCode applies changes without asking first. If you want an approval step before writes, change the `edit` rule from `"allow"` to `"ask"` (or narrow its `resource` pattern). That still produces an OpenCode prompt, not Claude Code's Keep/Reject UI. Note: The current `sst-dev.opencode` extension (v1.0.1) creates a new terminal and sends the `opencode` command immediately, which can cause the command to be swallowed if the shell is still initializing. This is tracked as issue #75951 in the OpenCode GitHub repository; the maintainers are working on a fix that waits for shell integration before sending the command.

---

## 3. What exactly is a "diff editor" in VS Code?

VS Code's built-in **diff editor** is a read-only comparison view for two versions of a file. It is used for:

- Git working tree changes vs `HEAD`
- Staged changes vs `HEAD`
- Unstaged changes vs the index (staged version)
- Comparing two files or revisions

It renders deleted lines with a red background and added lines with a green background, either side-by-side or inline depending on settings. It is **not** an AI approval dialog: it does not know which agent changed the file, and it cannot "reject" an edit. It only shows the current difference.

In Source Control, the file can appear in two groups at once:

| Group | Meaning |
|---|---|
| **Changes** | Unstaged changes: current file vs staged/`HEAD` |
| **Staged Changes** | Changes staged for commit: index vs `HEAD` |

If you click a newly staged file under **Staged Changes**, Git compares it with an empty file, so every line is green. That is why an added/deleted-line diff may not appear there; click under **Changes** instead. Also, line backgrounds appear in the **diff editor** tab, not in the normal Markdown editor tab (which only shows gutter change markers).

For an untracked file, Git has no previous version to compare against. To make diffs visible early, either stage a baseline first or use intent-to-add:

```bash
git add -N path/to/file.md
```

---

## 4. Side-by-side setup in this workspace

### 4.1 Claude Code

Installed extension: `anthropic.claude-code` 2.1.357.

Shared CLI + VS Code configuration is in `~/.claude/settings.json`. This environment currently configures OpenRouter/DeepSeek through:

- `apiKeyHelper` pointing to `~/.claude/api-key-helper.sh`
- `ANTHROPIC_BASE_URL=https://openrouter.ai/api`
- model overrides for Opus/Sonnet/Haiku/small-fast model
- `WebSearch` and `WebFetch` denied
- a `tavily` plugin enabled
- `claudeCode.newLook: true` in VS Code user settings

Useful VS Code commands from the Command Palette (`Cmd+Shift+P`):

- **Claude Code: Open in Side Bar**
- **Claude Code: Open in New Tab**
- **Claude Code: Open** / **Focus Input**
- **Claude Code: Accept Proposed Changes** / **Reject Proposed Changes**
- **Claude Code: Accept Change at Cursor** / **Reject Change at Cursor**
- **Claude Code: Review Session Changes**

Notes:

- The extension and terminal CLI share `~/.claude/settings.json`, so model/provider/permission settings apply to both.
- VS Code is a GUI app and does not always inherit shell environment variables; using `apiKeyHelper` avoids relying on `~/.zshrc` being sourced.
- After changing Claude config or VS Code settings, run **Developer: Reload Window** if behavior does not update.

### 4.2 OpenCode

Installed CLI: OpenCode v2.6.1. Installed extension: `sst-dev.opencode` 1.0.1.

Configuration is split into two global files:

- `~/.config/opencode/opencode.json` — server/project behavior: default model, agents, permissions, skills, providers, etc.
- `~/.config/opencode/cli.json` — terminal client UI behavior: theme, keybinds, session sidebar, diff wrap, etc.

This environment currently uses:

```json
// ~/.config/opencode/opencode.json (trimmed)
{
  "model": "opencode/deepseek-v4.1-flash-free",
  "agents": {
    "title": { "model": "opencode/big-pickle" },
    "summary": { "model": "opencode/big-pickle" }
  },
  "permissions": [
    { "action": "edit", "resource": "*", "effect": "allow" },
    { "action": "bash", "resource": "*", "effect": "allow" }
  ]
}
```

and terminal preferences such as:

```json
// ~/.config/opencode/cli.json (trimmed)
{
  "theme": { "name": "solarized-dark" },
  "diffs": { "wrap": "word" },
  "session": { "sidebar": "hide", "thinking": "show" }
}
```

Useful shortcuts and commands:

- `Cmd+Esc` — open OpenCode in VS Code terminal
- `Cmd+Shift+Esc` — open OpenCode in a new terminal tab
- `Cmd+Alt+K` — insert `@`-mentioned file path from the editor
- Inside the TUI: `/diff`, `/undo`, `/models`, `/agents`, `/sessions`, `/new`, `/help`, `Ctrl+P` command palette
- Leader key is `Ctrl+X` by default; for example `Ctrl+X` then `U` is undo
- Toggle terminal pane: `Ctrl+X` then `T` (`terminal.toggle`)
- Close terminal pane: `Ctrl+X` then `Up` (`terminal.close`)

Notes:

- In V2, once `cli.json` exists, legacy `tui.json` is ignored. Put CLI settings in `cli.json`.
- Config changes apply live; `/reload` forces a full reload.
- The official extension launches the TUI in a terminal; it is not a sidebar webview chat. If you want a sidebar-like layout, move the terminal to the right side (see next section) or use a community sidebar extension.

### 4.3 Make terminals open on the right side

VS Code's panel location is controlled by:

```json
"workbench.panel.defaultLocation": "right"
```

This was added to `~/Library/Application Support/Code/User/settings.json`. New terminal panels should now open on the right instead of the bottom.

If the current panel is still at the bottom, run **View: Move Panel Right** from the Command Palette once. If you want a true **Secondary Side Bar** instead of the right-side panel, drag the terminal view there once or use the terminal tab context menu, then open new terminals there.

---

## 5. Workflow 1: editing and reviewing with Claude Code

1. Open the project in VS Code.
2. Press `Cmd+Esc` to focus Claude Code (or run **Claude Code: Open in Side Bar**).
3. Ask for a change, for example:
   ```text
   Add a short "Purpose" section to README.md
   ```
4. Claude proposes the edit. VS Code shows the proposed diff.
5. Review each change and choose:
   - Accept the whole diff: **Claude Code: Accept Proposed Changes**
   - Reject the whole diff: **Claude Code: Reject Proposed Changes**
   - Accept/reject one hunk at the cursor: **Accept/Reject Change at Cursor**
6. After acceptance, verify the result in the normal editor or Git Source Control.

The important part: **Claude's keep/reject controls appear before the change is finalized in the editor flow.**

---

## 6. Workflow 2: editing and reviewing with OpenCode

1. Open the project in VS Code.
2. Press `Cmd+Esc` to launch the OpenCode TUI in a terminal panel.
3. Ask OpenCode to make a change.
4. The file is written to disk immediately (subject to OpenCode permissions).
5. Review the result in one of these ways:
   - **Inside OpenCode:** run `/diff` to open OpenCode's diff viewer for the current context.
   - **In VS Code:** open Source Control (`Cmd+Shift+G`), click the file under **Changes**, and inspect the diff editor.
   - **Undo:** run `/undo` in OpenCode, or discard/revert in Git.
6. If you are testing a new file, remember:
   - Untracked file → appears under **Untracked** as a new file.
   - `git add -N file` → can be diffed as a new file against empty.
   - Stage a baseline, then edit again → click under **Changes** to see added/deleted-line highlights.
7. Once the VS Code diff looks good, commit from the CLI:
   ```bash
   git add path/to/file.md
   git commit -m "Describe the change"
   ```

### Quick test to see all three states

```bash
# 1. Write initial content
# 2. Stage it as a baseline
git add path/to/file.md
# 3. Make another edit, then in VS Code:
#    Source Control → Staged Changes → full new file (all green)
#    Source Control → Changes → actual add/delete diff (red/green lines)
```

---

## 7. Practical comparison: which one for which task?

| Task | Claude Code in VS Code | OpenCode in VS Code |
|---|---|---|
| Review each edit before it lands | Strong: proposed diffs with Accept/Reject/Keep | Not built in: edits land directly; review afterward |
| Keep chat and code side-by-side | Native sidebar/editor webview | Docked terminal on the right, or community sidebar extension |
| Multi-file refactor with hunk review | Good, native diff review commands | Use `/diff` and Git Source Control after changes |
| Scripted/automated runs | Possible via CLI, but VS Code extension is primary UI | Strong TUI/CLI focus; works from any terminal, easy to run `opencode serve` |
| Model/provider configurability | Shared `~/.claude/settings.json`; OpenRouter via env + `apiKeyHelper` | OpenCode config supports providers/models/agents directly |
| Permission control | Claude permission rules and modes | `permissions` array in `opencode.json` |
| File-change visibility in VS Code | Extension-driven diff UI | Normal VS Code file watcher + Git SCM diff |

---

## 8. Verification checklist

Run these to confirm the setup:

```bash
# OpenCode CLI version
opencode --version

# Installed VS Code extensions
code --list-extensions | grep -E 'claude|opencode'

# Active config paths
cat ~/.config/opencode/opencode.json
cat ~/.config/opencode/cli.json
cat ~/.claude/settings.json
```

In VS Code:

1. `Cmd+Esc` opens the expected tool.
2. `Cmd+Alt+K` inserts a file mention in the active prompt.
3. New terminal panels open on the right after `"workbench.panel.defaultLocation": "right"` (or use **View: Move Panel Right** once).
4. With Claude Code, ask for a trivial edit and confirm the proposed diff shows Accept/Reject.
5. With OpenCode, ask for a trivial edit and confirm the file changes immediately, then inspect it under **Source Control → Changes** and `/diff`.

---

## 9. Summary

- **Claude Code + VS Code** = extension-integrated assistant with a sidebar/panel chat UI and a proposed-diff review flow. **Keep/Accept/Reject** is a Claude Code feature, not a generic Git feature.
- **OpenCode + VS Code** = TUI agent running in a terminal, with the official extension acting as a launcher and editor-mention helper. Edits are direct filesystem writes; review uses VS Code's read-only Git diff editor, OpenCode's `/diff`, and `/undo`.
- If you want OpenCode to feel closer to Claude Code inside VS Code, dock its terminal on the right side and review changes under Source Control; for true pre-apply acceptance, use Claude Code or add a custom OpenCode permission/plugin workflow.

---

## 10. Quickly locating changed lines in VS Code

When OpenCode changes a file, use these VS Code signals to find the modified lines:

- **Gutter bars:** in the normal editor, colored bars appear beside added/modified lines, with markers for deletions. Clicking a gutter bar opens the diff for that change (`scm.diffDecorationsGutterAction` defaults to `"diff"`).
- **Overview ruler:** marks on the right scrollbar show where changes appear in the whole file.
- **Source Control:** `Cmd+Shift+G` lists changed files with add/delete counts; click a file to open its diff, then use the diff editor's up/down arrows or **Go to Next Change** / **Go to Previous Change** (macOS: `Option+F5` / `Shift+Option+F5`).
- **OpenCode TUI:** `/diff` shows the agent's change view; `/undo` reverts the last turn.

VS Code's gutter bars compare the working tree with the Git index. A brand-new file that is untracked or fully staged has no unstaged baseline, so gutter bars may not appear until you edit it again (or create a commit and make a subsequent change). A plain folder without Git has no baseline at all, so no diff markers are expected.
