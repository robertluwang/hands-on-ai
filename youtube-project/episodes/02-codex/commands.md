# Commands — Episode 2 Codex

Keys are placeholders. Use your own, keep them out of repos and screenshots,
and set a per-key credit limit on OpenRouter.

## Desktop on Windows 11

```powershell
setx OPENROUTER_API_KEY "sk-or-<your-key>"
```

`C:\Users\<you>\.codex\config.toml` — top-level keys above the first
`[table]` header:

```toml
model_provider = "openrouter"
model = "deepseek/deepseek-v4-flash"
model_catalog_json = 'C:\Users\<you>\.codex\models.json'

[model_providers.openrouter]
name = "openrouter"
base_url = "https://openrouter.ai/api/v1"
env_key = "OPENROUTER_API_KEY"
wire_api = "responses"
supports_websockets = false
```

Restart properly after every config change: quit, end Codex/ChatGPT
processes in Task Manager, reopen, new chat. Verify on
https://openrouter.ai/activity — the DeepSeek slug proves the route.

## Terminal (WSL2 tested; same profiles on macOS)

```bash
npm install -g @openai/codex
codex --version
codex doctor
codex login            # free ChatGPT account, default lane
codex                  # free lane
codex -p openrouter   # paid OpenRouter lane
```

`~/.codex/openrouter.config.toml`:

```toml
model_provider = "openrouter"
model = "deepseek/deepseek-v4-flash"
model_catalog_json = "~/.codex/models.json"
model_reasoning_effort = "none"

[model_providers.openrouter]
name = "OpenRouter"
base_url = "https://openrouter.ai/api/v1"
env_key = "OPENROUTER_API_KEY"
wire_api = "responses"
requires_openai_auth = false
```

Keep the base `~/.codex/config.toml` provider-neutral. Keys live in a
private env file (`chmod 600`), never in config or repos.

## VS Code

- On Windows 11 I install the official `openai.chatgpt` extension
  inside the Remote-WSL window, so the plugin runs in WSL2 and shares
  the WSL `~/.codex` config with my terminal Codex (the Linux binary).
  Only the desktop app is native Win11 with Windows-home config.
- My rule from Win11 testing: all agents go through the Remote WSL
  extension — no config on Win11 native PowerShell.
- Sidebar: default ChatGPT account. Paid lane: `codex -p openrouter`
  in the terminal.
- Save open files before prompting; review diffs in Source Control.

## Search

```bash
tvly --status
tvly search "OpenRouter Responses API" --max-results 1 --json
```
