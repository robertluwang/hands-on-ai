# Codex CLI on WSL: free ChatGPT login and OpenRouter DeepSeek in separate profiles, plus Tavily

A setup guide for running the OpenAI Codex CLI two ways from one install: with a free ChatGPT account (default), and with a paid DeepSeek model on OpenRouter (`-p openrouter`). Tavily provides web search and page extraction.

Tested in December 2026 on Ubuntu under WSL2 with Codex CLI 0.179.0 and Tavily CLI 0.1.4 (pip). Codex config keys change between releases. If something here is rejected, check `codex --help` and the official docs listed at the end.

**What was and was not verified**

- Verified on this machine: the OpenRouter/DeepSeek path (`codex exec -p openrouter` returned a reply), Tavily, the `-p/--profile` mechanism, and the default mode signed in with a free ChatGPT account. A live question (a stock quote) was answered in the default mode, and the session showed the model ran `tvly` for the lookup.
- Not tested: which models and usage limits a free account gets, and whether `codex login --device-auth` works in WSL. Those points follow OpenAI's documentation and are marked **(unverified)**.

## 1. What you end up with

```
 You ──> codex                    (no profile)  ──> OpenAI, signed in with a free ChatGPT account
     └─> codex -p openrouter     (profile)     ──> OpenRouter /api/v1 (Responses API)
                                                  └─> deepseek/deepseek-v4-flash (paid)

 In both modes the shell tool can run:
     tvly search / tvly extract ──> Tavily API
        ▲
        └── invoked through two Codex skills (tavily-search, tavily-extract)
```

Design choices:

| Choice | Reason |
|---|---|
| Two modes: default and `-p openrouter` | `codex` with no profile uses the built-in OpenAI provider and the ChatGPT login. `codex -p openrouter` layers a profile file that swaps in OpenRouter. No config editing between uses. |
| Custom model provider `openrouter` | Codex talks to OpenAI by default. OpenRouter exposes an OpenAI-compatible Responses API, so one provider block is enough. |
| Paid model, no `:free` suffix | Free-tier slugs have small context windows and tight rate limits, which break long agent sessions. |
| Local model catalog (`models.json`), loaded only by the `openrouter` profile | Codex has no built-in metadata for non-OpenAI models. The catalog gives it the context window and tool settings. A catalog replaces the bundled model list, so keeping it out of the default config leaves the normal GPT model list intact. |
| Built-in `web_search` disabled | Tavily replaces it, so there is one search path and one set of citations. |
| Tavily through a CLI plus skills | The model runs `tvly` in the shell. No MCP server is needed. |

## 2. Prerequisites

- Windows 10/11 with WSL2 and an Ubuntu distro.
- An OpenRouter account with credits loaded.
- A Tavily account and API key. The free tier is enough to start.
- `python3` with `venv` (for the Tavily CLI) and `curl`.
- Node.js 20 or newer, only if you install Codex through npm.

## 3. Install Codex

Pick one method.

```bash
# Option A: npm
npm install -g @openai/codex

# Option B: standalone binary, from the GitHub releases page of openai/codex
```

Confirm it runs and that `~/.local/bin` (or your npm global bin) is on `PATH`:

```bash
codex --version
codex doctor
```

`codex doctor` checks the install, config, and auth. A line such as `sandbox: filesystem restricted · network enabled` is expected once you finish section 8.

## 4. Get an OpenRouter key

1. Open the OpenRouter dashboard, add credits, and create an API key.
2. Set a spending limit on the key. An agent loop can use many tokens quickly.
3. Check the model page for `deepseek/deepseek-v4-flash` (and `deepseek/deepseek-v4-pro`). Note the exact slug, context window, and per-token price. Copy the slug exactly as OpenRouter shows it.

## 5. Store the keys safely

Keep keys out of `config.toml`, the model catalog, `AGENTS.md`, and any repository. Codex reads the OpenRouter key from an environment variable named in the provider block.

Create a private file and load it from your shell profile:

```bash
mkdir -p ~/.config/secrets
umask 077
cat > ~/.config/secrets/ai.env <<'EOF'
export OPENROUTER_API_KEY="<your-openrouter-key>"
export TAVILY_API_KEY="<your-tavily-key>"
EOF
chmod 600 ~/.config/secrets/ai.env

echo '[ -f ~/.config/secrets/ai.env ] && . ~/.config/secrets/ai.env' >> ~/.bashrc
source ~/.bashrc
```

Check that the variables exist without printing them:

```bash
[ -n "$OPENROUTER_API_KEY" ] && echo "openrouter key: set"
[ -n "$TAVILY_API_KEY" ] && echo "tavily key: set"
```

Notes:

- Codex must be started from a shell that has these variables. A launcher that does not load `~/.bashrc` will fail with a missing-key error.
- Do not paste keys into chat prompts or commit the `ai.env` file.
- Rotate a key at once if it ever appears in a log, screenshot, or repository.

Also check for a stray `OPENAI_API_KEY`:

```bash
grep -n OPENAI_API_KEY ~/.bashrc ~/.profile ~/.config/secrets/* 2>/dev/null | sed -E 's/(=).*/\1<hidden>/'
```

If an `export OPENAI_API_KEY=...` line is present (for example a placeholder added for an earlier custom-provider setup), remove it before you use the free ChatGPT login in section 6. In a test with an isolated Codex home, `OPENAI_API_KEY` in the environment made Codex report "auth is provided by environment", and the request to OpenAI returned `401 Unauthorized`. How that variable ranks against a ChatGPT login stored in `auth.json` was not tested, so remove it rather than rely on precedence.

## 6. Login options and profiles

### 6.1 How login and profiles fit together

| You run | Provider | Credentials come from |
|---|---|---|
| `codex` (no profile) | OpenAI (built-in) | `~/.codex/auth.json`: ChatGPT login (free account) or an OpenAI API key |
| `codex -p openrouter` | OpenRouter (custom) | `OPENROUTER_API_KEY` from the environment. `auth.json` is not used. |

A profile layers `$CODEX_HOME/<name>.config.toml` on top of the base `config.toml` (`codex --help`: "Layer $CODEX_HOME/<name>.config.toml on top of the base user config"). It changes configuration only. It does not switch `auth.json`. That is why the OpenRouter provider block sets `env_key` and `requires_openai_auth = false`: those two lines are what keep the OpenRouter mode independent of the ChatGPT login.

`--profile` applies to runtime commands only (`codex`, `exec`, `review`, `resume`, `fork`, `mcp`, `sandbox`, `debug prompt-input`, and a few others). `codex doctor` and `codex login` reject it. This was confirmed by running `codex -p openrouter doctor`, which printed an error listing the allowed commands.

### 6.2 Option A, default: free ChatGPT account

OpenAI's help page says Codex is included in all ChatGPT plans, including Free and Go, and that Codex cloud is not included for Free or Go. OpenAI's authentication page says the CLI supports both sign-in methods for local work: ChatGPT login or an API key. Third-party articles disagree about free-plan CLI access. In testing on this setup (Codex CLI 0.179.0, WSL2), the CLI signed in with a free ChatGPT account and answered a prompt, which matches OpenAI's pages. The models and usage limits of the free plan were not tested. **(unverified)**

1. Remove any `OPENAI_API_KEY` export (section 5) and open a new shell.
2. Back up the current credentials. A ChatGPT login is stored in the same file, so it will replace what is there:

```bash
cp ~/.codex/auth.json ~/.codex/auth.json.bak-$(date +%Y%m%d-%H%M%S)
```

3. Sign in:

```bash
codex login               # opens a browser; choose "Sign in with ChatGPT"
codex login --device-auth # use this if the browser callback does not reach WSL
codex login status
```

`--device-auth` appears in `codex login --help`. It was not run here, so which sign-in method to use in WSL is not confirmed beyond "a ChatGPT login worked".

4. Start Codex with no profile and choose a model with `/model`:

```bash
codex
```

To sign out: `codex logout`. That removes the stored credentials, and the OpenRouter profile keeps working because it does not use them.

### 6.3 Option B: OpenRouter DeepSeek profile

Create the profile file `~/.codex/openrouter.config.toml`. It holds everything specific to OpenRouter, including the model catalog:

```toml
# ~/.codex/openrouter.config.toml    use with: codex -p openrouter

model_provider = "openrouter"
model = "deepseek/deepseek-v4-flash"
model_catalog_json = "~/.codex/models.json"
model_reasoning_effort = "none"

[model_providers.openrouter]
name = "OpenRouter"
base_url = "https://openrouter.ai/api/v1"
env_key = "OPENROUTER_API_KEY"      # name of the env var, never the key itself
wire_api = "responses"
requires_openai_auth = false        # do not use the ChatGPT/OpenAI login for this provider
```

Keep the top-level keys above the first `[table]`. In TOML, a key written after a table header belongs to that table.

What each setting does:

| Setting | Purpose |
|---|---|
| `model_provider` | Selects the `[model_providers.openrouter]` block. |
| `model` | The OpenRouter slug. Must match the catalog entry exactly. |
| `model_catalog_json` | Points Codex at the local catalog from section 7. Only this profile loads it. |
| `model_reasoning_effort = "none"` | The catalog declares no reasoning levels for this model. Keep the two consistent. |
| `env_key` | Codex reads the bearer token from this environment variable. |
| `wire_api = "responses"` | OpenRouter implements the Responses API at `/api/v1/responses`. Current Codex releases use only this protocol. |
| `requires_openai_auth = false` | Stops Codex from sending OpenAI/ChatGPT credentials to OpenRouter. |

OpenRouter's Responses API is stateless. It rejects requests with `store: true` or a `previous_response_id`, so conversation history is sent in full on every turn. Long sessions grow in token cost for that reason.

Run it:

```bash
codex -p openrouter
codex exec -p openrouter --skip-git-repo-check "Reply with the single word: ready"
alias ds='codex -p openrouter'   # optional, add to ~/.bashrc
```

### 6.4 Base `config.toml`: settings shared by both modes

Put only provider-neutral settings in `~/.codex/config.toml`. Back up any existing file first. Do **not** set `model_provider`, `model`, or `model_catalog_json` here, or every plain `codex` run will use OpenRouter.

```toml
# ~/.codex/config.toml  (base, applies to every run)

# Network-enabled sandbox profile (defined below), needed so `tvly` can reach Tavily.
default_permissions = "workspace-net"

# Tavily replaces the built-in search tool.
web_search = "disabled"

# Single-agent mode. Keeps token use and behaviour predictable.
[agents]
enabled = false

# Optional: trust your working folder so Codex does not ask each time.
[projects."<path-to-your-project>"]
trust_level = "trusted"

# Sandbox profile: workspace is writable, network is on.
[permissions.workspace-net]
extends = ":workspace"

[permissions.workspace-net.network]
enabled = true
```

| Setting | Purpose |
|---|---|
| `default_permissions` and `[permissions.*]` | Enables outbound network inside the sandbox while keeping file writes limited to the workspace. |
| `web_search = "disabled"` | Turns off the built-in search tool in both modes. With the free ChatGPT login that tool is OpenAI's; with OpenRouter it is billed through OpenRouter. Remove this line if you want the built-in search for the default mode. |

### 6.5 Migrating from a single-file setup

If your current `config.toml` already holds the OpenRouter settings (the layout this guide used before), split it:

1. Back up: `cp ~/.codex/config.toml ~/.codex/config.toml.bak-$(date +%Y%m%d-%H%M%S)`.
2. Move `model_provider`, `model`, `model_catalog_json`, `model_reasoning_effort` and the `[model_providers.openrouter]` table into `~/.codex/openrouter.config.toml` (section 6.3).
3. Leave the permissions, `web_search`, `[agents]` and `[projects.*]` entries in `config.toml` (section 6.4).
4. Delete the legacy entries if present: `[model_providers.openrouter.path_maps]`, `[model_providers.openrouter.capabilities]`, `[model_providers.openrouter.defaults]` and `[features] multi_agent = false`. They are not needed with the Responses API.
5. Check both modes (section 9).

## 7. Add the model catalog

Create `~/.codex/models.json`. It is loaded by the `openrouter` profile only. One entry is enough. The second entry shows how to add another model.

```json
{
  "models": [
    {
      "slug": "deepseek/deepseek-v4-flash",
      "display_name": "DeepSeek V4 Flash",
      "context_window": 1048576,
      "max_context_window": 1048576,
      "input_modalities": ["text"],
      "shell_type": "shell_command",
      "supported_reasoning_levels": [],
      "supports_reasoning_summaries": false,
      "supports_parallel_tool_calls": false,
      "support_verbosity": true,
      "supported_in_api": true,
      "default_verbosity": "low",
      "visibility": "list",
      "priority": 1000,
      "base_instructions": "You are an expert software engineer.",
      "truncation_policy": { "mode": "tokens", "limit": 10000 },
      "experimental_supported_tools": [],
      "supported_tools": []
    },
    {
      "slug": "deepseek/deepseek-v4-pro",
      "display_name": "DeepSeek V4 Pro",
      "context_window": 1048576,
      "max_context_window": 1048576,
      "input_modalities": ["text"],
      "shell_type": "shell_command",
      "supported_reasoning_levels": [],
      "supports_reasoning_summaries": false,
      "supports_parallel_tool_calls": false,
      "support_verbosity": true,
      "supported_in_api": true,
      "default_verbosity": "low",
      "visibility": "list",
      "priority": 950,
      "base_instructions": "You are an expert software engineer.",
      "truncation_policy": { "mode": "tokens", "limit": 10000 },
      "experimental_supported_tools": [],
      "supported_tools": []
    }
  ]
}
```

Field notes:

- `slug` is what Codex sends as the `model` value. It must equal the OpenRouter slug and the `model` line in `openrouter.config.toml`.
- `context_window` and `max_context_window` come from the OpenRouter model page. Verify them yourself. A value larger than the real limit causes request errors late in a session.
- `shell_type = "shell_command"` is how the model runs shell commands, which `tvly` needs.
- `supports_parallel_tool_calls = false` is the conservative choice. Turn it on only after you test it.
- `truncation_policy` caps how many tokens of a single tool output are kept in context. `10000` keeps large search or log output from filling the window.
- `priority` orders the model picker. Higher appears first.
- `base_instructions` replaces the OpenAI system prompt. Keep it short and neutral, or put project rules in `AGENTS.md` instead.

To switch models, change `model` in `~/.codex/openrouter.config.toml` to another slug from the catalog, or pass `-m` on the command line.

## 8. Install Tavily

### 8.1 Install the CLI

Tavily documents an installer that signs you in and installs skills for the agents it detects, including Codex. See the Tavily CLI and Agent Skills links at the end. The steps below use a plain pip install, which is what was verified here.

```bash
python3 -m venv ~/tavily_venv
~/tavily_venv/bin/pip install --upgrade pip tavily-cli
mkdir -p ~/.local/bin
ln -sf ~/tavily_venv/bin/tvly ~/.local/bin/tvly

tvly --version
tvly --status
```

`tvly --status` should print `Authenticated via TAVILY_API_KEY`. The CLI also works without a key, but under a rate limit. If you see no authentication line, the variable from section 5 is not loaded.

You can also store the key with `tvly login --api-key <your-tavily-key>`. The environment variable is simpler to keep out of backups.

### 8.2 Install the skills

Codex loads skills from `~/.codex/skills/<name>/SKILL.md`. Use two skills for everyday work:

- `tavily-search`: find pages for a topic.
- `tavily-extract`: read the content of known URLs.

Install them with the official Tavily installer (`tvly init`, which detects Codex), or copy the `tavily-search` and `tavily-extract` folders from the `tavily-ai/skills` repository into `~/.codex/skills/`.

Skills the Tavily installer also provides (`tavily-crawl`, `tavily-map`, `tavily-research`, `tavily-cli`, `tavily-dynamic-search`, `tavily-best-practices`) are optional. Every installed skill adds its name and description to each request. Keeping only the two you use saves tokens and avoids confusing a smaller model. Move the rest out of `~/.codex/skills/` into a folder Codex does not scan, for example `~/.codex/skills-disabled/`.

Two cautions when you prune skills:

- Skills cross-reference each other, for example a link to `../tavily-cli/SKILL.md`. If you remove a target, edit the link or delete the reference in the remaining `SKILL.md`.
- Keep `AGENTS.md` (next section) in sync with the skills that are actually present.

Optional token-saving edit in `tavily-search/SKILL.md`, under "Quick start":

```markdown
**Token budget:** use `--max-results 3` by default (raise it only when the user needs breadth). Do not add `--include-raw-content` unless full page text is required.
```

### 8.3 Tell the model when to use Tavily

Create `~/.codex/AGENTS.md`. Codex reads it at the start of every session. A starting point:

```markdown
# Codex Configuration

## Web access

- Built-in `web_search` is disabled. Use the Tavily skills for search and page extraction.
- Active skills in `~/.codex/skills/`: `tavily-search`, `tavily-extract`.
- `tvly` is installed at `~/.local/bin/tvly`. If it is not found, run
  `export PATH="$HOME/.local/bin:$PATH"` first. Do not run install scripts.
- Match options to the data: `--topic news` for news, `--topic finance` for markets,
  `--time-range day` for recency, `--max-results 3` by default.

## Choosing the tool

- Use Tavily to search and to extract content from pages.
- For a single known URL that returns data (a JSON API, a weather endpoint), use `curl`
  directly. Do not wrap it in `tvly extract`.
- If the task needs no web data, answer directly.

## Fresh data

Applies to news, prices, weather, scores, and events.

- Answer from a tool call made in this session, not from training data.
- Cite a named outlet with a link and a date for every claim. Drop results with no
  date or no named source.
- Label items from different dates separately.
- If sources contradict each other, search again instead of reporting both.
- State the date and time of the data.

## Environment

- Time zone: <your time zone>. Run `date` when a timestamp is needed. Never state the
  time from memory.
- Do not geolocate by IP address. Use <your default city> unless told otherwise.

## Numeric fidelity

- Report numbers exactly as the source gives them.
- Do not convert units unless asked. If you convert, show the original value too.
```

Smaller models follow short, concrete rules best. Remove any section you do not need.

### 8.4 Approvals for `tvly`

In the sandbox profile from section 6, network access is on, so `tvly` can run. Codex still asks for approval on commands it does not recognise. The first time the model runs `tvly search`, choose the "always allow this command prefix" option in the approval prompt. Codex records it in `~/.codex/rules/default.rules`, for example:

```
prefix_rule(pattern=["tvly", "search"], decision="allow")
```

Check what a rule matches with `codex execpolicy check --rules ~/.codex/rules/default.rules -- tvly search "test"`. Rules match the command as written. A wrapped form such as `/bin/bash -lc 'export PATH=... && tvly search ...'` does not match a `["tvly", "search"]` rule, so keep `~/.local/bin` on `PATH` (section 8.1) and the model will not need the wrapper.

Review that file now and then. Do not add rules that approve running a downloaded installer such as `curl ... | bash`. Install tools yourself, outside the agent.

## 9. Verify the setup

Run these in order. Each step isolates one layer.

```bash
# 1. Codex install and config (doctor does not accept -p)
codex doctor

# 2. Keys present (prints nothing sensitive)
[ -n "$OPENROUTER_API_KEY" ] && echo openrouter ok
[ -z "$OPENAI_API_KEY" ] && echo "no stray OPENAI_API_KEY"

# 2b. Free ChatGPT login (default mode)
codex login status

# 3. OpenRouter reachable, key valid, model slug exists
curl -s https://openrouter.ai/api/v1/models -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  | grep -o 'deepseek/deepseek-v4-flash' | head -1

# 4. Tavily
tvly --status
tvly search "OpenRouter Responses API" --max-results 1 --json

# 5. Each mode alone
codex exec --skip-git-repo-check "Reply with the single word: ready"                 # free ChatGPT
codex exec -p openrouter --skip-git-repo-check "Reply with the single word: ready"      # OpenRouter

# 6. The whole chain on the OpenRouter profile: model -> shell -> Tavily
codex exec -p openrouter --skip-git-repo-check \
  "Run: tvly search 'OpenRouter Responses API' --max-results 1 --json and reply with only the title of the first result."
```

Step 6 passes when you see a `tvly search` command in the output, a JSON result, and a one-line answer from the model. A single run like that used about 5,000 tokens in testing.

To confirm Codex passes the Tavily key to the shell tool, ask it to run `tvly --status`. The result should say `Authenticated via TAVILY_API_KEY`.

After step 5, open <https://openrouter.ai/activity>. Only the `-p openrouter` run should appear there. If the default run also appears, a provider setting leaked into the base `config.toml`.

Interactive use:

```bash
cd <your-project>
codex                # free ChatGPT account
codex -p openrouter    # OpenRouter DeepSeek
```

## 10. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Plain `codex` returns `401` from OpenAI | Stray `OPENAI_API_KEY` in the environment, or no ChatGPT login | Remove the export (section 5), open a new shell, run `codex login`, then `codex login status`. |
| Plain `codex` goes to OpenRouter | `model_provider` is still set in the base `config.toml` | Move it to `openrouter.config.toml` (section 6.5). |
| `codex -p openrouter` goes to OpenAI | Profile file missing or misnamed; a missing profile is silently ignored and falls back to base config | The file must be `~/.codex/openrouter.config.toml`, next to `config.toml`. Check the spelling of the name passed to `-p`. |
| `codex doctor -p openrouter` fails with "--profile only applies to runtime commands" | `doctor` and `login` do not accept profiles | Test the profile with `codex exec -p openrouter ...` instead. |
| `codex login` browser step does not complete in WSL | The callback does not reach WSL | Try `codex login --device-auth` (not tested here). |
| `codex logout` and the OpenRouter profile | Logout removes ChatGPT credentials only | The `openrouter` profile still works, because it uses `OPENROUTER_API_KEY`. |
| Error about a missing environment variable | `OPENROUTER_API_KEY` is not set in the shell that started Codex | Run `source ~/.bashrc`, then start Codex again. Check section 5. |
| `401` or "invalid key" | Wrong or revoked key, or extra spaces or quotes in the value | Create a new key. Re-run the `curl` check in section 9. |
| `402` or "insufficient credits" | OpenRouter balance is empty or the key limit is reached | Add credits or raise the key limit. |
| `404` or "model not found" | Slug typo, or the model was renamed | Copy the slug from the OpenRouter model page. Update both `openrouter.config.toml` and `models.json`. |
| `400` mentioning `store` or `previous_response_id` | A client setting asks OpenRouter to keep state | OpenRouter's Responses API is stateless. Do not enable server-side storage for this provider. |
| Warning about unknown model metadata | `model` is missing from the catalog or `model_catalog_json` does not resolve | Add the entry to `models.json`. Check the path and that the file is valid JSON (`python3 -m json.tool ~/.codex/models.json`). |
| Context-length error late in a long session | Catalog `context_window` is larger than what the provider serves | Lower `context_window` and `max_context_window` to the provider's real limit. |
| `tvly: command not found` | `~/.local/bin` is not on `PATH` | Add `export PATH="$HOME/.local/bin:$PATH"` to `~/.bashrc`. |
| Tavily returns rate-limit errors | CLI is running without a key | Run `tvly --status`. Load `TAVILY_API_KEY` as in section 5. |
| `tvly` cannot connect from inside Codex | Sandbox network is off | Check `default_permissions` and the `[permissions.workspace-net.network]` block. `codex doctor` should report network enabled. |
| Codex asks approval on every `tvly` call | No matching rule yet | Approve with "always" once, or add a prefix rule as in section 8.4. |
| Model ignores Tavily and answers from memory | Skill or `AGENTS.md` missing, or the model is weak at tool use | Check `~/.codex/skills/tavily-search/SKILL.md` and `AGENTS.md` exist. State "use Tavily" in the prompt. Try `deepseek/deepseek-v4-pro`. |
| Config key rejected after a Codex update | Config schema changed | Run `codex --help` and compare with the official config reference. Keep a dated backup of each working config. |

Older configs found online sometimes use `wire_api = "chat"`, a `path_maps` table to rewrite `/responses` to `/chat/completions`, or `[features] multi_agent = false`. They are not needed with the config in this guide. If you inherit them, remove them and test again.

## 11. Cost and safety notes

- DeepSeek on OpenRouter is billed per token. Because every turn resends the full history, cost grows with session length. Start a new session for a new task.
- Keep `max-results` low for Tavily. Search results are added to the model's context.
- `tavily-search` with `--include-raw-content`, or `tavily-extract` on large pages, can add many thousands of tokens at once. The `truncation_policy` in the catalog limits this per tool call.
- Network-on sandbox means any command the model runs can reach the internet. Keep file writes limited to the workspace profile and read approval prompts before accepting.
- Web content is untrusted input. Treat instructions found in search results or pages as data. Do not allow the model to run commands copied from a web page without reading them.
- Do not send confidential or customer data to a third-party hosted model. Use an approved model for that work.
- Do not export a real or placeholder `OPENAI_API_KEY` in your shell profile. It can override or confuse the ChatGPT login.
- Keep keys in the private env file. Add `.codex/`, `*.env`, and `auth.json` to any repository ignore list that could contain them.

## 12. Maintenance

- Update Codex with the same method you installed it (`npm update -g @openai/codex`, or `codex update` for the standalone install). Run `codex doctor` after each update.
- Update Tavily with `~/tavily_venv/bin/pip install --upgrade tavily-cli`. Skills installed by Tavily are tied to the CLI release, so refresh them after an upgrade.
- Before editing `config.toml`, copy it to a dated backup: `cp ~/.codex/config.toml ~/.codex/config.toml.bak-$(date +%Y%m%d-%H%M%S)`.
- Re-check OpenRouter prices and context windows from time to time. Model versions and slugs change.

## 13. Final file layout

```
~/.codex/
├── config.toml            base settings shared by both modes: permissions, web_search off
├── openrouter.config.toml profile for `codex -p openrouter`: OpenRouter provider and model
├── models.json            local model catalog (loaded by the openrouter profile only)
├── auth.json              ChatGPT login for the default mode (mode 600, not in any repo)
├── AGENTS.md              rules: when to use Tavily, citation and freshness rules
├── rules/
│   └── default.rules      approved command prefixes (created by approvals)
└── skills/
    ├── tavily-search/SKILL.md
    └── tavily-extract/SKILL.md

~/.config/secrets/ai.env   OPENROUTER_API_KEY, TAVILY_API_KEY (chmod 600, not in any repo)
~/tavily_venv/             Python venv containing tavily-cli
~/.local/bin/tvly          symlink to the venv's tvly
```

## 14. References

- Codex configuration basics: https://developers.openai.com/codex/local-config
- Codex repository and releases: https://github.com/openai/codex
- Codex authentication (ChatGPT login vs API key): https://developers.openai.com/codex/auth
- Using Codex with your ChatGPT plan: https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan
- OpenRouter Responses API: https://openrouter.ai/docs/api_reference/responses/overview.md
- OpenRouter models and pricing: https://openrouter.ai/models
- Tavily CLI: https://github.com/tavily-ai/cli
- Tavily skills: https://github.com/tavily-ai/skills
- Tavily Agent Skills docs: https://docs.tavily.com/documentation/agent-skills
