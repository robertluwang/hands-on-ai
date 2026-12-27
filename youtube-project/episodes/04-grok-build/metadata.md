---
kind: episode
number: "04"
slug: grok-build
status: published
published_at: 2026-12-27
updated_at: null
update_note: null
video_id: wX8yfswhpfI
url: https://youtu.be/wX8yfswhpfI
duration: "2:56"
---

# Metadata — Episode 4

## Title
Grok Build Free First — OpenRouter Is CLI Only (macOS + Win11/WSL2)

## Thumbnail text
EPISODE 04 · HANDS-ON AI CODING / GROK BUILD / Free first. CLI only. /
xAI Free · OpenRouter · DeepSeek / macOS + Windows 11 / WSL2 / 04

## Description
I'm Robert. Episode 4 of my hands-on AI coding series: Grok Build with
a free-first rule — xAI's free plan for everyday work, OpenRouter when
I want another model. The honest part up front: only the CLI works
with my OpenRouter models. No desktop lane, no official VS Code
extension in my setup. The terminal is the product.

Two isolated homes, switched by GROK_HOME: ~/.grok is my xAI Free Plan
(default grok-4.7, grok login once per profile) and
~/.grok-openrouter is my OpenRouter profile — openrouter-free by
default at 128k context, with session_summary pinned to the same free
slug so session titles never call an xAI model, plus DeepSeek V4 Flash
at 1,048,576 context as the paid fallback. My key lives in the
environment, never in the config file. Three aliases run my day:
grok-free, grok-or, grok-ds, headless included.

On macOS the CLI runs in my native terminal. On Windows 11 it runs
inside WSL2, reached through VS Code's Remote-WSL window with the
extension and CLI installed on the remote side — nothing configured in
native PowerShell. For VS Code I built my own local Grok Buttons
extension: three buttons that open a terminal, set GROK_HOME, and
launch the CLI. Still the CLI doing the work, no telemetry, no extra
layer.

Traps: bare `grok` silently falls back to the free home; a 401 means
the key is not exported in that terminal (a GUI-launched VS Code can
miss it); at the 128k free limit, /compact or switch to DeepSeek.
DeepSeek V4 Flash headline $0.07 in / $0.14 out per million tokens on
25 Dec 2026; providers vary.

My guides:
- Grok Build CLI, xAI free + OpenRouter DeepSeek profiles: https://robertluwang.github.io/artark-ai/posts/2026-12-22-grok-build-cli-xai-free-openrouter-deepseek/
- Grok Build in VS Code setup: https://robertluwang.github.io/artark-ai/posts/2026-12-24-grok-build-vscode-setup-guide/

Narration: Microsoft Edge TTS, en-US-AndrewNeural. Keys in my guides
are placeholders — use your own and set a per-key credit limit.

## Chapters
0:00 Hook — free first, CLI only
0:19 The map — Mac terminal, Win11 WSL
0:39 Two homes, one variable
0:58 Profile one — xAI free
1:15 OpenRouter lives in the CLI
1:33 Three aliases, DeepSeek lane
1:53 VS Code buttons launch the CLI
2:16 Traps — bare grok, 401, 128k
2:36 My verdict

## Tags
grok build, xai, grok free, openrouter, deepseek v4 flash, cli, tui,
vs code, macos, windows 11, wsl2, grok_home, ai coding agent, terminal
