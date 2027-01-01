# Episode 2 — Codex: Free First, DeepSeek Fallback

I set up Codex three ways — desktop on Windows 11, the terminal, and the
VS Code plugin — with a free ChatGPT login first and paid DeepSeek V4 Flash
through OpenRouter as the fallback lane.

On the Mac side there is no desktop guide from me: the desktop app needs
macOS 14 or later, and OpenAI ends official Intel Mac support on
15 January 2027. The terminal and VS Code carry the Mac side, sharing the
same `~/.codex` config. My VS Code guide covers the TUI free and paid lanes:
the sidebar runs my default ChatGPT account, and the paid lane is
`codex -p openrouter` in the terminal. Windows is the tricky part: only
the desktop app is native on Windows 11, with config in my Windows
home. The terminal and VS Code both run inside WSL2 — I install the
Codex extension in the Remote-WSL window, so the plugin shares the same
`~/.codex` config as the terminal TUI. My rule from Win11 testing: all
agents go through the Remote WSL extension, avoiding config on Win11
native PowerShell.

## My guides for this episode

- Codex Desktop on Windows 11 — free ChatGPT login + OpenRouter models:
  https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-desktop-windows-11-free-chatgpt-openrouter-models/
- Codex CLI on WSL — free ChatGPT login and OpenRouter DeepSeek in
  separate profiles, plus Tavily:
  https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-cli-wsl-free-chatgpt-deepseek-profiles-tavily/
- Claude Code, Codex, and OpenCode in VS Code — how all three fit together:
  https://robertluwang.github.io/artark-ai/posts/2026-12-23-claude-code-codex-opencode-vscode/
- How Codex's built-in `search_service` works for free alongside paid
  third-party models:
  https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-search-service-free-third-party-models/

## Coverage

| Surface | macOS | Windows 11 / WSL2 |
|---|---|---|
| Desktop | Not covered — macOS 14+, Intel support ends 15 Jan 2027 | Tested guide + blog |
| Terminal TUI | Same profiles via my VS Code guide | Linux binary in WSL2, tested guide + blog |
| VS Code plugin | `openai.chatgpt`, shared config | Installed in the Remote-WSL window; shares WSL `~/.codex` with the terminal |

One honest note: OpenAI's pricing page (checked 25 Dec 2026) lists Free as
limited Codex in the desktop app, terminal and editor from Plus — while my
WSL2 test had a free account answering in the CLI. I show both facts,
date-stamped, and promise neither.
