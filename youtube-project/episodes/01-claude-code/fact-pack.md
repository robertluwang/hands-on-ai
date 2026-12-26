# Fact pack — Episode 1 (checked 25 Dec 2026 unless dated otherwise)

## Sources
- Desktop macOS guide, tested 2026-12-25 (Claude.app v20.3155.1):
  claude/claude-master-guide-macos.md
- TUI macOS guide (Claude Code 2.1.353, Tavily plugin 2.4.3):
  claude/claude-master-guide-macos-tui.md
- WSL2 guide (Claude Code 2.1.353): claude/claude-master-guide-wsl.md
- VS Code macOS, verified 24 Dec 2026 (extension anthropic.claude-code
  2.1.357): opencode/claude-vs-opencode-vscode.md
- Desktop gateway + VS Code WSL remote behaviour: Anthropic docs checked
  25 Dec 2026 (claude.com/docs/third-party/claude-desktop/gateway).

## Verified
- Model story is paid only: `deepseek/deepseek-v4-flash` via OpenRouter,
  1M context, tools + parallel tool calls. Headline $0.07 in / $0.14 out per
  1M tokens on 25 Dec 2026 (providers vary; guides carry no price, so the
  date stamp stays on screen).
- Gateway base URL `https://openrouter.ai/api`, never `/api/v1`
  (Claude Code appends `/v1/messages`; double v1 = 404).
- Desktop: Developer Mode → Configure Third-Party Inference → gateway.
  Same path macOS and Windows 11; tested hands-on on macOS.
- macOS TUI/VS Code auth: apiKeyHelper; WSL2 auth: ANTHROPIC_AUTH_TOKEN
  from a chmod 600 key file, ANTHROPIC_API_KEY blanked.
- Shared `~/.claude/settings.json` across Desktop Code tab, TUI, VS Code.
- VS Code on Windows: install extension in the WSL remote window; settings
  live in the WSL home.
- Tavily: plugin + tvly in TUI/VS Code; Desktop chat uses a NEW blank
  Managed MCP server named tavily (https://mcp.tavily.com/mcp/, Streamable
  HTTP, Authorization Bearer header, OAuth None, Default On, Egress allows
  mcp.tavily.com) — do not modify the built-in Web search entry;
  built-in WebSearch/WebFetch denied;
  OpenRouter server-side search tools off.

## Gaps / compromises
- Windows Desktop gateway path from Anthropic docs, not hands-on tested.
- VS Code WSL remote procedure from Anthropic docs + guide shortcuts,
  not a fresh Win11 test.
- behavesAs differs between guides (claude-sonnet-5 vs [1m] variant);
  video uses the [1m] form from the TUI/WSL guides.
