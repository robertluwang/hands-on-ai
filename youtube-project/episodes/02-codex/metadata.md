---
kind: episode
number: "02"
slug: codex
status: published
published_at: 2026-12-25
updated_at: 2026-12-26
update_note: "v2: VS Code runs in Remote WSL sharing ~/.codex with the TUI, not native Win11; re-uploaded, old video deleted"
video_id: JhWF59bUJCg
url: https://youtu.be/JhWF59bUJCg
duration: "3:11"
---

# Metadata — Episode 2

## Title
Codex Desktop, TUI & VS Code — Free First, DeepSeek Fallback (Win11/WSL2 + Mac)

## Thumbnail text
EPISODE 02 · HANDS-ON AI CODING / CODEX / Free first · DeepSeek fallback /
Desktop · Terminal · VS Code / 02

## Description
I'm Robert. Episode 2 of my hands-on AI coding series: Codex with a free
ChatGPT login first, and paid DeepSeek V4 Flash through OpenRouter as the
fallback lane — one profile flag switches between them.

Desktop I run on Windows 11: free sign-in, OpenRouter provider in
config.toml, a local models.json for the picker, and the restart fix that
actually applies config changes. On the Mac side there is no desktop
guide from me — the app needs macOS 14 or later and OpenAI ends official
Intel Mac support on 15 January 2027 — so the terminal and VS Code carry
the Mac, sharing the same config. Windows is the tricky part: only the
desktop app is native on Windows 11, with config in my Windows home.
The terminal and VS Code both run inside WSL2 — I install the Codex
extension in the Remote-WSL window, so the plugin shares the same
~/.codex config as the terminal. The sidebar runs my default account;
the paid lane is `codex -p openrouter` in the terminal. My rule: all
agents through Remote WSL, nothing configured in native PowerShell.

The free plan, honestly: OpenAI's pricing page (25 Dec 2026) lists Free
as limited Codex in the desktop app, terminal and editor from Plus — yet
my WSL2 test had a free account answering in the CLI. Both facts, dated,
no promises. Search: built-in search_service at $0 in my test versus
Tavily's predictable quota. DeepSeek V4 Flash headline $0.07 in / $0.14
out per million tokens on 25 Dec 2026, 1M context; providers vary.

My guides:
- Codex Desktop on Windows 11: https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-desktop-windows-11-free-chatgpt-openrouter-models/
- Codex CLI on WSL, free + DeepSeek profiles: https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-cli-wsl-free-chatgpt-deepseek-profiles-tavily/
- Claude Code, Codex, and OpenCode in VS Code: https://robertluwang.github.io/artark-ai/posts/2026-12-23-claude-code-codex-opencode-vscode/
- search_service deep dive: https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-search-service-free-third-party-models/

Narration: Microsoft Edge TTS, en-US-AndrewNeural. Keys in my guides are
placeholders — use your own and set a per-key credit limit.

## Chapters
0:00 Hook — free first
0:18 The matrix — desktop native, agents in WSL
0:42 Desktop on Windows 11
1:02 Restart fix
1:21 Terminal in WSL2 — two lanes
1:43 VS Code in Remote WSL — sidebar vs terminal
2:09 Free plan, honestly
2:29 Search — two doors
2:48 My verdict

## Tags
codex, openai, chatgpt free, windows 11, wsl2, macos, vs code, openrouter,
deepseek v4 flash, tavily, ai coding agent, terminal, tui, desktop app
