---
kind: episode
number: "05"
slug: dsh
status: published
duration: "3:53"
published_at: 2026-12-28
video_id: wNxkrawozJk
url: https://youtu.be/wNxkrawozJk
---

# Metadata — Episode 5

## Title
DSH Free Setup — Own Tavily, Default Search Off (Win11 + macOS)

## Thumbnail text
EPISODE 05 · HANDS-ON AI CODING / DSH / Free. Own Tavily. /
Default search off. / DeepSeek Harness · Windows + macOS / 05

## Description
I'm Robert. Episode 5 of my hands-on AI coding series: DSH, the
DeepSeek Harness, exact free setup — capped key first, free model,
my own Tavily search, default system search off. Every client is its
own profile, so every profile gets configured.

Step 1: OpenRouter dashboard → Keys → Create key, name it `dsh`,
credit limit $1–$2 (lifetime unless a reset period is set). Other
tools keep their own keys.

Windows desktop: Settings → Models, add OpenRouter with the capped
key, slug `openrouter/free` as default; the key is stored as the
shared reference `OPENROUTER_API_KEY`. Search:
`dsh plugin --profile desktop add dsh-web-search-plugin`, fully quit
and restart the app, then Settings → Web search & fetch: provider
Tavily, Auth mode API key chosen explicitly, my own Tavily key
(ref `TAVILY_API_KEY`, free plan 1,000 credits/month), depth Basic,
topic General/News, local fetch, Save → Overridden badges. Expected
patch entries: `provider: tavily`, `tavilyMode: keyed`,
`tavilyApiKey: ""`, `searchProvider: dsh-web-search`. Left on
Automatic, `openrouter/free` routes to a billed per-search tool —
globe rows $0.05–$0.07 over $0.00 model rows. Pinning Tavily
replaces that default.

Windows TUI is the `pi-tui` profile: same plugin command with
`--profile pi-tui`, back up `profiles\pi-tui\cordis.patch.yml`, set
`openrouter: {apiKeyEnv: OPENROUTER_API_KEY}`, append the Tavily and
web entries, then `dsh-tui-restart -Start` — the host reads config
only at start — and run `dsh-tui` from a project folder.

macOS 15 CLI: check `command -v dsh`, `dsh --version`,
`node --version` first. Node ^24.22.3 (24.x) or >=26.13.1; Node 25
is out. Inspect `npm view @deepseek-ai/dsh dist-tags` and engines,
install an explicit version (example `@deepseek-ai/dsh@0.3.0-rc.4`),
never assume newest. `dsh web` serves http://127.0.0.1:3080;
headless takes a prompt. Pi TUI:
`dsh plugin --profile pi-tui -- add @xmoon76/dsh-pi-tui@0.7.0`
(with DSH 0.3.0-rc.5). Register models in
`~/.dsh/profiles/pi-tui/cordis.patch.yml` — `apiKeyEnv`, baseURL
https://openrouter.ai/api/v1, `openrouter/free` and
`deepseek/deepseek-v4-flash` — verify with
`dsh --profile pi-tui --dump-config | grep -i openrouter`. Keys are
exported before the host starts (hidden prompt or sourced secrets
file, never plain YAML), Tavily plugin
`dsh-web-search-plugin@0.8.1-rc.2` into pi-tui with the same
entries; ModSearch `@liustack/modsearch@5.10.17` is optional, web
profile only.

Verify: ask "what is news today?", see the `web_search` call, then
OpenRouter Activity — $0.00, no globe, no "Web search" line, API Key
`dsh` — and Tavily up about one credit. Weekly glance after that.
Paid DeepSeek V4 Flash fallback: $0.07 in / $0.14 out per million
tokens on 25 Dec 2026; providers vary.

My guides:
- DSH on Windows, free LLM + free search (desktop + TUI): https://robertluwang.github.io/artark-ai/posts/2026-12-19-deepseek-harness-dsh-windows-11-tui/
- DSH CLI setup on macOS 15: https://robertluwang.github.io/artark-ai/posts/2026-12-24-dsh-cli-setup-macos-15/
- Older Mac? DSH on macOS 13: https://robertluwang.github.io/artark-ai/posts/2026-12-17-deepseek-harness-dsh-macos-13-free/

Narration: Microsoft Edge TTS, en-US-AndrewNeural. Keys in my guides
are placeholders — use your own and set a per-key credit limit.

## Chapters
0:00 Hook + map — exact setup, per profile
0:17 Key first — capped dsh key
0:34 Win desktop model — openrouter/free
0:52 Win desktop search — plugin + Tavily settings
1:16 Default search off — expected YAML
1:34 Win TUI profile — edit pi-tui
1:54 Restart the TUI host
2:07 macOS check + install — Node, explicit version
2:33 macOS profiles — web, headless, Pi
2:49 macOS model patch — register + dump-config
3:10 macOS keys + Tavily plugin
3:28 Verify + verdict

## Tags
dsh, deepseek harness, deepseek, openrouter, tavily, free llm,
web search, windows 11, macos, cli, tui, ai coding agent
