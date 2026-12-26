# Episode 2 — Codex: Free First, DeepSeek Fallback

I set up Codex three ways — desktop on Windows 11, the terminal, and the
VS Code plugin — with a free ChatGPT login first and paid DeepSeek V4 Flash
through OpenRouter as the fallback lane.

On the Mac side there is no desktop guide from me: the desktop app needs
macOS 14 or later, and OpenAI ends official Intel Mac support on
15 January 2027. The terminal and VS Code carry the Mac side, sharing the
same `~/.codex` config. My VS Code guide covers the TUI free and paid lanes:
the sidebar runs my default ChatGPT account, and the paid lane is
`codex -p deepseek` in the terminal. Windows is the tricky part:
desktop and VS Code live on Windows 11 with config in my Windows home,
while the terminal is the Linux Codex binary inside WSL2 — and in my
setup the terminal and the VS Code plugin share the same config.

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
| VS Code plugin | `openai.chatgpt`, shared config | Native Win11, config in Windows home; shares config with the WSL2 terminal |

One honest note: OpenAI's pricing page (checked 25 Dec 2026) lists Free as
limited Codex in the desktop app, terminal and editor from Plus — while my
WSL2 test had a free account answering in the CLI. I show both facts,
date-stamped, and promise neither.
