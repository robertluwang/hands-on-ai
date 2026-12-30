# Pi Agent — Master Setup Guide for macOS

A complete guide to installing and configuring **Pi**, the terminal-based AI coding agent, on macOS — from first install to OpenRouter models and Tavily web-search MCP.

---

## 1. Overview

Pi is an extensible AI agent that runs in your terminal. It works with a goal and a working folder: it can inspect files, run shell commands, edit code, and work through multi-step tasks.

Core concepts:

| Concept | What it is | Where it lives |
|---|---|---|
| **Session** | A conversation with the agent, append-only | `~/.pi/agent/sessions/` |
| **Model** | The LLM that powers the agent (provider + model id) | Selected at runtime, stored in `auth.json` / env |
| **MCP servers** | External tools (search, files, etc.) exposed to the agent | `~/.pi/agent/mcp.json` (user-level) or `.pi/mcp.json` (project) |
| **Extensions** | Plugins that add tools, skills, MCP servers, themes | Declared in `~/.pi/agent/settings.json` |
| **Skills** | Prompt-packaged instructions loaded on demand | `~/.agents/skills/` |
| **Project trust** | Per-folder consent needed before project config/tools load | `~/.pi/agent/config.json` |

Key directories:

```text
~/.pi/agent/
├── auth.json            # provider credentials (API keys, OAuth)
├── settings.json        # user defaults (provider/model, thinking), extensions
├── models-store.json    # cached model catalogs (e.g. OpenRouter)
├── mcp.json             # user-level MCP servers
├── sessions/            # session transcript files (.jsonl)
├── install/             # the installed pi binary + bundled docs
└── bin/                 # launchers
```

---

## 2. Install the CLI

Pi runs on **Node.js 22.19+** (npm route) or with a standalone installer that pins all dependencies.

### Option A — Official installer (recommended)

```bash
curl -fsSL https://pi.dev/install.sh | sh
```

Update later with:

```bash
pi update
```

### Option B — npm (requires Node 22.19+)

```bash
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

Update with:

```bash
npm update -g @earendil-works/pi-coding-agent
```

### Option C — Nix

```bash
nix profile install github:earendil-works/pi
```

*(Nix installs update with `nix profile upgrade pi`, not `pi update`.)*

### Verify

```bash
pi --version
pi --help
```

---

## 3. Configure an OpenRouter model

OpenRouter gives you one API key for hundreds of models. Pi authenticates with the `OPENROUTER_API_KEY` or a browser login.

### 3.1 Get a key

1. Sign up at <https://openrouter.ai> and create an API key.
2. Add it to your shell profile (so every terminal has it):

```bash
# ~/.bashrc
export OPENROUTER_API_KEY="sk-or-v1-your-key"
```

Reload your shell:

```bash
source ~/.bashrc
```

Verify it is set without printing it:

```bash
[ -n "$OPENROUTER_API_KEY" ] && echo "key present (${#OPENROUTER_API_KEY} chars)"
```

### 3.2 Let Pi use the key

```bash
pi auth login openrouter --api-key
```

or start Pi and run `/login openrouter` at the prompt. Pi writes the credential to `~/.pi/agent/auth.json`.

> **Note:** OpenRouter has no account sign-in flow — it always asks for an API key. The API key can also be supplied purely through the env var with no stored credential, which is a common CI-safe setup.

### 3.3 Pick a model

Start Pi and press **Ctrl+K** (or the model picker key) to browse models. With a key set, Pi lists **only** the OpenRouter chat models your key may use, with context size, max output, and prices (from OpenRouter's `/models/user` endpoint).

Models use the `provider/model` id — for example, DeepSeek V4 Flash via OpenRouter:

```
~deepseek/deepseek-v4-flash-latest
```

Check the current selection from any shell:

```bash
echo "${PI_PROVIDER}/${PI_MODEL}"
```

`PI_PROVIDER` and `PI_MODEL` are set for each command Pi runs and resolve live — switching models changes the next shell command without restarting.

### 3.4 Set the default model

Pi's `defaultProvider` / `defaultModel` settings default to **`Automatic`**: at startup Pi detects the first provider with *usable authentication*, and a cached model catalog, and picks that provider (and one of its chat models) as the default. Nothing is persisted until you save it.

How detection works:

1. Pi looks for providers with usable authentication — a stored `auth.json` credential, an `apiKey` in `models.json`, or the provider's environment variable (e.g. `OPENROUTER_API_KEY`).
2. With several candidates, the provider that also has a cached catalog wins. Example: if only OpenRouter's catalog exists in `models-store.json` (fetched from `/models/user` on first login), OpenRouter becomes the default provider out of the box — that's why a fresh setup "just picks" openrouter even with no saved config.

To pin a deterministic default, use either method:

**Interactive (Ctrl+S):**

```text
/model   →  pick a model  →  Ctrl+S   saves it as the default for new sessions
/thinking → choose level →  Ctrl+S   saves the startup thinking level
```

**Manual — edit `~/.pi/agent/settings.json`:**

```json
{
  "defaultProvider": "openrouter",
  "defaultModel": "~deepseek/deepseek-v4-flash-latest",
  "defaultThinkingLevel": "medium"
}
```

Notes:

- The saved default applies to **new sessions only**; your current session keeps its own model.
- Changing the model mid-session (without Ctrl+S) is recorded in that session and restored when you resume it — separate from the default.
- Inspect the live selection from any shell: `echo "${PI_PROVIDER}/${PI_MODEL}"`.

### 3.5 Override the model per launch

```bash
pi --model "~deepseek/deepseek-v4-flash-latest"
# with a reasoning level:
pi --model "sonnet:high"
```

### 3.6 Advanced: custom OpenRouter base URL

If you use a proxy or a different OpenRouter environment, configure it in `models.json` (per-provider config file):

```json
{
  "openrouter": { "baseUrl": "https://us.openrouter.ai/api/v1" }
}
```

When the base URL rejects the key at `/models/user`, Pi falls back to listing every OpenRouter model.

---

## 4. Install Tavily MCP (web search + fetch)

[MCP](https://modelcontextprotocol.io) (Model Context Protocol) exposes external tools to the agent. Tavily adds live web search, page extraction, crawling, and research tools.

### 4.1 Get a Tavily key

Sign up at <https://app.tavily.com/> (free tier available), then export the key:

```bash
# ~/.zshrc
export TAVILY_API_KEY="tvly-your-key"
source ~/.zshrc
```

### 4.2 Add the remote MCP server (recommended)

No local process, no key stored in a config file — Pi reads the key from the environment at connection time:

```bash
pi mcp add tavily --url https://mcp.tavily.com/mcp --bearer-token-env-var TAVILY_API_KEY
```

This writes `~/.pi/agent/mcp.json`:

```json
{
  "mcpServers": {
    "tavily": {
      "url": "https://mcp.tavily.com/mcp",
      "headers": {
        "Authorization": "Bearer ${TAVILY_API_KEY}"
      }
    }
  }
}
```

### 4.3 Alternative: local stdio server

If you prefer a local process with the key embedded in the config:

```bash
pi mcp add tavily --env TAVILY_API_KEY=paste-your-key-here -- npx -y tavily-mcp@latest
```

### 4.4 Verify

```bash
pi mcp list
```

Expected output:

```
tavily: connected, 5 tools (global)
  https://mcp.tavily.com/mcp
  tools: tavily_search, tavily_extract, tavily_crawl, tavily_map, tavily_research
```

Inside a running session, `/mcp` shows live connection state, tools, and lets you reconnect or toggle servers. If you added the server mid-session, reload to pick it up: **`/reload`** (or start a new session).

### 4.5 Use it

In a session, the agent can call `tavily_search`, `tavily_extract`, etc. directly:

- `tavily_search` — live web search with answers and sources
- `tavily_extract` — fetch and read a specific page
- `tavily_research` — multi-query deep research
- `tavily_crawl` / `tavily_map` — crawl and map sites

You can also verify the key without Pi:

```bash
curl -s -X POST "https://api.tavily.com/search" \
  -H "Content-Type: application/json" \
  -d "{\"api_key\":\"$TAVILY_API_KEY\",\"query\":\"test\",\"max_results\":1}"
```

---

## 5. Sessions & export

### Where sessions live

```text
~/.pi/agent/sessions/<encoded-cwd>/<timestamp>_<uuid>.jsonl
```

Sessions append JSONL events; you can resume or branch them.

### Export to HTML

```bash
pi --export ~/.pi/agent/sessions/<dir>/<file>.jsonl ~/chat-export.html
```

Inside a running session, use the `/export` command in the TUI. The output is a standalone HTML file — open it in any browser.

### Continue a past session

```bash
pi -c <session-id>        # continue (see `pi --help` for the exact flag)
```

---

## 6. Extras

### MCP server management

```bash
pi mcp list                          # status + tools of every server
pi mcp add <name> -- <cmd> [args...] # local stdio server
pi mcp add <name> --url <url>        # remote server
pi mcp remove <name>
pi mcp login|logout <server>         # OAuth for a server
```

- User-level servers: `~/.pi/agent/mcp.json`
- Project-level servers: `.pi/mcp.json` inside the project (loads only after you grant project trust)
- Server logs append to `~/.pi/agent/mcp.log` (rotates at 5 MB)

### Extensions

```bash
pi list                 # installed extension sources
pi install <source>     # install an extension
pi remove <source>
pi update               # update pi + extensions
```

### Key environment variables

| Variable | Purpose |
|---|---|
| `OPENROUTER_API_KEY` | OpenRouter auth |
| `TAVILY_API_KEY` | Tavily MCP auth (`${TAVILY_API_KEY}` placeholder in `mcp.json` is resolved from env) |
| `PI_PROVIDER` / `PI_MODEL` | Currently selected provider/model — set per command, read in shell scripts |
| `PI_SESSION_FILE` / `PI_SESSION_ID` | Active session location / id |
| `PI_REASONING_LEVEL` | Reasoning effort for the selected model |

Resolution order for credentials: environment variables override stored credentials, and both work — Pi never logs secrets.

---

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| `pi: command not found` | Recheck your shell PATH; reinstall with the installer script |
| Model picker is empty | `OPENROUTER_API_KEY` not in env of the launching shell — `source ~/.zshrc`, check with `[ -n "$OPENROUTER_API_KEY" ]` |
| MCP server won't connect | `pi mcp list` to see the error; check `~/.pi/agent/mcp.log`; verify the env var resolves (placeholder `${TAVILY_API_KEY}` fails silently otherwise) |
| New MCP server not visible in a running session | Run `/reload` or start a new session — the tool set is bound at session start |
| `pi mcp list` exits 1 | An entry is invalid or a server is down; it still prints each server's state |
| Exports missing | Session files are append-only JSONL under `~/.pi/agent/sessions/`; uninstall does **not** delete this directory |

### Security notes

- MCP servers are **trusted code**: a user-level server applies in every project, and project servers load only after you trust that project.
- Prefer remote servers with `--bearer-token-env-var` over embedding keys in `mcp.json`; if you do embed, keep it in the user-level file, not in a shared repo's `.pi/mcp.json`.

---

## 8. Quick reference

```bash
# install / update
curl -fsSL https://pi.dev/install.sh | sh && pi update

# openrouter
export OPENROUTER_API_KEY="sk-or-..."
pi auth login openrouter --api-key
echo "${PI_PROVIDER}/${PI_MODEL}"

# tavily
export TAVILY_API_KEY="tvly-..."
pi mcp add tavily --url https://mcp.tavily.com/mcp --bearer-token-env-var TAVILY_API_KEY
pi mcp list

# sessions
pi --export <session.jsonl> <out.html>

# inside a session
/help  /mcp  /reload  /export  /login <provider>  /logout <provider>
```

That's it — Pi with an OpenRouter model and Tavily web search on macOS. 
