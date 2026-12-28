# Episode 5 fact-pack — DSH (latest setup, detailed)

- Key first: OpenRouter Keys → create `dsh`, $1–$2 credit limit,
  lifetime unless reset; other tools own keys. Win guide §3.
- Win desktop model: Settings→Models, OpenRouter + capped key,
  `openrouter/free` default, ref `OPENROUTER_API_KEY`, patch shows
  apiKeyEnv + agent-default-model. Win guide §4.1.
- Win desktop search: `dsh plugin --profile desktop add
  dsh-web-search-plugin`, full restart, Settings→Web search & fetch:
  Tavily, Auth API key explicit, ref `TAVILY_API_KEY`, Basic,
  General/News, local fetch, Save→Overridden. Expected YAML provider
  tavily/tavilyMode keyed/tavilyApiKey ""/searchProvider
  dsh-web-search, fetchProvider http. Win guide §4.3–4.4.
- Default Automatic: non-DeepSeek incl. openrouter/free → billed
  per-search server tool, globe $0.05–0.07 vs $0.00 model rows.
  Pinning own provider replaces it. Win guide §1–2 (setup reason only).
- Win TUI: pi-tui plugin command, backup cordis.patch.yml,
  apiKeyEnv edit, append tavily (topic news) + web entries,
  `dsh-tui-restart -Start`, run from project folder, Activity
  web_search x1. Host reads config only at start. Win guide §6–7.
- macOS checks: command -v dsh / versions; Node ^24.22.3 or
  >=26.13.1, 25 out; npm view dist-tags/engines; explicit
  @deepseek-ai/dsh@0.3.0-rc.4 example, don't assume newest.
  macOS 15 guide §1–2.
- macOS profiles: dsh web 127.0.0.1:3080, headless prompt,
  Pi TUI @xmoon76/dsh-pi-tui@0.7.0 with DSH 0.3.0-rc.5 in pi-tui.
  macOS 15 guide §3–4.
- macOS patch: ~/.dsh/profiles/pi-tui/cordis.patch.yml merge
  apiKeyEnv/api/baseURL/models (openrouter/free,
  deepseek/deepseek-v4-flash); --dump-config grep verify; DeepSeek
  account separate. macOS 15 guide §5.
- macOS keys/Tavily: export before host start (hidden prompt or
  ~/.config/secrets/ai.env source + daemon restart), never plain
  YAML; dsh-web-search-plugin@0.8.1-rc.2 into pi-tui, same entries;
  ModSearch @liustack/modsearch@5.10.17 optional web only.
  macOS 15 guide §5, §3.
- Verify: "what is news today?", Trajectory/Activity web_search,
  Activity $0.00 no globe/no Web search line/key dsh, Tavily +~1,
  weekly glance, tool-ignored resend/pin. Win guide §5–6, §8, §10.
- Own Tavily free plan 1,000 credits/month. DeepSeek V4 Flash
  $0.07/$0.14 per 1M, 25 Dec 2026, providers vary.
