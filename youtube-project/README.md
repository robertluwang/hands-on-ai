# Hands-On AI — my YouTube series

I write hands-on guides for running AI coding tools on the machines I actually own: older Macs, Windows with WSL2, and VS Code. This folder is where I turn those guides into short, honest videos — what I installed, what it cost, what broke, and what I would do again.

Every episode starts from a written guide in this repository and a companion post on my blog, [Artark AI](https://robertluwang.github.io/artark-ai/). The video is the fast version: one idea per scene, real numbers on screen, and the full steps left in the guide where you can copy them at your own pace. Keys and tokens always appear as placeholders such as `YOUR_OPENROUTER_API_KEY` — never real values.

My channel is [@dreamcloudca](https://www.youtube.com/@dreamcloudca).

## How I make an episode

- [brand-style.md](brand-style.md) — the paper-and-seal look, type, motion, thumbnails, captions, and voice I use for every episode.
- [workflow.md](workflow.md) — my script → storyboard → narration → render → assembly pipeline, with the timings I measured on my own machine.
- [templates/](templates/) — the script, storyboard, and metadata templates I start each episode from.
- [previous/](previous/) — the documents behind the videos I have already published, plus one full-length cut I chose not to publish.

## Episode roadmap

These are the master guides currently in this repository, in the order I plan to film them. A guide with no blog link has no companion post yet; I will write that post before filming it.

| # | Episode (from the guide) | Guide | Blog | Angle | Status |
|---|---|---|---|---|---|
| 1 | Architecture Overview: How All Three Fit Together in VS Code | [`copilot/claude-codex-opencode-vscode.md`](../copilot/claude-codex-opencode-vscode.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-23-claude-code-codex-opencode-vscode/) | Series opener: the map before the tools | Planned |
| 2 | Master Guide: GitHub Copilot Free + OpenRouter BYOK + Tavily MCP in VS Code (macOS 15) + GitHub Copilot & OpenRouter on Windows 11 + WSL2 | [`copilot/macos-15-vscode-copilot-openrouter-tavily-guide.md`](../copilot/macos-15-vscode-copilot-openrouter-tavily-guide.md), [`copilot/github-copilot-win11-wsl-master-guide.md`](../copilot/github-copilot-win11-wsl-master-guide.md) | [macOS blog](https://robertluwang.github.io/artark-ai/posts/2026-12-23-vscode-copilot-free-openrouter-tavily-macos-15/), [Win11 blog](https://robertluwang.github.io/artark-ai/posts/2026-12-26-github-copilot-openrouter-windows-11-wsl2/) | Series Episode 3 — free first, four lanes (Copilot Free, OpenRouter BYOK, Tavily, CLI), macOS + Win11/WSL2, two Windows traps; docs in [episodes/03-copilot](episodes/03-copilot/) | Published https://youtu.be/DNKBpPIyreA |
| 3 | Claude Code on WSL2 with OpenRouter (DeepSeek V4 Flash) and Tavily Web Search | [`claude/claude-master-guide-wsl.md`](../claude/claude-master-guide-wsl.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-21-claude-code-wsl2-openrouter-deepseek-tavily/) | Series Episode 1 — macOS + Win11/WSL, desktop + TUI + VS Code, paid OpenRouter DeepSeek model; docs in [episodes/01-claude-code](episodes/01-claude-code/) | Published https://youtu.be/3c7R1hbgaFk |
| 4 | Codex CLI on WSL: free ChatGPT login and OpenRouter DeepSeek in separate profiles, plus Tavily | [`codex/codex-openrouter-deepseek-tavily-guide-v2.md`](../codex/codex-openrouter-deepseek-tavily-guide-v2.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-cli-wsl-free-chatgpt-deepseek-profiles-tavily/) | Series Episode 2 — free first, DeepSeek fallback; desktop native on Win11, VS Code extension in the Remote-WSL window sharing ~/.codex with the WSL2 TUI, Mac carried by terminal + VS Code (Intel Mac support ends 15 Jan 2027); docs in [episodes/02-codex](episodes/02-codex/) | Published https://youtu.be/JhWF59bUJCg |
| 5 | Codex Desktop on Windows 11: free ChatGPT login + OpenRouter models | [`codex/codex-desktop-openrouter-guide.md`](../codex/codex-desktop-openrouter-guide.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-desktop-windows-11-free-chatgpt-openrouter-models/) | Desktop scene in Episode 2 | Published in Episode 2 https://youtu.be/JhWF59bUJCg |
| 6 | Claude Code vs OpenCode in VS Code — Setup and Workflow Guide | [`opencode/claude-vs-opencode-vscode.md`](../opencode/claude-vs-opencode-vscode.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-24-claude-code-vs-opencode-vscode/) | Head-to-head workflow comparison | Planned |
| 7 | OpenCode V2 Web Search Without Keys — Master Guide | [`opencode/opencode-v2-keyless-websearch-guide.md`](../opencode/opencode-v2-keyless-websearch-guide.md) | — | Keyless search, checked claim by claim | Planned |
| 8 | Grok Build CLI: xAI Free Plan and OpenRouter DeepSeek in Separate Profiles | [`grok/grok-build-cli-free-plan-opnerouter-deekseek.md`](../grok/grok-build-cli-free-plan-opnerouter-deekseek.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-22-grok-build-cli-xai-free-openrouter-deepseek/) | Series Episode 4 — free first, OpenRouter CLI only, two GROK_HOME profiles, macOS + Win11/WSL2; docs in [episodes/04-grok-build](episodes/04-grok-build/) | Published https://youtu.be/wX8yfswhpfI |
| 9 | Grok Build in VS Code — Setup Guide | [`grok/grok-build-button-vscode.md`](../grok/grok-build-button-vscode.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-24-grok-build-vscode-setup-guide/) | Grok Buttons launch the CLI in a VS Code terminal; VS Code scene in Episode 4 | Published in Episode 4 https://youtu.be/wX8yfswhpfI |
| 10 | DSH CLI Setup Guide for macOS 15 | [`dsh/DSH-CLI-Setup-macOS-15.md`](../dsh/DSH-CLI-Setup-macOS-15.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-24-dsh-cli-setup-macos-15/) | macOS CLI scene in Episode 5 — latest setup detail, own Tavily, default search off; docs in [episodes/05-dsh](episodes/05-dsh/) | Published in Episode 5 https://youtu.be/wNxkrawozJk |
| 11 | DeepSeek Harness (DSH) on Windows: Free LLM and Free Web Search (Desktop + TUI) | [`dsh/dsh-desktop-free-llm-free-search.md`](../dsh/dsh-desktop-free-llm-free-search.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-19-deepseek-harness-dsh-windows-11-tui/) | Series Episode 5 — Win11 desktop+TUI detailed setup, capped key, own Tavily pinned, default search off | Published https://youtu.be/wNxkrawozJk |
| 12 | My Free DSH Setup Billed Me $3.99: Fixing Web Search on Windows | [`dsh/dsh-desktop-free-llm-free-search.md`](../dsh/dsh-desktop-free-llm-free-search.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-21-dsh-free-search-billing-fix/) | Setup detail folded into Episode 5; history not narrated in the short video | Published in Episode 5 https://youtu.be/wNxkrawozJk |
| 13 | Google Antigravity (`agy`) Master Intro Guide for Free Accounts | [`agy/README.md`](../agy/README.md) | — | Free-account tour | Planned |
| 14 | Master Review Guide: AI Assistants & Computer Use on macOS 13 (Intel x86_64) | [`compute-use/macos-13-intel-ai-assistants-guide.md`](../compute-use/macos-13-intel-ai-assistants-guide.md) | — | What still works on Intel macOS 13 | Planned |
| 15 | Deep Research: How Codex's Built-in `search_service` Works for Free Alongside Paid Third-Party Models | [`codex/codex-serarch-service-free.md`](../codex/codex-serarch-service-free.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-22-codex-search-service-free-third-party-models/) | Search scene in Episode 2 | Published in Episode 2 https://youtu.be/JhWF59bUJCg |
| 16 | Master Guide: GitHub Copilot Free + OpenRouter BYOK + Tavily MCP in VS Code (macOS 13) | [`copilot/macos-13-vscode-copilot-openrouter-tavily-guide.md`](../copilot/macos-13-vscode-copilot-openrouter-tavily-guide.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-23-vscode-copilot-free-openrouter-tavily-macos-13/) | Legacy-macOS variant, linked in Episode 3 | Published in Episode 3 https://youtu.be/DNKBpPIyreA |
| 17 | How to Install DeepSeek Harness (DSH) on macOS 13 and Set It Up for Free | [`dsh/How to Install DeepSeek Harness (DSH) on macOS 13 and Set It Up for Free.md`](../dsh/How%20to%20Install%20DeepSeek%20Harness%20%28DSH%29%20on%20macOS%2013%20and%20Set%20It%20Up%20for%20Free.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-17-deepseek-harness-dsh-macos-13-free/) | Legacy-macOS variant, linked in Episode 5 | Published in Episode 5 https://youtu.be/wNxkrawozJk |
| 18 | Codex CLI on WSL with OpenRouter (paid DeepSeek) and Tavily | [`codex/codex-openrouter-deepseek-tavily-guide.md`](../codex/codex-openrouter-deepseek-tavily-guide.md) | [blog](https://robertluwang.github.io/artark-ai/posts/2026-12-21-codex-cli-wsl-openrouter-deepseek-tavily/) | Superseded by the v2 profiles guide; kept as reference, not a planned episode | Reference |

Older demo folders in this repository (`gemini-api-demo/`, `chroma-api-demo/`, `gemini-app/`, `neo4j-api-demo/`, `blog/`) are notebook-era experiments, not master guides, so they are not on the roadmap. `grok/grok-buttons-vscode/` is the local extension that the Grok Build in VS Code guide covers, so it folds into that episode rather than standing alone.

## Status

| Video | Published | Link |
|---|---|---|
| I Audited Six Muse Skills and Installed Three | 2026-12-19 | https://youtu.be/mNltEhZTYIY |
| I Rejected Two 1 MB 3D Engines and Installed Blender Instead | 2026-12-19 | https://youtu.be/wUyMpAx7RUU |
| 32 Video Skills, 1 Pipeline: Muse Video-as-Code in 75 Seconds | 2026-12-25 | https://youtu.be/yCw_2fZfMi4 |
| Art, Not Slides: I Installed huashu-art-motion for Artistic Presentation Design | 2026-12-25 | https://youtu.be/n2QZHWqgpHY |
| 104 Skills, 3 Renderers, 1 Pipeline (full-length cut) | Not published | See [previous/05-muse-video-workflow-review](previous/05-muse-video-workflow-review/) |
| Episode 1: Claude Code Desktop, TUI & VS Code on Mac + Windows 11/WSL2 | 2026-12-25 | https://youtu.be/3c7R1hbgaFk |
| Episode 2: Codex Desktop, TUI & VS Code — Free First, DeepSeek Fallback | 2026-12-25 | https://youtu.be/JhWF59bUJCg |
| Episode 3: GitHub Copilot Free First — OpenRouter BYOK, Tavily & CLI (macOS + Win11/WSL2) | 2026-12-27 | https://youtu.be/DNKBpPIyreA |
| Episode 4: Grok Build Free First — OpenRouter Is CLI Only (macOS + Win11/WSL2) | 2026-12-27 | https://youtu.be/wX8yfswhpfI |
| Episode 5: DSH Free Setup — Own Tavily, Default Search Off (Win11 + macOS) | 2026-12-28 | https://youtu.be/wNxkrawozJk |

## A note on numbers

I only put a number on screen when I measured it or read it in the tool's own documentation. When a 'free' setup bills me anyway, I say so and film the correction — the DSH episode shows the capped, pinned setup that keeps search free.

## Naming and timestamps

Folders keep a stable number-plus-slug name (`episodes/01-claude-code/`) — the number is series order, and the name never changes on publish or re-upload. Timestamps live in each folder's `metadata.md` front matter instead: `published_at`, `updated_at` (with an `update_note` when a correction re-uploads), `video_id`, `url`, and `duration`. The status table above is the chronological index.
