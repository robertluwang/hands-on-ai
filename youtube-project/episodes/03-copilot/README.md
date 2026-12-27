# Episode 3 — GitHub Copilot: Free First, Four Lanes

I set up GitHub Copilot four ways — Copilot Free in VS Code, my own
OpenRouter key as the bring-your-own-key lane, Tavily for quiet search,
and the Copilot CLI in the terminal — on macOS 15 and on Windows 11
with WSL2.

macOS is the simple side: everything lives in one home. Windows splits
VS Code in two: the Local side is the Windows host (interface, themes,
my OpenRouter key in Windows Credential Manager), and the Remote side
is WSL2 (files, workspace extensions, terminal). Two traps follow from
that split: both Copilot extensions must be installed inside the WSL
remote context, and on a WSL folder I switch the harness from Copilot
to Local before picking an OpenRouter model, because the Copilot
harness cannot see the Windows-stored key.

## My guides for this episode

- VS Code + Copilot Free + OpenRouter + Tavily on macOS 15:
  https://robertluwang.github.io/artark-ai/posts/2026-12-23-vscode-copilot-free-openrouter-tavily-macos-15/
- GitHub Copilot + OpenRouter on Windows 11 / WSL2:
  https://robertluwang.github.io/artark-ai/posts/2026-12-26-github-copilot-openrouter-windows-11-wsl2/
- Older Mac? The macOS 13 variant:
  https://robertluwang.github.io/artark-ai/posts/2026-12-23-vscode-copilot-free-openrouter-tavily-macos-13/

## Coverage

| Lane | macOS 15 | Windows 11 / WSL2 |
|---|---|---|
| Copilot Free (chat + completions) | GitHub sign-in, Auto | GitHub sign-in, Auto; extensions inside WSL |
| OpenRouter BYOK | Model picker → Manage Language Models | Same picker; key on Windows host, harness set to Local |
| Tavily MCP search | Hosted or local, browser tool disabled | Same, per my Win11 guide |
| Copilot CLI | Terminal, keys in shell env | Terminal in WSL2, keys in shell env |

Free first: Copilot Free is $0 with no card — 2,000 inline completions
and 200 AI credits a month, resetting 00:00 UTC on the 1st. OpenRouter
is paid bring-your-own-key; DeepSeek V4 Flash headline $0.07 in /
$0.14 out per million tokens on 25 Dec 2026, providers vary.
