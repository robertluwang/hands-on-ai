# Claude Code on WSL2 with OpenRouter (DeepSeek V4 Flash) and Tavily Web Search

A practical setup guide for running Claude Code against a paid DeepSeek V4 Flash model through OpenRouter, with Tavily as the only web search and fetch path.

- **Tested on:** WSL2 (Ubuntu), Bash, Claude Code 2.1.353 (native install), Tavily CLI 0.1.x.
- **Scope:** OpenRouter, the paid `deepseek/deepseek-v4-flash` model, and Tavily. Other models and gateways are out of scope.
- **Placeholders:** `<...>` marks a value you supply. Never paste real keys into shared files, screenshots, or chat.

---

## 1. How the pieces fit

```
Claude Code (CLI) --Anthropic Messages protocol--> OpenRouter --> DeepSeek V4 Flash
      |
      +-- Skill: tavily-search / tavily-extract --> tvly CLI --> Tavily API
```

- Claude Code sends Anthropic-format requests to OpenRouter's Anthropic-compatible endpoint. No local proxy is needed.
- OpenRouter translates and routes the request to the DeepSeek model and bills your OpenRouter credits.
- Web access goes through Tavily skills that call the `tvly` CLI. Claude Code's built-in `WebSearch` and `WebFetch` are denied so there is one search path.

Claude Code is built for Anthropic models. OpenRouter documents guaranteed compatibility only with its Anthropic first-party provider, so expect some rough edges with other models. In this setup, tool calls and parallel tool calls on DeepSeek V4 Flash worked.

---

## 2. Prerequisites

| Item | Notes |
|---|---|
| WSL2 distro | Work inside the Linux filesystem (`~`), not under `/mnt/c`. File watching and performance are much better. |
| Claude Code | Native install: `curl -fsSL https://claude.ai/install.sh \| bash`. |
| OpenRouter account | Create an API key at <https://openrouter.ai/settings/keys> and add credits. Set a credit limit on the key. |
| Tavily account | Create an API key at <https://app.tavily.com>. The free tier is enough to start. |
| Node.js 20+ | Only needed if you install Tavily with `npx`. |

Confirm the model slug and current pricing on <https://openrouter.ai/models> before you start. Slugs and prices change.

---

## 3. Part A: OpenRouter with DeepSeek V4 Flash

### 3.1 Store the key outside your shell profile

A key written directly into `~/.bashrc` is easy to leak into a dotfiles repo, a gist, or a screenshot. Keep it in a separate file with tight permissions.

```bash
mkdir -p ~/.config/openrouter
umask 077
printf '%s' '<YOUR_OPENROUTER_API_KEY>' > ~/.config/openrouter/api_key
chmod 600 ~/.config/openrouter/api_key
```

If you edit the file from Windows, it may gain a trailing `\r`. The loader below strips `\r` and `\n`.

### 3.2 Add the environment variables

Append this block to `~/.bashrc`:

```bash
# --- Claude Code via OpenRouter ---
export OPENROUTER_API_KEY="$(tr -d '\r\n' < ~/.config/openrouter/api_key)"
export ANTHROPIC_BASE_URL="https://openrouter.ai/api"
export ANTHROPIC_AUTH_TOKEN="$OPENROUTER_API_KEY"
export ANTHROPIC_API_KEY=""
```

Reload the shell:

```bash
source ~/.bashrc
```

Rules that matter:

1. **Base URL is `https://openrouter.ai/api`, not `.../api/v1`.** Claude Code appends `/v1/messages`. Using `/api/v1` produces `/api/v1/v1/messages` and a 404.
2. **Use `ANTHROPIC_AUTH_TOKEN`, not `ANTHROPIC_API_KEY`, for the OpenRouter key.** The token is sent as a bearer header, which is what OpenRouter expects. `ANTHROPIC_API_KEY` is sent as `x-api-key` and is treated as a direct Anthropic credential.
3. **Define the key before it is used.** `ANTHROPIC_AUTH_TOKEN="$OPENROUTER_API_KEY"` expands when the file loads. If the key is defined later, the token is empty and every request fails with an auth error.
4. **Do not use a project `.env` file.** The native installer does not read it.
5. **About `ANTHROPIC_API_KEY`:** OpenRouter's guide says to set it to an empty string. If your build shows a conflict warning with the empty value, remove the line (or `unset ANTHROPIC_API_KEY`) and re-check with `/status` (section 3.5). Whichever works on your build, make sure no real Anthropic key is exported.

**Optional: scope it to one command.** If you also use other backends from the same machine, do not export these globally. Wrap them in a function so only that launcher uses OpenRouter:

```bash
claude-or() {
  ANTHROPIC_BASE_URL="https://openrouter.ai/api" \
  ANTHROPIC_AUTH_TOKEN="$(tr -d '\r\n' < ~/.config/openrouter/api_key)" \
  ANTHROPIC_API_KEY="" \
  claude "$@"
}
```

### 3.3 Clear any cached Anthropic login

A cached Anthropic login conflicts with gateway credentials. It can show up as confusing "model not found" errors.

1. Start `claude`.
2. Run `/logout` inside the session. (It is a slash command, not `claude /logout` in the shell.)
3. Quit and start `claude` again.

If you never logged in with an Anthropic account, skip this. If a real `ANTHROPIC_API_KEY` is exported in your shell, `/logout` does not remove it. Remove it from your profile.

### 3.4 Configure `~/.claude/settings.json`

This pins DeepSeek V4 Flash as the default model, adds it to the `/model` picker, and sets the context window.

```json
{
  "model": "deepseek/deepseek-v4-flash",
  "theme": "dark",
  "autoCompactWindow": 1048576,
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
  "permissions": {
    "deny": ["WebSearch", "WebFetch"]
  }
}
```

What each part does:

| Setting | Purpose |
|---|---|
| `model` | Default model for new sessions. The slug is `provider/model-name`. |
| `autoCompactWindow` | Context size (in tokens) at which Claude Code auto-compacts. `1048576` matches a 1M window. Lower it if you want to cap cost. |
| `modelPicker.options` | Adds a labelled entry to `/model`. `behavesAs` tells Claude Code which Claude model's capabilities to assume (here a 1M-context Sonnet-class model). |
| `permissions.deny` | Blocks the built-in web tools. Tavily replaces them (Part B). |

Notes:

- `modelPicker` and `behavesAs` were observed working on Claude Code 2.1.353. They are not described in OpenRouter's guide, so check them against your version's settings documentation if the picker entry does not appear.
- Claude Code assumes a 200k context window unless a model name ends in `[1m]`. If you set a model through an environment variable instead of `settings.json`, append `[1m]` to the slug (for example `deepseek/deepseek-v4-flash[1m]`). OpenRouter strips the suffix before routing.
- The paid slug has no colon. Variants such as `:free` contain a colon, and community reports say Claude Code's `/model` prompt drops everything after it. Set those through an environment variable instead. This was not re-tested here.

**Optional: keep every request on one model.** Claude Code uses a small model for background work and a separate model for subagents. To send those to DeepSeek as well, add to `~/.bashrc`:

```bash
export ANTHROPIC_DEFAULT_HAIKU_MODEL="deepseek/deepseek-v4-flash"
export CLAUDE_CODE_SUBAGENT_MODEL="deepseek/deepseek-v4-flash"
```

This is not part of the tested configuration. Check the OpenRouter Activity page after a session to confirm which models were billed.

### 3.5 Verify

Start a new session and run:

```
/status
```

Expected:

- `Auth token: ANTHROPIC_AUTH_TOKEN`
- `Anthropic base URL: https://openrouter.ai/api`
- No `Login method` line that names a Claude account.

Then run `/model`. DeepSeek V4 Flash (paid) should be listed and marked as selected. Send a short prompt, then open <https://openrouter.ai/activity>. The request should appear with the DeepSeek model and a cost.

### 3.6 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| 404 on every request | Base URL ends in `/v1` or lacks the scheme. | Use exactly `https://openrouter.ai/api`. |
| 401 or auth error | Token empty (key defined after use), wrong key, or CRLF in the key file. | Check `echo "${#ANTHROPIC_AUTH_TOKEN}"` prints a non-zero length. Fix load order. Strip `\r`. |
| "Model not found" for a valid slug | Cached Anthropic login or a real `ANTHROPIC_API_KEY` in the shell. | Section 3.3. Reload the shell. Re-check `/status`. |
| `/status` shows `ANTHROPIC_API_KEY` or a Claude account | Environment did not reach the session. | `source ~/.bashrc`, quit, relaunch `claude`. |
| 400 "Invalid model ID" | Typo in the slug, or `/` used where `:` belongs in a variant. | Copy the slug from the OpenRouter model page. |
| 400 about prompt caching | Some upstream providers reject Claude Code's caching hints. | Switch to a model or provider that supports it. DeepSeek V4 Flash worked without this error here. |
| 402 or "insufficient credits" | Credit balance or per-key limit reached. | Add credits or raise the key limit in OpenRouter. |
| 429 "rate-limited upstream" | The hosting provider is at capacity. | Read `retry_after_seconds` in the error, wait, and retry. |
| "No endpoints found" style errors | Account privacy or provider settings exclude every provider for the model. | Review <https://openrouter.ai/settings/privacy> and provider preferences. |
| Session compacts far too early | Context assumed to be 200k. | Use `behavesAs` with `[1m]` or append `[1m]` to the slug, and check `autoCompactWindow`. |

---

## 4. Part B: Tavily web search and extraction

Tavily is added as skills that run the `tvly` CLI. The skills teach the model when and how to call `tvly`. This setup uses skills and the CLI, not the Tavily MCP server, because every MCP tool schema is loaded into context on each session. Skills load only a short description until they are used.

### 4.1 Choose an install path

**Option 1: Official plugin (simplest).** Inside Claude Code:

```
/plugin install tavily@claude-plugins-official
/reload-plugins
```

If the marketplace is not found (new machine or CI):

```bash
claude plugin marketplace add anthropics/claude-plugins-official
```

Plugin skills are namespaced, for example `/tavily:tavily-search`.

**Option 2: CLI plus standalone skills (more control).** This is the path to use if you want to trim the skill set (section 4.4):

```bash
npx @tavily/cli init --agent claude-code
```

This installs `tvly`, signs you in, and installs the skills for Claude Code. To install skills only:

```bash
npx skills add tavily-ai/skills --skill tavily-search
```

Start a new session afterward. Skills are discovered at session start.

Skill names differ between releases. Older releases ship separate `tavily-search` and `tavily-extract` skills, plus others for crawl, map, and research. Current releases fold search, extract, map, and crawl into `tavily-search` and add `tavily-research`, `tavily-entity`, `tavily-list`, `tavily-monitor`, and `tavily-sdk`. Check what you actually have with `ls ~/.claude/skills`.

### 4.2 Authenticate

Pick one:

```bash
tvly login --api-key <YOUR_TAVILY_API_KEY>
```

or keep the key in a protected file and export it from `~/.bashrc`:

```bash
mkdir -p ~/.config/tavily && umask 077
printf '%s' '<YOUR_TAVILY_API_KEY>' > ~/.config/tavily/api_key
chmod 600 ~/.config/tavily/api_key
```

```bash
# in ~/.bashrc
export TAVILY_API_KEY="$(tr -d '\r\n' < ~/.config/tavily/api_key)"
```

Check the result:

```bash
tvly --status
tvly search "test query" --max-results 3 --json
```

Search and extract work without an account up to a usage cap. Map, crawl, and research need a sign-in.

### 4.3 Make `tvly` findable and pre-approved

1. **Put `~/.local/bin` on `PATH`** so the skill never needs to modify it:

   ```bash
   # in ~/.bashrc
   export PATH="$HOME/.local/bin:$PATH"
   ```

   The stock skill text tells the model to run `export PATH=...` when `tvly` is missing. Making that unnecessary lets you avoid approving that command.

2. **Pre-approve `tvly` and deny the built-in web tools** in `~/.claude/settings.json`. Merge this into the existing `permissions` block:

   ```json
   {
     "permissions": {
       "allow": [
         "Skill(tavily-search)",
         "Skill(tavily-extract)",
         "Bash(tvly *)"
       ],
       "deny": ["WebSearch", "WebFetch"]
     }
   }
   ```

   If you use the plugin, the skill names are namespaced, so adjust the `Skill(...)` entries to match what `/skills` shows.

   Do not allow `Bash(export *)`. A command that rewrites `PATH` before another command is the kind of pattern you should keep reviewing by hand.

### 4.4 Optional: trim the skills to save tokens

Every installed skill adds its description to the context at the start of each session. If you only need search and fetch, keep just those two and move the rest out of the skills folder:

```bash
mkdir -p ~/.claude/skills-disabled
cd ~/.claude/skills
mv tavily-best-practices tavily-cli tavily-crawl tavily-dynamic-search \
   tavily-map tavily-research ~/.claude/skills-disabled/ 2>/dev/null
```

Adjust the list to the folders that exist on your machine. To restore one, move it back and start a new session.

Side effects:

- Search and extract skills may link to a `tavily-cli` skill for "auth details". If you remove it, that link points at a missing file. It is only a hint and `tvly` still works.
- Re-running `tvly init` or updating the skills may reinstall what you moved and overwrite edits. Re-apply the trim and any edits afterward.

### 4.5 Optional: add a token budget to the search skill

Edit `~/.claude/skills/tavily-search/SKILL.md` and add a line under the quick-start heading:

```markdown
**Token budget:** use `--max-results 5` by default. Do not add
`--include-raw-content` unless full page text is required.
```

Choose the number deliberately:

- A limit of 3 saves tokens but raised the chance of a bad source winning. In one test, a stale aggregator page was one of three results and the model trusted it, which produced a wrong software version. A limit of 5, plus an instruction to prefer official sources, handles fast-changing facts better.
- The limit is guidance in the skill text. The model can ignore it, and smaller models are more likely to.

### 4.6 Add rules to `~/.claude/CLAUDE.md`

This file is loaded into every session. Keep it short. A generic version:

```markdown
# Web access

- The built-in WebSearch and WebFetch tools are disabled. Use the Tavily skills.
  - `/tavily-search <query>` to search the web.
  - `/tavily-extract <url>` to read a page.
- For a single known URL that returns data (a JSON API, a status endpoint),
  use `curl` directly. Do not wrap it in `tvly extract`.
- If a task needs no web data, answer without searching.
- Use options that match the data: `--topic news` for news, `--topic finance`
  for markets, `--time-range day|week|month|year` for recency.

# Fresh data

Applies to news, prices, versions, weather, scores, and events.

- Answer from a tool call made in this session, not from memory.
- Give the outlet name, link, and date for each claim. Drop results with no
  date or no named source.
- Label items from different dates. If sources disagree, search again instead
  of reporting both.
- State the date and time the data is from.

# Numbers

- Report numbers exactly as the source gives them.
- Do not convert units unless asked. If you convert, show the original too.
```

Add a line giving your time zone and city if answers depend on location. Do not tell the model to infer location from an IP address. VPN and overlay-network addresses resolve to wrong places.

### 4.7 Verify

In a new session:

1. Ask: `Search the web for the latest stable release of <some project> and cite the source.`
2. Confirm that the model loads the Tavily skill, runs `tvly search ...`, and cites a named, dated source.
3. Confirm it did not call `WebSearch` or `WebFetch`. Those should be refused.
4. Ask it to read one page: `/tavily-extract https://example.com`.

If every `tvly` call triggers a permission prompt, the `allow` rules are not matching. Check the exact skill and command names with `/permissions`.

### 4.8 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Skills not listed | Session started before install, or the plugin is disabled. | Start a new session or run `/reload-plugins`. Check `/plugin` and `ls ~/.claude/skills`. |
| `tvly: command not found` | `~/.local/bin` not on `PATH` in this shell. | Add it in `~/.bashrc` (section 4.3). |
| "Not signed in" on map, crawl, or research | No credential. | `tvly login --api-key ...` or set `TAVILY_API_KEY`. Check with `tvly --status`. |
| Search stops after a few requests | Keyless usage cap reached. | Sign in with an API key. |
| Prompt on every `tvly` call | Allow rule missing or mismatched. | Section 4.3. Verify with `/permissions`. |
| Wrong or stale answer to a version or price question | Too few results, or a low-quality source ranked high. | Raise `--max-results` to 5 to 10, add `--include-domains` for official sites, and keep the "fresh data" rules from section 4.6. |
| Model still tries built-in `WebSearch` | Deny rule missing or CLAUDE.md not loaded. | Check `permissions.deny` and that `~/.claude/CLAUDE.md` exists. |

---

## 5. Cost and safety checklist

- [ ] OpenRouter key has a credit limit. Review <https://openrouter.ai/activity> after a long session.
- [ ] API keys live in `chmod 600` files, not in `~/.bashrc`, not in `settings.json`, not in any repo.
- [ ] `~/.bashrc` is not committed to a dotfiles repo with secrets in it. If a key was ever exposed, revoke it and create a new one.
- [ ] Permission mode is `default`, so you see each action before it runs. Do not use auto-approve modes with a model you have not tested on your tasks.
- [ ] `WebSearch` and `WebFetch` are denied. Only `Bash(tvly *)` and the Tavily skills are pre-approved.
- [ ] Be aware of what leaves the machine. Prompts, file contents the model reads, and tool output are sent to OpenRouter and the model provider. Search queries go to Tavily. Check each provider's data and logging settings before using this on private code.
- [ ] Share logs and screenshots only after removing keys, user names, host names, and internal paths.

---

## 6. File map

All paths are under your home directory.

| Path | Contents |
|---|---|
| `~/.bashrc` | Environment variables and optional launcher functions. No secrets. |
| `~/.config/openrouter/api_key` | OpenRouter key (`chmod 600`). |
| `~/.config/tavily/api_key` | Tavily key (`chmod 600`), if you do not use `tvly login`. |
| `~/.claude/settings.json` | Model, model picker, context window, permissions. |
| `~/.claude/CLAUDE.md` | Web access and fresh-data rules. |
| `~/.claude/skills/` | Active Tavily skills. |
| `~/.claude/skills-disabled/` | Skills you moved out to save tokens. |
| `~/.local/bin/tvly` | Tavily CLI. |

---

## 7. References

- OpenRouter, Claude Code integration: <https://openrouter.ai/docs/cookbook/coding-agents/claude-code-integration>
- OpenRouter models and pricing: <https://openrouter.ai/models>
- OpenRouter API keys: <https://openrouter.ai/settings/keys>
- Tavily, Claude Code integration: <https://docs.tavily.com/documentation/integrations/claude-code>
- Tavily, Agent Skills: <https://docs.tavily.com/documentation/agent-skills>
- Tavily CLI: <https://docs.tavily.com/documentation/tavily-cli>
- Claude Code plugins: <https://code.claude.com/docs/en/discover-plugins>
