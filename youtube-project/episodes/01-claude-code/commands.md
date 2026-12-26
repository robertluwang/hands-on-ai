# Commands — Episode 1 Claude Code (placeholders only)

Model everywhere: paid `deepseek/deepseek-v4-flash` via OpenRouter.
Gateway base URL: `https://openrouter.ai/api` (never `/api/v1`).

## Desktop — macOS and Windows 11

1. Install Claude Desktop from claude.com/download, launch it.
2. Help → Troubleshooting → Enable Developer Mode.
3. Developer → Configure Third-Party Inference…
4. Provider: gateway · Base URL: `https://openrouter.ai/api` ·
   API key: `<YOUR_OPENROUTER_API_KEY>`
5. Apply Changes → Save & Restart. Fully quit and relaunch after config changes.

## TUI — macOS

```bash
curl -fsSL https://claude.ai/install.sh | bash
claude --version
```

Key in `~/.bashrc` (chmod 600): `export OPENROUTER_API_KEY=<YOUR_OPENROUTER_API_KEY>`
Auth via `~/.claude/api-key-helper.sh` (chmod 700), referenced as `apiKeyHelper`
in `~/.claude/settings.json`, with `ANTHROPIC_BASE_URL=https://openrouter.ai/api`
and every model alias pinned to `deepseek/deepseek-v4-flash`.
Do not also set `ANTHROPIC_AUTH_TOKEN` — helper or token, not both.

## TUI — Windows 11 / WSL2

```bash
# inside WSL2 Ubuntu, projects in ~ not /mnt/c
curl -fsSL https://claude.ai/install.sh | bash
mkdir -p ~/.config/openrouter && umask 077
printf '%s' '<YOUR_OPENROUTER_API_KEY>' > ~/.config/openrouter/api_key
chmod 600 ~/.config/openrouter/api_key
```

```bash
# ~/.bashrc
export OPENROUTER_API_KEY="$(tr -d '\r\n' < ~/.config/openrouter/api_key)"
export ANTHROPIC_BASE_URL="https://openrouter.ai/api"
export ANTHROPIC_AUTH_TOKEN="$OPENROUTER_API_KEY"
export ANTHROPIC_API_KEY=""
export PATH="$HOME/.local/bin:$PATH"
```

`~/.claude/settings.json`: `"model": "deepseek/deepseek-v4-flash"`,
`autoCompactWindow: 1048576`, modelPicker entry labelled
"DeepSeek V4 Flash (paid)" with `behavesAs: "claude-sonnet-5[1m]"`,
`permissions.deny: ["WebSearch", "WebFetch"]`.
If a Claude account login is cached, run `/logout` inside `claude`, restart.

## VS Code plugin — macOS and WSL2

- Install Anthropic's extension `anthropic.claude-code`.
- macOS: install locally; it reads `~/.claude/settings.json`.
  Launch with `source ~/.bashrc && code .` if keys come from the shell.
- Windows 11: open the project in a WSL remote window and install the
  extension on the WSL side, so settings live in the WSL home.
- After editing settings: Developer: Reload Window. Verify with `/status`.

## Tavily search

```bash
npm install -g @tavily/cli
export TAVILY_API_KEY=<YOUR_TAVILY_API_KEY>
tvly search "Claude Code web search" --max-results 5 --json
claude plugin marketplace add tavily-ai/skills
claude plugin install tavily@tavily-plugins
```

Desktop chat tab: do NOT modify the built-in Web search entry. Developer →
Configure Third-Party Inference… → MCP SERVERS → Managed MCP servers →
+ Add server → blank entry: name `tavily`, URL `https://mcp.tavily.com/mcp/`,
Transport Streamable HTTP, Headers `Authorization: Bearer <your-tavily-key>`,
OAuth None, Default state On → Save Changes → Apply Changes → Egress tab:
allow `mcp.tavily.com` if outbound restricted. Also turn OFF OpenRouter server-side Web
Search / Web Fetch (Settings → Tools → Server Tools).

## Verify, every surface

`/status` shows base URL `https://openrouter.ai/api` and no Claude account
login · `/model` shows DeepSeek V4 Flash (paid) · a short prompt appears in
openrouter.ai/activity under `deepseek/deepseek-v4-flash`.
Set a per-key credit limit in OpenRouter.
