# Claude Code TUI on macOS with OpenRouter (DeepSeek V4 Flash) and Tavily Web Search

A practical setup guide for running the **Claude Code terminal UI (`claude`)** on macOS against a paid DeepSeek V4 Flash model through OpenRouter, with Tavily as the only web search and fetch path.

- **Tested on:** macOS (Darwin 24.6.0), Bash, Claude Code **2.1.353** (native install at `~/.local/bin/claude`), Tavily plugin `tavily@tavily-plugins` **2.4.3**.
- **Scope:** OpenRouter, the paid `deepseek/deepseek-v4-flash` model, and Tavily.
- **Shared config:** the TUI and the Claude Desktop **Code tab** read the same `~/.claude/settings.json`. Configuring one configures the other. For the desktop app / Chat tab see `claude-master-guide-macos.md`.
- **Placeholders:** `<...>` marks a value you supply. Never paste real keys into shared files, screenshots, or chat.

---

## 1. How the pieces fit

```
terminal (bash)
  │  claude   /   claude-or
  ▼
Claude Code TUI  (native install: ~/.local/bin/claude, v2.1.353)
  │  reads ~/.claude/settings.json
  │    env: ANTHROPIC_BASE_URL = https://openrouter.ai/api
  │    apiKeyHelper → ~/.claude/api-key-helper.sh → OPENROUTER_API_KEY (lines in ~/.bashrc)
  │
  ├── POST https://openrouter.ai/api/v1/messages ──► DeepSeek V4 Flash (paid)
  │
  └── Skill tavily:tavily-search / tavily:tavily-extract
         → tvly CLI  (~/.hermes/node/bin/tvly  →  @tavily/cli)
         → https://api.tavily.com   (TAVILY_API_KEY)
```

- Claude Code sends Anthropic-format requests to OpenRouter's Anthropic-compatible endpoint — no local proxy.
- The API key is supplied by **`apiKeyHelper`** (not `ANTHROPIC_AUTH_TOKEN`): the helper script prints the `OPENROUTER_API_KEY` value, and Claude Code sends it with the request.
- Built-in `WebSearch` / `WebFetch` are **denied**; Tavily plugin skills are the only web path.

---

## 2. Files on this Mac

| Path | Contents |
|---|---|
| `~/.local/bin/claude` | Claude Code native binary (v2.1.353) |
| `~/.claude/settings.json` | The core config: `apiKeyHelper`, `env`, `permissions`, `modelPicker`, `autoCompactWindow`, `enabledPlugins`, `extraKnownMarketplaces`, hooks, theme |
| `~/.claude/api-key-helper.sh` | Prints the OpenRouter key; reads `OPENROUTER_API_KEY` from `~/.bashrc` |
| `~/.bashrc` | `OPENROUTER_API_KEY=...` (file is chmod 600), PATH, `claude-or()` function |
| `~/.zshrc` | PATH only — **does not** define `claude-or` |
| `~/.hermes/node/bin/tvly` | `tvly` CLI (symlink → `@tavily/cli/dist/cli.js`), via `npm install -g @tavily/cli` |
| `~/.config/secrets/ai.env` | Optional secrets file sourced by `~/.bashrc` (where `TAVILY_API_KEY` can live) |
| `~/.claude/plugins/` + plugin cache | `tavily@tavily-plugins` v2.4.3 (marketplace `tavily-plugins` → GitHub `tavily-ai/skills`) |

Not present (optional, see §7): `~/.claude/CLAUDE.md`, `~/.claude/skills/`, `permissions.allow`, `CLAUDE_CODE_SUBAGENT_MODEL`.

---

## 3. Setup

### 3.1 Install Claude Code (native)

```bash
curl -fsSL https://claude.ai/install.sh | bash
claude --version          # → 2.1.353 (Claude Code)
```

The installer puts the binary in `~/.local/bin/claude`; make sure `~/.local/bin` is on `PATH` (it is exported in both `~/.bashrc` and `~/.zshrc` here).

### 3.2 Put the OpenRouter key in `~/.bashrc` (chmod 600)

```bash
# in ~/.bashrc (this file is chmod 600 on this Mac)
export OPENROUTER_API_KEY=<YOUR_OPENROUTER_API_KEY>
```

Also on this Mac:

```bash
export PATH="$HOME/.local/bin:$PATH"
export PATH="$(npm config get prefix)/bin:$PATH"     # puts tvly on PATH
[ -f ~/.config/secrets/ai.env ] && . ~/.config/secrets/ai.env   # extra secrets (e.g. TAVILY_API_KEY)
```

Rules that matter:

1. **Base URL is `https://openrouter.ai/api`, not `.../api/v1`** — Claude Code appends `/v1/messages`.
2. **Auth comes from `apiKeyHelper`** — do **not** also set `ANTHROPIC_AUTH_TOKEN` in the launcher or shell, or Claude Code prints:
   `⚠ Both ANTHROPIC_AUTH_TOKEN and apiKeyHelper set · auth may not work as expected`
3. **Keep the key file private.** `~/.bashrc` is mode 600 here. If you tighten further, move the key to a dedicated 600 file and point the helper at it.

### 3.3 The `apiKeyHelper` script — `~/.claude/api-key-helper.sh`

```sh
#!/bin/sh
# Read OPENROUTER_API_KEY from ~/.bashrc without executing the rest of the file
line=$(grep -E '^[[:space:]]*(export[[:space:]]+)?OPENROUTER_API_KEY=' "$HOME/.bashrc" 2>/dev/null | tail -n 1)
[ -n "$line" ] || exit 1
val=${line#*=}
val=$(printf '%s' "$val" | sed -e 's/[[:space:]]*$//' -e "s/^[\"']//" -e "s/[\"']\$//")
[ -n "$val" ] || exit 1
printf '%s\n' "$val"
```

```bash
chmod 700 ~/.claude/api-key-helper.sh
```

The helper greps the line and prints it, so the rest of `~/.bashrc` is never executed when Claude Code asks for the key.

### 3.4 `~/.claude/settings.json` — the core config

This is what makes the TUI (and the Desktop Code tab) use OpenRouter + DeepSeek + Tavily-only search:

```jsonc
{
  "apiKeyHelper": "<your-home>/.claude/api-key-helper.sh",   // absolute path — use your real home path

  "env": {
    "ANTHROPIC_BASE_URL": "https://openrouter.ai/api",
    "ANTHROPIC_MODEL": "deepseek/deepseek-v4-flash",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "deepseek/deepseek-v4-flash",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "deepseek/deepseek-v4-flash",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "deepseek/deepseek-v4-flash",
    "ANTHROPIC_SMALL_FAST_MODEL": "deepseek/deepseek-v4-flash",
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1"
  },

  "permissions": {
    "deny": ["WebSearch", "WebFetch"]
  },

  "modelPicker": {
    "options": [
      {
        "model": "deepseek/deepseek-v4-flash",
        "label": "DeepSeek V4 Flash (paid)",
        "description": "OpenRouter - 1M context, tools + parallel tool calls",
        "behavesAs": "claude-sonnet-5[1m]"
      }
    ]
  },

  "autoCompactWindow": 1048576,
  "theme": "light",

  "enabledPlugins": { "tavily@tavily-plugins": true },
  "extraKnownMarketplaces": {
    "tavily-plugins": { "source": { "source": "github", "repo": "tavily-ai/skills" } }
  }

  // plus: "hooks" — Orca agent hooks (SessionStart, UserPromptSubmit, Stop, SubagentStart/Stop,
  // TeammateIdle, PreToolUse, PostToolUse, …). They are unrelated to the OpenRouter/Tavily setup
  // but they do run in the TUI too. Keep them as-is if you use Orca.
}
```

What each part does:

| Setting | Purpose |
|---|---|
| `apiKeyHelper` | Script that prints the API credential. Claude Code sends its output with each request. Takes precedence over a `/login` session. |
| `env.ANTHROPIC_BASE_URL` | Sends all requests to OpenRouter's Anthropic-compatible endpoint. |
| `env.ANTHROPIC_MODEL` | Default model for new sessions (`provider/model` slug). |
| `env.ANTHROPIC_DEFAULT_OPUS/SONNET/HAIKU_MODEL`, `ANTHROPIC_SMALL_FAST_MODEL` | Map Claude model aliases (opus/sonnet/haiku, small/fast) to DeepSeek so internal use stays on it. |
| `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` | Turns off background non-essential traffic. |
| `permissions.deny` | Blocks the built-in web tools. Tavily replaces them (§4). |
| `modelPicker.options` + `behavesAs: "claude-sonnet-5[1m]"` | Adds the labelled entry to `/model` and assumes a 1M-context Sonnet-class model. |
| `autoCompactWindow` | 1048576 tokens — matches the 1M window. |
| `enabledPlugins` / `extraKnownMarketplaces` | Enables the Tavily plugin from the `tavily-ai/skills` GitHub marketplace. |

Notes:

- `model` is **not** set in this file (`null`); the model is pinned through `env.ANTHROPIC_MODEL`. Same effect as setting `"model": "deepseek/deepseek-v4-flash"` in the WSL guide.
- `theme` here is `light` (WSL guide shows `dark`).
- The paid slug contains no colon — keep `:free` variants out of `/model`.

### 3.5 Launcher: the `claude-or` function

Append to `~/.bashrc`:

```bash
# Claude Code via OpenRouter. Gateway + auth come from ~/.claude/settings.json
# (apiKeyHelper reads OPENROUTER_API_KEY from this file); do NOT set
# ANTHROPIC_AUTH_TOKEN here or Claude Code warns about the conflict.
claude-or() {
  claude "$@"
}
```

```bash
source ~/.bashrc
type claude-or     # → claude-or is a function
```

Why it is only a passthrough on this Mac: unlike the WSL setup (which sets `ANTHROPIC_BASE_URL` + `ANTHROPIC_AUTH_TOKEN` per launcher), the macOS config pins both the gateway and the credential in `~/.claude/settings.json` (`env` + `apiKeyHelper`). If the function also exported `ANTHROPIC_AUTH_TOKEN`, Claude Code shows the auth-conflict warning (it did — that is why this version has no env lines).

- `claude-or` lives in `~/.bashrc` only. `~/.zshrc` does **not** have it; in zsh use `claude` (already OpenRouter-pinned) or add the same function to `~/.zshrc`.
- The TUI and the Desktop Code tab behave the same because they share `~/.claude/settings.json`.

### 3.6 Tavily CLI + key

```bash
npm install -g @tavily/cli
which tvly        # → $(npm config get prefix)/bin/tvly  (here: ~/.hermes/node/bin/tvly)
```

The CLI is a Node script (`@tavily/cli`), **not** a pip package (`pip install tavily-cli` is the wrong installer).

Key: `export TAVILY_API_KEY=<YOUR_TAVILY_API_KEY>` (this Mac: via `~/.config/secrets/ai.env`, sourced from `~/.bashrc`). Keyless access is capped.

Verify:

```bash
tvly search "Claude Code web search" --max-results 3 --json
# → JSON with results[] (url/title/content/score), request_id, response_time
```

### 3.7 Tavily plugin (skills)

This Mac uses the plugin path (not standalone `~/.claude/skills/`, which does not exist):

```bash
claude plugin marketplace add tavily-ai/skills
claude plugin install tavily@tavily-plugins
claude plugin list
# → tavily@tavily-plugins   Version: 2.4.3   Scope: user   Status: ✔ enabled
```

Or inside the TUI: `/plugin install tavily@tavily-plugins` then `/reload-plugins`.

Skills exposed by the plugin: `tavily:tavily-search`, `tavily:tavily-extract`, `tavily:tavily-map`, `tavily:tavily-crawl`, `tavily:tavily-research`, `tavily:tavily-dynamic-search`, `tavily:tavily-cli`, `tavily:tavily-best-practices`.

Start a new session after installing — skills are discovered at session start.

### 3.8 Verify in the TUI

1. `claude-or` (or `claude`) → the banner should read `DeepSeek V4 Flash (paid) · API Usage Billing` and show **no auth warning**.
2. `/status` → base URL is `https://openrouter.ai/api`; credential is via the `apiKeyHelper` path (no claude.ai login).
3. `/model` → **DeepSeek V4 Flash (paid)** listed / selected.
4. Ask a web question (e.g. "Search the web for the latest stable release of <project> and cite the source") → the model loads a `tavily:*` skill, runs `tvly search ...`, cites a dated source.
5. Check <https://openrouter.ai/activity> → the turn appears under `deepseek/deepseek-v4-flash`.

---

## 4. Web search rules

- **Built-in `WebSearch` / `WebFetch` are denied** by `permissions.deny` → the TUI has no system search tool.
- **Only Tavily** is available through the plugin skills (`tavily:tavily-search`, `tavily:tavily-extract`, …), which call the `tvly` CLI.
- **Optional pre-approval** (not currently in `settings.json`): without allow rules, every `tvly` call prompts in default permission mode. To pre-approve, merge into `permissions`:

  ```jsonc
  "permissions": {
    "allow": [
      "Skill(tavily:tavily-search)",
      "Skill(tavily:tavily-extract)",
      "Bash(tvly *)"
    ],
    "deny": ["WebSearch", "WebFetch"]
  }
  ```

  Plugin skill names **must** carry the plugin prefix (`Skill(tavily:tavily-search)`); a bare `Skill(tavily-search)` does not match the namespaced skill.

- **Optional `~/.claude/CLAUDE.md`** (not currently present): add the web/fresh-data rules so every session knows to use Tavily skills, not built-ins.

---

## 5. Differences from the WSL guide

| Topic | WSL guide | This macOS TUI setup |
|---|---|---|
| Auth | `ANTHROPIC_AUTH_TOKEN` exported (or `claude-or` wrapper) | `apiKeyHelper` → `~/.claude/api-key-helper.sh` prints `OPENROUTER_API_KEY` |
| Key location | `~/.config/openrouter/api_key` (600) | `OPENROUTER_API_KEY=` line in `~/.bashrc` (file is 600) |
| `claude-or` | Wrapper exporting base URL + token | Passthrough `claude "$@"` (settings already pin gateway/auth) |
| Default model | `"model"` in `settings.json` | `env.ANTHROPIC_MODEL` (plus all alias vars) |
| Tavily install | `/plugin install tavily@claude-plugins-official` or `npx @tavily/cli init` / `~/.claude/skills` | Plugin `tavily@tavily-plugins` v2.4.3 from marketplace `tavily-ai/skills`; no `~/.claude/skills/` |
| `tvly` path | `~/.local/bin/tvly` | `~/.hermes/node/bin/tvly` (`npm config get prefix`/bin) |
| `permissions.allow` | set | not set (optional, see §4) |
| `~/.claude/CLAUDE.md` | present | not present (optional) |
| Shared with desktop | — | same `settings.json` as the Desktop Code tab |
| Hooks | — | Orca agent hooks present in `settings.json` |

---

## 6. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `⚠ Both ANTHROPIC_AUTH_TOKEN and apiKeyHelper set · auth may not work as expected` | A launcher/export sets `ANTHROPIC_AUTH_TOKEN` while `apiKeyHelper` is configured | Remove the token from the launcher — `claude-or` should be just `claude "$@"`. (Or, to use the token path, unset the `apiKeyHelper` setting.) |
| `Not logged in · Please run /login` | `apiKeyHelper` produced no key (missing executable, empty output, wrong path, no `OPENROUTER_API_KEY=` line in `~/.bashrc`) | Run `~/.claude/api-key-helper.sh` — it should exit 0 and print the key. Ensure the script is `chmod 700`, the `apiKeyHelper` path is absolute, and `~/.bashrc` has the `export OPENROUTER_API_KEY=...` line |
| `tvly: command not found` | `$(npm config get prefix)/bin` not on PATH | Export it in `~/.bashrc`; check `which tvly` |
| Skills not listed | Session started before install / plugin disabled | New session or `/reload-plugins`; `claude plugin list` should show `tavily@tavily-plugins` enabled |
| Model not found / wrong model | Env not reaching the session | Check `env` block in `settings.json`; `source ~/.bashrc`; `/status` and `/model` |
| Prompt on every `tvly` call | No allow rule for the skill/command | Add `permissions.allow` (§4) — note the plugin-prefixed names |
| Search returns stale/low-quality results | Too few results or weak source | Use `--max-results 5`–`10`, `--include-domains` for official sites; add `~/.claude/CLAUDE.md` fresh-data rules |
| 402 / rate limits | OpenRouter credits or rate limit | Check OpenRouter activity/credits |

**Caveats from testing:**

- Verified path: the **interactive TUI**. A nested non-interactive `claude -p` run from a subshell reported `Not logged in · Please run /login` even though the TUI works — if you script `claude -p`, test it in your own shell first.
- `claude-or` exists in bash (`~/.bashrc`) only; zsh users get `claude` (same config) unless the function is added to `~/.zshrc`.

---

## 7. Optional / not done on this Mac

- **`~/.claude/CLAUDE.md`** — global session rules (Web access via Tavily skills, Fresh data, Numbers). Missing today; add to make the "use Tavily, not built-in search" instruction explicit in every session.
- **`permissions.allow`** — pre-approve `Skill(tavily:tavily-search)`, `Skill(tavily:tavily-extract)`, `Bash(tvly *)` (namespaced for the plugin).
- **`CLAUDE_CODE_SUBAGENT_MODEL=deepseek/deepseek-v4-flash`** — pin subagents to DeepSeek as well.
- **Key hygiene** — move `OPENROUTER_API_KEY` from `~/.bashrc` to a dedicated `chmod 600` file and point the helper at it (WSL-guide style).

---

## 8. References

- OpenRouter, Claude Code integration: <https://openrouter.ai/docs/cookbook/coding-agents/claude-code-integration>
- OpenRouter models and pricing: <https://openrouter.ai/models>
- OpenRouter API keys: <https://openrouter.ai/settings/keys>
- Tavily, Claude Code integration: <https://docs.tavily.com/documentation/integrations/claude-code>
- Tavily, Agent Skills: <https://docs.tavily.com/documentation/agent-skills>
- Tavily CLI: <https://docs.tavily.com/documentation/tavily-cli>
- Claude Code authentication (precedence: AUTH_TOKEN → API_KEY → apiKeyHelper → …): <https://code.claude.com/docs/en/authentication>
- Claude Code settings reference (`apiKeyHelper`): <https://code.claude.com/docs/en/settings-reference>
- Companion guides: `claude-master-guide-wsl.md`, `claude-master-guide-macos.md` (desktop app)
