---
kind: episode
number: "03"
slug: copilot
status: published
published_at: 2026-12-27
updated_at: null
update_note: null
video_id: DNKBpPIyreA
url: https://youtu.be/DNKBpPIyreA
duration: "3:14"
---

# Metadata — Episode 3

## Title
GitHub Copilot Free First — OpenRouter BYOK, Tavily & CLI (macOS + Win11/WSL2)

## Thumbnail text
EPISODE 03 · HANDS-ON AI CODING / COPILOT / Free first. Four lanes. /
macOS + Windows 11 / WSL2 / 03

## Description
I'm Robert. Episode 3 of my hands-on AI coding series: GitHub Copilot
with a free-first rule, in four lanes — Copilot Free in VS Code, my
own OpenRouter key when I want another model, Tavily for quiet search,
and the Copilot CLI in the terminal. Same setup on macOS 15 and on
Windows 11 with WSL2.

Copilot Free is $0 with no card, just GitHub sign-in: 2,000 inline
completions a month and 200 AI credits for chat, edits, and agent
work, resetting at 00:00 UTC on the 1st with no rollover. No premium
model picker on the free plan — Auto routes through Copilot Fusion
Standard. When free runs out I bring my own key: model picker →
Manage Language Models → OpenRouter, pin my models, Responses
endpoint for Agent mode. Inline completions still spend the free
allowance whatever chat model I pick. Tavily MCP adds silent search
(1,000 free credits a month) with the built-in browser tool disabled.
In the terminal, `copilot login` signs me in free; my keys live in the
shell environment, never in ~/.copilot/*.json, and I never bake in
--allow-all-tools.

Windows is where it gets interesting. VS Code splits: the Local side
is the Windows host (interface, themes, my OpenRouter key in Windows
Credential Manager) and the Remote side is WSL2 (files, workspace
extensions, terminal). Trap one: both GitHub.copilot and
GitHub.copilot-chat must be installed inside the WSL remote context,
or they don't appear on a WSL folder. Trap two: new chats on a WSL
folder default to the Copilot harness, which cannot see the
Windows-stored OpenRouter key — switch the harness to Local, then pick
the OpenRouter model. Model rules: never pick :batch models for chat,
Agent mode needs a wrench/tool-support model, and a 400
model-not-supported error usually means stale state.

DeepSeek V4 Flash on OpenRouter is my paid fallback: headline $0.07 in
/ $0.14 out per million tokens on 25 Dec 2026; providers vary.

My guides:
- VS Code + Copilot Free + OpenRouter + Tavily on macOS 15: https://robertluwang.github.io/artark-ai/posts/2026-12-23-vscode-copilot-free-openrouter-tavily-macos-15/
- GitHub Copilot + OpenRouter on Windows 11 / WSL2: https://robertluwang.github.io/artark-ai/posts/2026-12-26-github-copilot-openrouter-windows-11-wsl2/
- Older Mac? The macOS 13 variant: https://robertluwang.github.io/artark-ai/posts/2026-12-23-vscode-copilot-free-openrouter-tavily-macos-13/

Narration: Microsoft Edge TTS, en-US-AndrewNeural. Keys in my guides
are placeholders — use your own and set a per-key credit limit.

## Chapters
0:00 Hook — free first, four lanes
0:20 The map — one home vs split host/WSL
0:43 Copilot Free — quotas and Auto
1:04 Bring your own key + Tavily
1:24 Copilot CLI lanes
1:46 Trap one — install inside WSL
2:07 Trap two — switch harness to Local
2:31 Model rules — :batch, wrench, 400 fix
2:51 My verdict

## Tags
github copilot, copilot free, vs code, macos, windows 11, wsl2,
openrouter, byok, deepseek v4 flash, tavily, mcp, copilot cli,
ai coding agent, harness
