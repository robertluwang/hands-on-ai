# Fact pack — Episode 3 GitHub Copilot (from my published guides, Dec 2026)

Sources: my macOS 15 guide (published 23 Dec 2026,
2026-12-23-vscode-copilot-free-openrouter-tavily-macos-15) and my
Windows 11 / WSL2 guide (published 26 Dec 2026,
2026-12-26-github-copilot-openrouter-windows-11-wsl2). Numbers below
are as stated in those guides; re-check before reusing later.

- macOS setup: VS Code 1.151.1+ on macOS 15.8.5. Four lanes: Copilot
  Free (VS Code chat + completions, GitHub OAuth), OpenRouter BYOK
  (own key, own billing), Tavily MCP (silent search), Copilot CLI
  (terminal).
- Copilot Free: $0, no card; 2,000 inline completions/month; 200 AI
  credits/month for chat/edit/agent; resets 00:00 UTC on the 1st, no
  rollover. Auto = Copilot Fusion Standard routing; premium model
  selection disabled on Free.
- BYOK in VS Code: model picker → Manage Language Models (macOS) /
  Manage Models (Win11) → OpenRouter; enable/pin models; Responses
  endpoint for Agent. Inline completions keep using the Free
  allowance regardless of chat model.
- Tavily MCP: hosted or local; free 1,000 credits/month; disable the
  built-in browser tool for quiet search.
- Copilot CLI: `copilot login`; keys in shell env, not
  ~/.copilot/*.json; wrapper disables built-in MCPs + direct URL
  fetch; never bake in --allow-all-tools; ~/.copilot/providers.json
  with wireModel for custom/:free slugs (e.g. deepseek/deepseek-v4-flash
  lane); ~/.copilot/mcp-config.json for Tavily; verify with
  `copilot -p "say ok"` per lane and /mcp show. Troubleshooting:
  400 invalid model ID → wireModel; no supported model → check the
  live OpenRouter catalog.
- Win11/WSL2 split: Local (Windows UI host: OpenRouter key in Windows
  Credential Manager, themes) vs Remote WSL (~/.vscode-server,
  workspace extensions, terminal). Both GitHub.copilot and
  GitHub.copilot-chat must be installed inside the WSL remote context
  to appear on a WSL folder.
- Win11 400 model-not-supported fix: update chat extension, brand-new
  thread, remove stale model-pinning settings, re-sign-in + Reload
  Window.
- Harness switcher: Local (Windows UI, BYOK supported on WSL folders),
  Copilot (active host, BYOK blocked in WSL), Background + Cloud
  (GitHub models only). On a WSL folder new chats default to the
  Copilot harness, which cannot see the Windows-stored BYOK key —
  switch harness to Local, then pick the OpenRouter model. Local
  Windows folder: either harness works.
- Model rules: never pick :batch models (404/502 in chat); Agent mode
  needs wrench/tool-support models.
- DeepSeek V4 Flash on OpenRouter: headline $0.07 in / $0.14 out per
  million tokens, 25 Dec 2026 (same dated figure as Episode 2);
  providers vary.
