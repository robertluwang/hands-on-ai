---
kind: episode
number: "02"
slug: codex
status: published
published_at: 2026-12-25
updated_at: 2026-12-25
video_id: 6gQoagMKrw0
url: https://youtu.be/6gQoagMKrw0
duration: "3:05"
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
the Mac, sharing the same config. Windows is the tricky part: desktop and
VS Code live on Windows 11 with config in my Windows home, while the
terminal is the Linux Codex binary inside WSL2 — and in my setup the
terminal and the VS Code plugin share the same config. The sidebar runs
my default account; the paid lane is `codex -p deepseek` in the terminal.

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
0:18 The matrix — two homes on Windows
0:40 Desktop on Windows 11
1:00 Restart fix
1:19 Terminal in WSL2 — two lanes
1:41 VS Code on Windows — sidebar vs terminal
2:03 Free plan, honestly
2:23 Search — two doors
2:42 My verdict

## Tags
codex, openai, chatgpt free, windows 11, wsl2, macos, vs code, openrouter,
deepseek v4 flash, tavily, ai coding agent, terminal, tui, desktop app
