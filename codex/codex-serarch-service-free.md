# Deep Research: How Codex’s Built-in `search_service` Works for Free Alongside Paid Third-Party Models

When I pair OpenAI Codex CLI with a paid third-party LLM via OpenRouter (like `deepseek/deepseek-v4-flash`), Codex’s built-in web search—`codex_apps.search_service.web_run`—still executes at **$0 in search fees**, even when my ChatGPT account is on the Free plan and my config sets `web_search = "disabled"`.

This report breaks down the architecture, why OpenRouter doesn’t bill for the search itself, what the hidden costs actually are, and the exact trade-offs for my setup.

---

## 1. Executive Summary

* **Two separate billing paths:** LLM inference goes to **OpenRouter → DeepInfra** (billed per token), while web search executes through **OpenAI’s remote `codex_apps` MCP server** (`[https://chatgpt.com/backend-api/wham/apps](https://chatgpt.com/backend-api/wham/apps)`), authenticated by my local ChatGPT OAuth token.
* **Why `web_search = "disabled"` doesn't stop it:** That config flag only disables Codex’s *native model-level web search*. Because `search_service.web_run` is exposed as a remote App/Connector MCP tool call (`mcpToolCall`) rather than a `webSearch` item, it bypasses `web_search = "disabled"` completely.
* **The real cost is prompt tokens, not search fees:** My 34-minute OpenRouter session (68 API requests, 1 model) cost only **$0.0218 total (~$0.00032/request)** because of cheap DeepSeek V4 Flash pricing and prompt caching. However, Codex inlines the schemas of its ~26 hidden `codex_apps` tools into requests for non-OpenAI providers, which can bloat turn-1 prompts.

---

## 2. Architecture: Why `search_service` Is Separate from OpenRouter

Unlike third-party MCP plugins such as **Tavily** (which run via their own `mcp_config.json`, require a separate API key, and bill Tavily credits per call), Codex’s built-in search is a **first-party OpenAI App/Connector** bundled into Codex’s runtime.

```
My Prompt
   │
   ▼
Codex CLI (with openrouter.config.toml)
   ├──► [LLM Inference]  ──► OpenRouter ──► DeepInfra (DeepSeek V4 Flash)
   │      • Paid per token ($0.0218 across 68 requests in my test)
   │
   └──► [Tool Execution] ──► OpenAI Remote MCP Server (codex_apps)
          • Endpoint: https://chatgpt.com/backend-api/wham/apps
          • Auth: My ChatGPT OAuth token (~/.codex/auth.json)
          • Tool: connector_openai_search_service / search_service.web_run
          • Cost on OpenRouter: $0.00

```

### Capabilities Exposed by `codex_apps.search_service.web_run`

Unlike a bare snippet API, `search_service.web_run` bundles multiple web operations under one connector:

* `system2_search_query` — general web search
* `image_query` — image search
* `literature_search_query` — academic literature search
* Interactive browsing primitives (`open`, `click`, `find`, `screenshot`)

---

## 3. Hidden Costs & Technical Limitations

Even though OpenAI currently absorbs the backend search cost, using `codex_apps.search_service.web_run` with a custom `model_provider` comes with real technical quirks documented in upstream Codex issues:

### A. Prompt / Context-Window Bloat on Non-OpenAI Providers

When Codex runs against OpenAI’s own models, it can defer app/connector definitions behind tool search. For **non-OpenAI providers**, Codex has a known issue (`openai/codex#56820`) where it **inlines the full schemas of all `codex_apps` connector tools** directly into the first request—up to ~26 tools and roughly **80K tokens** of tool definitions before any user content.

* On **local models** with 32K context windows, this immediately triggers `context_length_exceeded` errors.
* On **OpenRouter**, I pay input-token fees for those schemas on every uncached turn—though cheap models with prompt caching (like DeepSeek V4 Flash) keep the total dollar cost tiny.

### B. Undocumented Free-Plan Quotas

OpenAI’s ChatGPT Free plan is formally framed as limited trial access to Codex. Because `search_service.web_run` runs against OpenAI’s backend via your ChatGPT OAuth session without a published separate quota for BYO-model users:

* It works today with no paywall block, even on a Free token.
* OpenAI can introduce rate limits, gate `codex_apps` behind paid plans, or change `wham/apps` authorization at any time without breaking any OpenRouter SLA.

### C. Garbled Citation Markers on Custom Providers

Because `search_service.web_run` emits OpenAI-style web-search citation markers, third-party models and UIs wired through a custom `model_provider` can occasionally render garbled citation strings inside assistant messages.

### D. Privacy & Least-Privilege Boundaries

`codex_apps` groups **all** connected ChatGPT workspace apps (Gmail, Slack, GitHub, Google Drive, Notion, browsing tools) under one MCP namespace. Leaving `apps` enabled globally means:

* Every extra app you connect in ChatGPT enlarges the tool schema sent to OpenRouter.
* Any connected account exposed through `codex_apps` sits inside the agent’s reachable tool surface unless individually disabled.

---

## 4. `search_service` vs. `tavily_search`

| Dimension                                 | `codex_apps.search_service.web_run`                 | `mcp__tavily__tavily_search`                   |
| ----------------------------------------- | --------------------------------------------------- | ---------------------------------------------- |
| **Type**                                  | First-party Codex App (Connector)                   | Third-party MCP plugin                         |
| **Config / Manifest**                     | Internal + `~/.codex/cache/codex_apps_tools/*.json` | `tavily/.../mcp_config.json`                   |
| **Auth**                                  | ChatGPT OAuth token (`~/.codex/auth.json`)          | Tavily API key                                 |
| **Search Cost**                           | **$0** (currently absorbed by OpenAI)               | Tavily credits per call                        |
| **Affected by `web_search = "disabled"`** | No (runs via `mcpToolCall`)                         | No (runs via MCP)                              |
| **Reliability / SLA**                     | Undocumented on Free plan; subject to change        | Predictable, explicit quota & billing          |
| **Best Use Case**                         | Everyday low-cost browsing & web lookup             | Fallback, predictable deep crawling/extraction |

---

## 5. Recommended Configuration Strategy

For my setup (`deepseek/deepseek-v4-flash` via OpenRouter at ~$0.02 per half-hour session):

1. **Keep `apps` enabled when you want free search:** At ~2.2¢ for 68 requests, prompt caching absorbs most of the schema overhead, making `search_service` an unbeatable bargain right now.
2. **Audit my 26 cached tools once:** Confirm no sensitive workspace connectors we don’t want DeepSeek touching are exposed via `codex_apps`:
```bash
cat /Users/oldhorse/.codex/cache/codex_apps_tools/*.json | python3 -c "
import json, sys
data = json.load(sys.stdin)
for meta in data.get('tool_list_meta', {}).get('openai/apps', []):
    print(f\"{meta.get('connectorName', 'N/A'):30s} | {meta.get('connectorId')}\")
"

```


3. **Disable unused connectors or disable `apps` per session:** To shrink prompt tokens on pure coding sessions without losing `search_service` globally, pass `--disable apps` at launch, or disable individual connectors in `~/.codex/config.toml`:
```toml
[apps.<connector_id>]
enabled = false

```


4. **Keep Tavily as reliable fallback:** Because `search_service` on a Free ChatGPT token is undocumented behavior, keep Tavily MCP plugin configured so we can switch seamlessly if OpenAI ever throttles or gates `wham/apps`.