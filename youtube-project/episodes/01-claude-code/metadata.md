---
kind: episode
number: "01"
slug: claude-code
status: published
published_at: 2026-12-25
updated_at: 2026-12-25
update_note: "v2 re-upload, scene 9 Tavily correction (blank Managed MCP server); first upload deleted"
video_id: 3c7R1hbgaFk
url: https://youtu.be/3c7R1hbgaFk
duration: "3:21"
---

# Metadata — Episode 1

## Title
Claude Code Desktop, TUI & VS Code on Mac + Windows 11/WSL2 — Paid OpenRouter DeepSeek

## Thumbnail text
EPISODE 01 · HANDS-ON AI CODING / CLAUDE CODE / Desktop · TUI · VS Code /
Mac + Win11/WSL2 / Paid OpenRouter · DeepSeek V4 Flash / 01 / 3 surfaces /
2 platforms

## Description
I'm Robert. Episode 1 of my hands-on AI coding series: I set up Claude Code
three ways — the desktop app, the terminal TUI, and the VS Code plugin — on
macOS and on Windows 11 with WSL2. One shared settings file, one paid model
underneath: DeepSeek V4 Flash through OpenRouter (1M context; headline $0.07
in / $0.14 out per million tokens on 25 Dec 2026 — providers vary, check the
model page), with Tavily for web search.

Desktop goes through Developer Mode and a gateway config. The terminal uses
an apiKeyHelper on my Mac and an auth token inside WSL2. The VS Code plugin
installs in the WSL remote window on Windows, so settings live with the
project. For Tavily in Desktop chat I create a new blank Managed MCP server
named tavily (Streamable HTTP, Bearer header, OAuth none, default on, Egress
allows mcp.tavily.com) — I don't modify the built-in Web search entry.
Commands are copy-paste ready in my guides below; keys are
placeholders — use your own, keep them out of repos and screenshots, and set
a per-key credit limit.

My guides:
- Claude Code Desktop on macOS — Master Guide: https://robertluwang.github.io/artark-ai/posts/2026-12-25-claude-code-desktop-macos-master-guide/
- Claude Code TUI on macOS with OpenRouter (DeepSeek V4 Flash) and Tavily: https://robertluwang.github.io/artark-ai/posts/2026-12-25-claude-code-tui-macos-openrouter-deepseek-tavily/
- Claude Code on WSL2 with OpenRouter (DeepSeek V4 Flash) and Tavily: https://robertluwang.github.io/artark-ai/posts/2026-12-21-claude-code-wsl2-openrouter-deepseek-tavily/

Narration: Microsoft Edge TTS, en-US-AndrewNeural.

## Chapters
0:00 Hook — three surfaces, two platforms, one paid model
0:17 The matrix
0:33 Desktop on macOS
0:53 Desktop on Windows 11
1:11 Terminal TUI on macOS
1:29 Terminal TUI inside WSL2
1:53 VS Code plugin
2:11 The paid model: DeepSeek V4 Flash
2:32 Tavily search, two doors
2:58 Hands-on first task and my verdict

## Tags
claude code, anthropic, macos, windows 11, wsl2, vs code, openrouter,
deepseek v4 flash, tavily, ai coding agent, terminal, tui, desktop app
