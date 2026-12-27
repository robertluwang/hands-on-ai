# Commands — Episode 3 GitHub Copilot

Keys are placeholders. Use your own, keep them out of repos and
screenshots, and set a per-key credit limit on OpenRouter.

## VS Code (macOS 15 and Windows 11 / WSL2)

1. Sign in to Copilot with GitHub (Copilot Free, Auto model).
2. Bring your own key: model picker → Manage Language Models
   (macOS) / Manage Models (Win11) → OpenRouter → add
   `YOUR_OPENROUTER_API_KEY`, enable and pin your models. Use the
   Responses endpoint for Agent mode.
3. Tavily MCP: add the Tavily server (hosted or local) with
   `YOUR_TAVILY_API_KEY`; disable the built-in browser tool.
4. Windows 11 only: install both `GitHub.copilot` and
   `GitHub.copilot-chat` inside the WSL remote context, and on a WSL
   folder switch the harness to **Local** before picking an
   OpenRouter model.

## Copilot CLI

```bash
copilot login                 # free GitHub sign-in
export OPENROUTER_API_KEY="YOUR_OPENROUTER_API_KEY"
export TAVILY_API_KEY="YOUR_TAVILY_API_KEY"
copilot -p "say ok"           # verify each lane
```

- Keys live in the shell environment, never in `~/.copilot/*.json`.
- `~/.copilot/providers.json`: custom/:free slugs need a `wireModel`
  entry (a 400 invalid-model-ID error usually means it is missing).
- `~/.copilot/mcp-config.json`: Tavily server entry; check with
  `/mcp show` inside the CLI.
- My wrapper disables the built-in MCP servers and direct URL fetch.
  Never bake in `--allow-all-tools`.

## Fixes

- 400 model-not-supported (Win11): update the chat extension, start a
  brand-new thread, remove stale model-pinning settings, re-sign-in,
  Reload Window.
- Never pick `:batch` models for chat (404/502). Agent mode needs a
  wrench/tool-support model.
- "No supported model" in the CLI: check the live OpenRouter catalog
  for the current slug.
