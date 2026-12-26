# Claude Code Desktop on macOS — Master Guide

**Third-party (OpenRouter) setup · Tavily plugin in Code · Tavily remote MCP in Desktop · Chat-tab limits**

Tested: 2026-12-25 · macOS (Darwin 24.6.0) · Claude Desktop `/Applications/Claude.app` v20.3155.1 · Tavily MCP config corrected and re-tested 2026-12-25
Data directory: `~/Library/Application Support/Claude-3p/` ("Claude Desktop on 3P")

---

## 1. The five tested rules (TL;DR)

| # | Rule | Detail |
|---|------|--------|
| 1 | **Free plan = Chat only** | With a plain Claude account on the free plan, the Code tab isn't usable — Chat mode only. |
| 2 | **Developer mode + OpenRouter = full desktop** | Help → Troubleshooting → Enable Developer Mode, then add the OpenRouter provider (Configure Third-Party Inference). The app relaunches in third-party mode with Chat **and** Code tabs working. |
| 3 | **Code tab search = TUI search** | The Code tab and the terminal TUI share `~/.claude/settings.json`. Disable built-in `WebSearch`/`WebFetch` there and enable the Tavily plugin → identical behaviour in both. This is separate from the Desktop managed Tavily MCP server in §6. |
| 4 | **Chat sandbox can't run the Tavily plugin; Desktop uses remote MCP** | In Chat the sandbox is an isolated VM whose network egress is allow-list only (`coworkEgressAllowedHosts`, unset = zero hosts). No `tvly`, no `pip install`, no PyPI/npm from the sandbox. The tested fix is app-side, outside that sandbox: add Tavily's remote MCP server as a blank **Managed MCP server** named `tavily` (§6), and allow `mcp.tavily.com` on the **Egress** tab if outbound domains are restricted. |
| 5 | **OpenRouter search can be turned off server-side** | Workspace → Tools → Server Tools: toggle **Web Search** (`openrouter:web_search`) and **Web Fetch** (`openrouter:web_fetch`) off. Requests that ask for them are rejected with **403** (the model reports "blocked by this workspace's server tool policy"). |

---

## 2. Architecture — what talks to what

```
┌─────────────────────────────── Claude Desktop app (Claude-3p) ───────────────────────────────┐
│                                                                                              │
│  ┌──────────── Code tab ────────────┐        ┌──────────── Chat tab ────────────┐            │
│  │ Claude Code agent                │        │ Small tool surface + agent loop   │            │
│  │ reads ~/.claude/settings.json    │        │ + sandbox VM for file analysis   │            │
│  │ (same file as the TUI)          │        │ (network = coworkEgressAllowedHosts)│          │
│  │ Bash runs on the host           │        │                                  │            │
│  │ WebSearch/WebFetch → DENIED     │        │ Built-in web search = OpenRouter │            │
│  │ Tavily plugin skills → WORK ✅  │        │ server tool → 403 when disabled  │            │
│  │                                 │        │ Tavily remote MCP → WORK ✅      │            │
│  └──────────────┬──────────────────┘        └──────────────┬───────────────────┘            │
│                 │                                          │                                 │
│                 └──────────────┬───────────────────────────┘                                 │
│                                ▼                                                             │
│               Inference gateway: OpenRouter  (https://openrouter.ai/api)                     │
│               model e.g. deepseek/deepseek-v4-flash                                          │
│               server tools: openrouter:web_search / openrouter:web_fetch  ← toggle OFF       │
│               plugin:      web (:online)                                   ← toggle OFF       │
│                                │                                                             │
│               Tavily plugin / tvly CLI (TAVILY_API_KEY)  ← Code tab + TUI                     │
│               Tavily remote MCP  https://mcp.tavily.com/mcp/  ← Desktop managed server (§6) │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

Two config surfaces:

| Surface | File | Holds |
|---|---|---|
| Claude Code settings (Code tab + TUI) | `~/.claude/settings.json` | `env` (gateway base URL, model), `permissions.deny`, plugins, hooks, model picker |
| Desktop 3P config (app) | `~/Library/Application Support/Claude-3p/configLibrary/<uuid>.json` (active entry, index in `_meta.json`) | `inferenceProvider`, `inferenceGatewayBaseUrl`, `inferenceGatewayApiKey`, `allowedPluginMarketplaces`, managed MCP servers (incl. the `tavily` remote entry and its `Authorization` header), egress settings, … and the 3P knobs below |

The app log (`~/Library/Logs/Claude-3p/main.log`) shows which config loaded:
`[custom-3p] Credentials loaded { configSource: 'local', provider: 'gateway', … }`.

---

## 3. One-time setup (from scratch)

### 3.1 Install

- Install **Claude Desktop** from claude.com/download → `/Applications/Claude.app`.
- Launch it. On the free plan you get the Chat tab only; the Code tab is gated until a provider is configured (step 3.2).

### 3.2 Enable Developer Mode and add the OpenRouter provider

1. macOS menu bar → **Help → Troubleshooting → Enable Developer Mode**.
2. **Developer → Configure Third-Party Inference…**.
3. Provider: **gateway**
   - Base URL: `https://openrouter.ai/api`
   - API key: your **OpenRouter** key
   - (or import a complete configuration JSON in the same window)
4. **Apply Changes → Save & Restart**.
5. The app relaunches in third-party mode ("Claude Desktop on 3P"); the Developer menu stays on.
   - To re-open the window later: **Developer → Configure Third-Party Inference…**
   - The config is written to `~/Library/Application Support/Claude-3p/configLibrary/<uuid>.json`.

### 3.3 Shared Claude Code settings — `~/.claude/settings.json`

Used by both the Code tab and the terminal TUI, so they behave identically. Minimal shape:

```jsonc
{
  "env": {
    "ANTHROPIC_BASE_URL": "https://openrouter.ai/api",
    "ANTHROPIC_MODEL": "deepseek/deepseek-v4-flash",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "deepseek/deepseek-v4-flash",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "deepseek/deepseek-v4-flash",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "deepseek/deepseek-v4-flash",
    "ANTHROPIC_SMALL_FAST_MODEL": "deepseek/deepseek-v4-flash",
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1"
  },
  // ← this is what removes the system-built search from the Code tab
  "permissions": { "deny": ["WebSearch", "WebFetch"] },
  "modelPicker": {
    "options": [
      { "model": "deepseek/deepseek-v4-flash",
        "label": "DeepSeek V4 Flash (paid)",
        "description": "OpenRouter - 1M context, tools + parallel tool calls",
        "behavesAs": "claude-sonnet-5" }
    ]
  },
  "enabledPlugins": { /* … tavily plugin entry … */ },
  "extraKnownMarketplaces": { /* … */ },
  "apiKeyHelper": "~/.claude/api-key-helper.sh"
}
```

- `permissions.deny: ["WebSearch", "WebFetch"]` is the **system-built search switch**. With it, the Code tab has no `WebSearch`/`WebFetch` tool at all (verified in this session: neither tool existed in the tool list).
- The same file carries `enabledPlugins` / `extraKnownMarketplaces` for the Tavily plugin and the hook config.
- TUI == Code tab because this is the same file; no separate desktop switch exists.

### 3.4 Tavily plugin + `tvly` CLI (Code tab + TUI only)

1. **Install the CLI** (it is an npm package, not pip):

   ```bash
   npm install -g @tavily/cli
   ```

   On this machine: `$(npm prefix -g)/bin/tvly → ../lib/node_modules/@tavily/cli/dist/cli.js` (node script, shebang `#!/usr/bin/env node`). `pip install tavily-cli` is the wrong installer.
2. **API key**: `export TAVILY_API_KEY=<your-tavily-key>` (keyless access is capped; the key gives full searches).
3. **Enable the plugin** in `~/.claude/settings.json` (`enabledPlugins` / marketplace, as already present). It exposes the skills:
   `tavily:tavily-search`, `tavily:tavily-extract`, `tavily:tavily-map`, `tavily:tavily-crawl`, `tavily:tavily-research`, `tavily:tavily-dynamic-search`, `tavily:tavily-cli`.
4. **Smoke test**:

   ```bash
   tvly search "Claude Code web search" --max-results 3 --json
   ```

   Returns JSON with `results` (url/title/content/score), `request_id`, `response_time`.

   This plugin/CLI path does **not** configure Desktop Chat search. That is the separate managed remote MCP entry in §6 — do not copy the plugin settings into the MCP form, or vice versa.

### 3.5 Disable built-in search in OpenRouter too (defence in depth)

Do both, not either:

- **Workspace side** (see §5): OpenRouter → Settings → **Tools** → **Server Tools** tab → toggle off **Web Search** (`openrouter:web_search`) and **Web Fetch** (`openrouter:web_fetch`).
- **Client side**: `permissions.deny` above for Claude Code; for Desktop/Chat, add the managed Tavily remote MCP server in §6 (see also §4).

### 3.6 Restart & verify

- Fully quit the app (⌘Q / tray → Quit) and relaunch: **3P config keys are read at launch only**.
- Open a Code session: `tvly search` works; no `WebSearch`/`WebFetch` in the tool list.
- Open a Chat session: the `tavily` managed MCP server shows enabled (Default state **On**, §6), a live-info question calls a Tavily MCP tool, and Activity shows no OpenRouter "web search cost" line. If the tools do not appear, check the **Egress** tab for `mcp.tavily.com`, then fully quit and relaunch.

---

## 4. Web search — what runs where (the decision matrix)

| Path | Where it runs | Controlled by | Code tab | Chat tab |
|---|---|---|---|---|
| Anthropic built-in `WebSearch` / `WebFetch` | server-side (Anthropic) | `permissions.deny` in `~/.claude/settings.json`; `disabledBuiltinTools` in 3P config | ❌ denied | ❌ not exposed |
| `openrouter:web_search` / `openrouter:web_fetch` (server tools, Exa-backed) | OpenRouter | workspace **Tools → Server Tools** toggles; or per-request `"enabled": false` | not used once denied | ❌ **403** after toggle off |
| `web` plugin (`:online`, `plugins:[{id:"web"}]`) — deprecated | OpenRouter | Settings → **Plugins** default; per-request override | n/a | n/a |
| Tavily plugin skills + `tvly` CLI | **host** (Bash on the Mac) | plugin enabled + CLI on PATH + `TAVILY_API_KEY` | ✅ **works** | ❌ sandbox VM is egress-locked; no tvly; pip/npm blocked |
| Tavily **remote MCP** (`https://mcp.tavily.com/mcp/`) | **Tavily-hosted**; the desktop app connects to it outside the Chat sandbox | **MCP SERVERS → Managed MCP servers** blank entry named `tavily`: Streamable HTTP, `Authorization: Bearer <your-tavily-key>` header, OAuth **None**, Default state **On**; **Egress** tab allows `mcp.tavily.com` if restricted (§6) | not needed — Code already has the plugin; expect duplicate Tavily tools if it also surfaces there | ✅ **tested way to give Chat Tavily** |
| Sandbox shell egress | Chat/tasks sandbox VM | 3P config `coworkEgressAllowedHosts` (unset = none) | — | default-deny; `403 blocked-by-allowlist` |

### What Chat actually showed before the MCP fix (why the plugin way fails there)

1. Built-in search → API error:
   `Tool 'web_search' is blocked by this workspace's server tool policy. A workspace admin can allow it on the workspace's Server Tools page.`
2. Trying the Code-tab approach in the Chat sandbox → failed:
   - `tvly` not installed in the VM,
   - `curl … | bash` installer stopped by the automatic safety check,
   - `pip install tavily-cli` → sandbox proxy rejects PyPI (host not on the allow list),
   - and even if installed, the proxy would block Tavily's API host (`api.tavily.com` — note this is a different host from the MCP endpoint `mcp.tavily.com` in §6).

The sandbox is intentionally narrow: *"Commands … can reach the hosts in `coworkEgressAllowedHosts`. … If the list is unset or empty, no host is allowed."* (Chat in Claude Desktop on 3P docs)

The resolution is not to widen the sandbox for `tvly`; it is to give Desktop its own app-side Tavily connection — the managed remote MCP server in §6.

---

## 5. OpenRouter side — turn off web search/fetch

1. Log in → **Settings → Tools**, **Server Tools** tab (workspace-level).
2. Under **Web access**, toggle OFF:
   - **Web Search** — `openrouter:web_search` — "Real-time web search during a generation … handled by third-party search providers." (Exa for non-native models)
   - **Web Fetch** — `openrouter:web_fetch` — "Fetches the contents of a URL the model asks for" (also Exa-backed)
3. Also check the **Plugins** tab: the (deprecated) **Web Search plugin** default should be off (`:online` / `plugins:[{id:"web"}]` path).
4. Effect (page's own fine print): *"Disallowing a tool rejects any request that asks for it with a 403 error."* That is the message the Chat tab printed.
5. Verify in **Activity** (`openrouter.ai/activity`): turns previously showed **"Includes $… web search cost"**; after the change they shouldn't.

Notes:

- Precedence: **request-level > account defaults**. If an app explicitly sends the tool in `tools`, the account default can't stop it.
- Pricing seen in docs: Exa `auto` ≈ **$0.007/request** (up to 10 results; +$0.001 per extra result); deep modes $0.012–0.015. Cheaper models can see search cost exceed token cost.
- If a request is rejected with 403 after the toggle, the client is *asking* for the blocked tool (see §6 for the clean fix: Tavily remote MCP instead of OpenRouter search).

---

## 6. Giving Desktop / Chat a real search again — Tavily remote MCP

The tested fix is Tavily's **remote MCP server**, added as a blank **Managed MCP server** in the desktop app. It is **not** the Code-tab Tavily plugin / `tvly` CLI (§3.4). **Do not modify the built-in Web search entry — that is the wrong direction.** Create a new blank entry for Tavily instead. If your screen shows provider choices such as brave / tavily / exa, you are in the built-in entry; back out and add a blank managed server.

### How to add Tavily right from your screen

1. Open **Developer → Configure Third-Party Inference…** (enable Developer Mode first via **Help → Troubleshooting → Enable Developer Mode** if the Developer menu is missing).
2. Under **MCP SERVERS → Managed MCP servers**, click **+ Add server ▾** (to the right of *Managed MCP servers*) and choose a **blank server entry**.
3. Fill in the server fields exactly:

   | Field | Value |
   |---|---|
   | Name | `tavily` |
   | URL | `https://mcp.tavily.com/mcp/` |
   | Transport | **Streamable HTTP** |
   | Headers | Click **+ Add** next to **Headers**. Header Name / Key: `Authorization` · Value: `Bearer <your-tavily-key>` |
   | OAuth | **None** (keep it off — authentication is the `Authorization` header above) |
   | Default state (optional) | **On**, so Tavily starts enabled automatically |

4. Click **Save Changes**, then **Apply Changes** at the bottom right.
5. After clicking **Apply Changes**, check the **Egress** tab in the left sidebar and ensure `mcp.tavily.com` is allowed if outbound domains are restricted.
6. Verify in a new Chat session: `tavily` shows enabled, a live-info question calls a Tavily MCP tool (e.g. `tavily_search`), and OpenRouter Activity shows no "web search cost" line. If the tools do not appear, fully quit (⌘Q) and relaunch — 3P config is read at launch — then re-check Default state **On** and the Egress tab.

Notes:

- Put the key **only** in the `Authorization` header value, as `Bearer <your-tavily-key>`. Do not append it to the URL as a query parameter: URLs end up in logs and screenshots. Tavily also supports OAuth, but that is a different setup — with header auth, OAuth stays **None**.
- The header value is a real secret stored in the local 3P config. Never commit that config, paste the value into a guide/blog/chat, or share a screenshot showing it. If a key has been exposed anywhere, rotate it in Tavily and update the header.
- Use the in-app form and let the app write the config. Do not hand-write a `managedMcpServers` JSON entry copied from a built-in `websearch` example (`"server": "websearch", "provider": "tavily"`, headers-helper script) — that is a different server type from the blank remote-MCP entry above, and guessing its schema is how this config went wrong before.

### Optional: let the Chat sandbox reach the network too

Only if you want Chat's *sandbox* (advanced file analysis) to do things like `pip install`/CLI calls. This is separate from the managed MCP connection above and is **not** a substitute for allowing `mcp.tavily.com` on the Egress tab. Add to the same 3P config:

```jsonc
"coworkEgressAllowedHosts": [
  "api.tavily.com",
  "registry.npmjs.org",
  "pypi.org",
  "files.pythonhosted.org"
]
```

- Format: hostname, `*.wildcard.com` (subdomains only), or `*`; `host:port` allowed except `*`.
- Docs: `pip` needs `pypi.org` + `files.pythonhosted.org`; "other hosts" → **403 Forbidden** with header `X-Proxy-Error: blocked-by-allowlist`.
- `api.tavily.com` here is only for sandbox code calling Tavily's API directly; the managed MCP endpoint host is `mcp.tavily.com`.
- Not recommended to set `["*"]` unless you accept the exposure.

---

## 7. Verification checklist

- [ ] Code tab has no `WebSearch`/`WebFetch` tool; `permissions.deny` contains both.
- [ ] `tvly search "test" --json` returns results in Code tab Bash.
- [ ] TUI behaves the same (same `~/.claude/settings.json`).
- [ ] OpenRouter Settings → Tools → Server Tools: Web Search & Web Fetch **off**; Plugins tab web plugin off.
- [ ] OpenRouter Activity: no "web search cost" lines on new turns.
- [ ] Managed MCP servers: blank entry named `tavily`, URL `https://mcp.tavily.com/mcp/`, Transport **Streamable HTTP**, `Authorization: Bearer <your-tavily-key>` header, OAuth **None**, Default state **On**; **Save Changes** then **Apply Changes** clicked.
- [ ] Egress tab: `mcp.tavily.com` allowed (if outbound domains are restricted).
- [ ] Chat with live-info question: a Tavily MCP tool runs and the model no longer reports "blocked by this workspace's server tool policy" for every attempt.
- [ ] `~/Library/Logs/Claude-3p/main.log` shows `configSource: 'local', provider: 'gateway'` after restart.
- [ ] (If used) `coworkEgressAllowedHosts` listed hosts are reachable from the Chat sandbox; unlisted ones give 403 `blocked-by-allowlist`.

---

## 8. Troubleshooting

| Symptom | Meaning | Fix |
|---|---|---|
| `Tool 'web_search' is blocked by this workspace's server tool policy…` | OpenRouter workspace Server Tools toggle off; client still asks for the tool | Re-enable if you accept Exa billing, OR add the Tavily remote MCP managed server (§6) so Chat searches via Tavily instead |
| `403 Forbidden`, `X-Proxy-Error: blocked-by-allowlist`; `pip` → `Tunnel connection failed: 403 Forbidden` | Host not in `coworkEgressAllowedHosts` (unset = none) | Add the host to `coworkEgressAllowedHosts` in the local 3P config, restart |
| `tvly: command not found` in Chat sandbox | Sandbox VM ≠ host; the host's global npm bin (`$(npm prefix -g)/bin`) isn't visible in it | Expected. Use the Code tab plugin, or the Tavily remote MCP managed server in Chat (§6) |
| `curl … | bash` installer stopped by safety check | Automatic guard on piped installers in the Chat sandbox | Don't pipe into bash; use the Tavily remote MCP managed server (§6) |
| `tavily` MCP tools missing or disabled in Chat | Entry not applied/enabled, or app read config before the change | Re-check §6 fields (blank entry, Default state **On**), **Save Changes → Apply Changes**, then fully quit (⌘Q) and relaunch |
| Tavily MCP auth error (401/403 from `mcp.tavily.com`) | Header name/value wrong, OAuth left on, or key rotated/revoked | Header must be `Authorization` = `Bearer <your-tavily-key>`, OAuth **None**, URL exactly `https://mcp.tavily.com/mcp/` with no key in the query string; re-enter a current key |
| Tavily MCP connection blocked / times out | Outbound domains restricted and MCP host not allowed | **Egress** tab (left sidebar): allow `mcp.tavily.com`, Apply Changes, relaunch |
| Duplicate Tavily tools in Code tab | Code plugin (§3.4) and Desktop managed MCP (§6) are two separate Tavily paths | Expected overlap; keep plugin for Code/TUI and managed MCP for Chat, or disable one surface if the duplication confuses tool choice |
| Code tab has no web search at all | `permissions.deny: ["WebSearch","WebFetch"]` in `~/.claude/settings.json` | That's the intended state; use Tavily plugin skills |
| OpenRouter billing shows "web search cost" | `openrouter:web_search`/`web` plugin ran (Exa) | §5 toggles; check Activity |
| App didn't pick up config change | 3P config read at launch only | Fully quit (⌘Q) and relaunch |
| Unsure which config was loaded | — | `~/Library/Logs/Claude-3p/main.log` → `Credentials loaded { configSource: 'local', … }` |
| Developer menu missing | Developer mode off | Help → Troubleshooting → Enable Developer Mode |

---

## 9. File map (macOS)

| Path | What |
|---|---|
| `~/.claude/settings.json` | Claude Code settings — shared by **Code tab + TUI** (env, `permissions.deny`, `enabledPlugins`, model picker) |
| `~/.claude/settings.local.json` | project/user-local overrides (empty here) |
| `~/Library/Application Support/Claude-3p/claude_desktop_config.json` | app prefs — `deploymentMode: "3p"`, `coworkUserFilesPath`, `preferences` (incl. `coworkWebSearchEnabled` …) |
| `~/Library/Application Support/Claude-3p/configLibrary/<uuid>.json` | **local 3P config** — `inferenceProvider`, `inferenceGatewayBaseUrl`, `inferenceGatewayApiKey`, `allowedPluginMarketplaces`, managed MCP servers incl. the `tavily` entry's `Authorization` header (**secret — do not commit or screenshot**), egress settings, … `_meta.json` = active index |
| `~/Library/Logs/Claude-3p/main.log` | app log (config source, providers, marketplaces) |
| `$(npm prefix -g)/bin/tvly` | symlink → `@tavily/cli/dist/cli.js` (npm-installed, Node) |
| `~/Library/Caches/claude-hostloop-plugins/…/tavily/skills/` | cached Tavily plugin skill files (tavily-search, -extract, -map, -crawl, -research, -dynamic-search, -cli) |

---

## 10. Reference docs (official)

- Chat in Claude Desktop on 3P (sandbox network, `coworkEgressAllowedHosts`, advanced file analysis) — <https://claude.com/docs/third-party/claude-desktop/chat>
- Tavily MCP server — remote endpoint `https://mcp.tavily.com/mcp/`, `Authorization: Bearer <your-api-key>` header auth (OAuth also supported, not used here) — <https://github.com/tavily-ai/tavily-mcp>
- Web tools on 3P — `disabledBuiltinTools` and related built-in tool policy (the built-in `websearch` provider entry is **not** the setup in §6) — <https://claude.com/docs/third-party/claude-desktop/web-tools>
- Configuration reference (`coworkEgressAllowedHosts`, `managedMcpServers`, egress, `disabledBuiltinTools`, `builtinToolPolicy`) — <https://claude.com/docs/third-party/claude-desktop/configuration>
- Single-machine setup (Developer mode / Configure Third-Party Inference) — <https://claude.com/docs/third-party/claude-desktop/installation>
- In-app configuration window — <https://claude.com/docs/third-party/claude-desktop/in-app-configuration>
- OpenRouter Plugins / web search — <https://openrouter.ai/docs/guides/features/plugins>
- OpenRouter web search (web plugin, Exa pricing) — <https://openrouter.ai/docs/guides/features/plugins/web-search>

---

## 11. Known limits / caveats

- **Chat tab cannot run skills or CLI tools from its sandbox.** Its egress is allow-list only; Tavily in Chat comes from the app-side managed remote MCP server (§6), not from anything installed in the sandbox — and restricted egress can still block it until `mcp.tavily.com` is allowed on the Egress tab.
- **`openrouter:web_search` block is a hard 403**, not a silent skip — clients that always inject the tool will surface an error per turn.
- **Request-level settings beat account defaults** — account-level toggles can't override a client that explicitly sends the tool.
- Deep `sandbox.network.allowedDomains` (Claude Code sandbox) is documented as ignored/overridden in the Desktop 3P setup; use `coworkEgressAllowedHosts` for the desktop sandbox.
- Keys and secrets: the 3P config holds your gateway key (`inferenceGatewayApiKey`) and the Tavily MCP `Authorization: Bearer …` header value. Do not commit these files, put the Tavily key in the MCP URL, or paste it into guides, blogs, chats or screenshots; rotate any key that has been exposed and update the header.
