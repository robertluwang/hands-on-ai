# OpenCode V2 Web Search Without Keys — Master Guide

*Last verified: 15 December 2026, against OpenCode v2.5.1 on macOS (x86_64).*

This guide explains how OpenCode V2's built-in `websearch` tool can work with **no `opencode.json` websearch config, no API keys, and no connected account**, how provider selection and failover behave, what differs from V1, and how to configure, verify, and troubleshoot it.

---

## 1. TL;DR

- OpenCode V2 ships a built-in `websearch` tool backed by **five search providers**: Exa, Firecrawl, Parallel, Tavily, and TinyFish (plus optional `claude-agent`).
- All five providers are **always registered** by the V2 binary, regardless of which model provider you use.
- Several providers expose **public/keyless endpoints** that work without an API key:
  - **Parallel** — works keyless (verified HTTP 200 with no auth header).
  - **TinyFish** — explicit keyless mode (`X-TinyFish-Access-Mode: keyless`).
  - **Tavily** — explicit keyless mode (`X-Tavily-Access-Mode: keyless`), though some networks report HTTP 403 from CloudFront.
  - **Exa / Firecrawl** — the client sends no auth if no key is stored, but keyless reliability varies (Firecrawl has reported `"Anonymous keyless access is unavailable for this request"`).
- When a key **is** configured (via env var or `/connect`), `Authorization` / `X-API-Key` headers are sent and normal account limits apply.
- Provider choice is stored in the local database key `websearch:provider` as `"random"` or a provider ID. With `"random"`, OpenCode picks among providers and fails over on errors/rate limits.
- **This is not new in 2.5.1.** It has existed since early V2 (documented in a GitHub issue against 2.0.20, October 2026). In **V1**, keyless websearch only worked when using the OpenCode / OpenCode Go provider — otherwise you were asked for a key. That is why upgrading from V1 to V2 changed the experience.
- The official V2 docs still describe providers as requiring `/connect` or an env key. **Keyless operation is currently undocumented** (see [anomalyco/opencode#54311](https://github.com/anomalyco/opencode/issues/54311)).

---

## 2. How the V2 websearch tool works

At a high level:

1. The `websearch` tool receives a single input: `{ query }`.
2. OpenCode resolves the configured/default provider:
   - Explicit provider ID (e.g. `parallel`) → use only that provider; **no failover**.
   - `"random"` → pick randomly from providers not in cooldown; remember the pick per session.
   - Unset → first use prompts you to allow web search and select a provider; the choice is saved.
3. The provider adapter performs its search call:
   - Exa / Firecrawl / Parallel / TinyFish use remote **MCP endpoints**.
   - Tavily uses its REST `POST /search` endpoint.
   - If a stored credential exists, auth is attached; otherwise keyless behavior is used where available.
4. Results come back as ranked entries with `url`, optional `title`, `content`, and optional published date.
5. The provider ID used is recorded in the tool part's metadata (e.g. `"provider":"parallel"`).

Permissions use the `websearch` action with the query as the resource. Configure `ask` / `allow` / `deny` under `permissions` if you want control over outbound queries.

---

## 3. Providers: endpoints, auth, and keyless behavior

| Provider | ID | MCP / API endpoint | Key variable | Keyless behavior |
|---|---|---|---|---|
| Exa | `exa` | `https://mcp.exa.ai/mcp` | `EXA_API_KEY` | No key → request sent without `exaApiKey`; may work or be blocked by Cloudflare/WAF depending on network |
| Firecrawl | `firecrawl` | `https://mcp.firecrawl.dev/v2/mcp` | `FIRECRAWL_API_KEY` | No key → no `Authorization`; keyless service has reported "Anonymous keyless access is unavailable" |
| Parallel | `parallel` | `https://search.parallel.ai/mcp` | `PARALLEL_API_KEY` | No key → no `Authorization` header; **verified working keyless (HTTP 200)** |
| Tavily | `tavily` | `https://api.tavily.com/search` | `TAVILY_API_KEY` | No key → sends `X-Tavily-Access-Mode: keyless` and `X-Client-Name: opencode2`; free but rate-limited; some networks get 403 |
| TinyFish | `tinyfish` | `https://agent.tinyfish.ai/mcp` | `TINYFISH_API_KEY` *(optional)* | No key → sends `X-TinyFish-Access-Mode: keyless`; performs keyless MCP initialize without session handshake |
| Claude Agent | `claude-agent` | Claude Code WebSearch | — | Uses connected Claude plan; no search API key; must be selected explicitly; never picked automatically |

### What changes when you add a key
- The request is authenticated as your account, giving higher/dedicated quotas and more consistent availability.
- For Parallel, the client attaches `Authorization: Bearer <key>`.
- For TinyFish, the client attaches `X-API-Key` and performs the full MCP session initialize.
- For Tavily, `Authorization: Bearer <key>` replaces the keyless access mode.
- Keys can come from:
  - Environment variable named in the table, set before starting OpenCode.
  - `/connect` in the TUI (stored as a credential).
  - OpenCode Console account (can also supply hosted search, billed per search, if enabled for your workspace).

---

## 4. Provider selection, `"random"`, and failover

### Where the choice lives
- Global config: `websearch.provider` in `opencode.json(c)` (user global or project).
- If not set in config, OpenCode reads the KV entry `websearch:provider` from `~/.local/share/opencode/opencode.db`.
- Valid stored values are a provider ID, `"random"`, or `false` (disabled).

### Behavior of `"random"`
- Picks one provider from the registered set at random, avoiding providers currently cooling down from failure, and remembers it for the session.
- If the current provider fails in a retryable way, it is put on cooldown and OpenCode retries with another provider:
  - HTTP `429` → respects `Retry-After`, otherwise 60 seconds.
  - HTTP `402` / `432` → cooldown 15 minutes.
  - MCP tool-level errors → cooldown 15 minutes.
- If all providers are cooling down or exhausted, the search fails with the last error.
- Moving a session or restarting the server clears the remembered per-session provider. Cooldowns are shared per workspace.
- Known issue: some failures (e.g. "No search results found" from a provider returning an empty result) are not treated as errors, so `"random"` can appear stuck on a weak provider. See Troubleshooting.

### Behavior of a pinned provider
- Only that provider is used.
- **No failover** on rate limits or errors — predictable results, but a single point of failure.

---

## 5. V1 vs V2: why the old version asked for a key

| | V1 | V2 |
|---|---|---|
| Search backends | Exa / Parallel public endpoints | Five-provider registry: Exa, Firecrawl, Parallel, Tavily, TinyFish (+ `claude-agent`) |
| Availability | Gated by model provider — keyless only with OpenCode / OpenCode Go; others needed keys or env flags | Tool registered unconditionally for every model provider |
| Provider selection | Env flags / implicit | `websearch.provider` in config, or KV `websearch:provider`; `"random"` with failover |
| Keys | Required outside OpenCode/Go | Optional — keyless endpoints work where the providers allow anonymous access |
| Docs | Reflected keyless behavior for OpenCode/Go | Still say all providers need `/connect` or env key; keyless is undocumented |

**Version note:** OpenCode **2.5.1** (released 9 Dec 2026) contains no websearch change in its release notes. The keyless behavior was already reported in [issue #54311](https://github.com/anomalyco/opencode/issues/54311) against V2 **2.0.20** (10 Oct 2026). If you upgraded from V1 (as indicated by a local `opencode.json.v1` / TUI migration backup and old logs), the V2 provider registry is what changed — not 2.5.1 specifically.

---

## 6. Configuration recipes

Config files:
- Global: `~/.config/opencode/opencode.json(c)`
- Project: `opencode.json(c)` or `.opencode/opencode.json(c)` in any directory from filesystem root down to your working directory.

### A. Zero-config keyless (current behavior)
```jsonc
{
  "$schema": "https://opencode.ai/config.json"
  // no websearch block
}
```
Plus `websearch:provider = "random"` stored in the DB (normally saved when you first choose a provider in the TUI).

### B. Keyless but skip random, pin a specific provider
```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "websearch": { "provider": "parallel" }
}
```
Pinning avoids randomness and provider-hopping but disables failover. Directly chosen providers never fail over.

### C. Explicit random
```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "websearch": { "provider": "random" }
}
```

### D. Use a real key (recommended for reliability)
```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "websearch": { "provider": "parallel" }
}
```
Then launch:
```bash
PARALLEL_API_KEY=your-key opencode
```
Or use `/connect` in the TUI and store the credential.

### E. Require approval for each search
```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "permissions": [
    { "action": "websearch", "resource": "*", "effect": "ask" }
  ]
}
```

### F. Disable the tool
```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "websearch": false
}
```

### G. Claude Agent search (no search API key, requires Claude Agent connection)
```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "websearch": { "provider": "claude-agent" }
}
```

---

## 7. Verifying what your setup is actually doing

### 1. Check OpenCode version
```bash
opencode --version
```

### 2. Check whether any search keys exist in the environment
```bash
for v in EXA_API_KEY FIRECRAWL_API_KEY PARALLEL_API_KEY TAVILY_API_KEY TINYFISH_API_KEY; do
  [ -n "${!v}" ] && echo "$v=set" || echo "$v=unset"
done
```

### 3. Check the stored provider selection
```bash
sqlite3 ~/.local/share/opencode/opencode.db \
  "select key, value from kv where key like '%search%';"
```
Expected for this machine at time of writing:
```
websearch:provider|"random"
```

### 4. Check for stored credentials / accounts
```bash
sqlite3 ~/.local/share/opencode/opencode.db \
  "select id, integration_id, label from credential;"
sqlite3 ~/.local/share/opencode/opencode.db \
  "select name, scope from env_secret;"
sqlite3 ~/.local/share/opencode/opencode.db \
  "select id, email from account;"
```
All three were empty on this setup.

### 5. See which provider actually served a search
Inspect the tool part JSON under `~/.local/share/opencode/storage/part/` (or query the DB):
```bash
grep -rl '"metadata":{"provider":' ~/.local/share/opencode/storage/part/ | head
grep -rho '"metadata":{"provider":"[a-z-]*"' ~/.local/share/opencode/storage/part/ | sort | uniq -c
```
At time of writing the current session's searches were tagged `"provider":"parallel"`.

### 6. Probe a keyless endpoint directly (Parallel example)
```bash
curl -sS -m 20 -w "\nHTTP %{http_code}\n" -X POST https://search.parallel.ai/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'User-Agent: opencode/2.5.1' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"web_search","arguments":{"objective":"OpenCode CLI","search_queries":["OpenCode CLI"]}}}'
```
No `Authorization` header is sent. Observed result: `HTTP 200` with a JSON-RPC result containing search entries.

### 7. Optional: confirm keyless code paths in the binary
```bash
strings ~/.opencode/bin/opencode | grep -E "X-Tavily-Access-Mode|X-TinyFish-Access-Mode|search.parallel.ai/mcp"
```
The built-in adapter code shows:
- Tavily: sends `X-Tavily-Access-Mode: keyless` when no key credential is present.
- TinyFish: sends `X-TinyFish-Access-Mode: keyless` when no key credential is present.
- Parallel: attaches `Authorization` only when a key credential/Tavily-style connection exists, otherwise calls the MCP endpoint bare.

---

## 8. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Search returns "No search results found" repeatedly | `"random"` picked a provider whose keyless mode is blocked/empty (commonly Firecrawl) and empty results aren't treated as errors | Pin a working provider (`"provider": "parallel"` or `"tinyfish"`), add a key, or disable a bad adapter via plugins: `"plugins": ["-opencode.websearch.firecrawl"]` |
| Searches suddenly fail mid-session | Pinned provider hit rate limit/quota; pinned providers do not fail over | Switch to `"random"` with multiple providers available, or add a key |
| 403 from Exa/Parallel | Cloudflare/WAF blocking keyless requests from your network/IP | Use TinyFish keyless, add an API key, or retry from another network |
| Tavily keyless 403 | Some networks block keyless mode via CloudFront | Use a key, or use Parallel/TinyFish |
| Firecrawl keyless error "Anonymous keyless access is unavailable" | Firecrawl no longer offers keyless anonymous access in practice | Add `FIRECRAWL_API_KEY` or avoid Firecrawl |
| Provider prompt appears / choice not remembered | KV entry missing or set to `false` | Set `websearch.provider` in `opencode.jsonc`, or pick a provider when prompted |
| Want to know which provider answered | Metadata is stored per tool call | Check `storage/part` JSON for the `provider` tag or use the SQL above |
| Docs say keys are required | V2 docs are out of date on keyless behavior | Rely on code behavior and issue #54311; pin/key if you need guarantees |

---

## 9. Snapshot of this machine (15 Dec 2026)

- Binary: `/Users/oldhorse/.opencode/bin/opencode`, `opencode v2.5.1` (serve mode: `opencode serve --service`)
- Global config: `~/.config/opencode/opencode.json`
  - model `opencode/deepseek-v4.1-flash-free`
  - no `websearch` block
- `opencode.db` KV: `websearch:provider` → `"random"`
- Env vars `EXA_API_KEY`, `FIRECRAWL_API_KEY`, `PARALLEL_API_KEY`, `TAVILY_API_KEY`, `TINYFISH_API_KEY`: all unset
- `credential`, `env_secret`, `account` tables: empty
- Providers observed in session metadata: `parallel` (this session); older parts in storage show `tavily`
- Direct probe of `https://search.parallel.ai/mcp` with no auth header returned HTTP 200 with results

**Conclusion:** search works because V2's `"random"` selection picked the keyless Parallel MCP endpoint, which accepts anonymous requests. Nothing local is supplying a hidden key.

---

## 10. Recommendations

- **Casual/light use:** leave `"random"` keyless. It's free and works when a keyless provider is reachable, but availability/latency/result quality may vary between searches and over time.
- **Consistent use:** pin a provider and add its API key (Parallel, Tavily, Exa, etc.). Pinned providers don't fail over, so pair with `"random"` or keep a fallback in mind.
- **Enterprise/controlled use:** set `websearch` permission to `ask`, pin a provider, store credentials via `/connect`, or use OpenCode Console hosted search where available.
- **Privacy note:** every search query is sent to the selected third-party search provider. Don't search secrets; use permissions to gate searches if needed.

---

## 11. References

- OpenCode V2 Web search docs — <https://opencode.ai/docs/websearch/>
- OpenCode V2 Tools docs (`websearch` tool, permissions) — <https://opencode.ai/docs/tools/>
- GitHub issue #54311: "websearch: V2 keyless search is undocumented and 'random' can stick to a failing provider" — <https://github.com/anomalyco/opencode/issues/54311>
- OpenCode releases (v2.5.1, 9 Dec 2026) — <https://github.com/anomalyco/opencode/releases>
- Parallel OpenCode plugin docs — <https://docs.parallel.ai/integrations/opencode-plugin>
- Tavily keyless docs — <https://docs.tavily.com/documentation/keyless>
