# Episode 5 storyboard — DSH (detailed setup)

| # | Scene | On-screen |
|---|---|---|
| 1 | Hook + map | DSH exact setup · Win11 native · macOS 15 CLI · per profile |
| 2 | Key first | OpenRouter Keys → name dsh · $1–$2 limit · lifetime gotcha |
| 3 | Win desktop model | Settings→Models · openrouter/free default · apiKeyEnv ref |
| 4 | Win desktop search | plugin command · restart app · Tavily/API key/Basic/local · Overridden |
| 5 | Default search off | Automatic globe $0.05–0.07 · expected tavily/keyed/searchProvider YAML |
| 6 | Win TUI profile | pi-tui plugin · backup · apiKeyEnv + append tavily/web YAML |
| 7 | Restart TUI host | dsh-tui-restart -Start · project folder · web_search x1 |
| 8 | macOS check + install | command -v/version checks · Node range · dist-tags · explicit @0.3.0-rc.4 |
| 9 | macOS profiles | dsh web :3080 · headless · Pi TUI @0.7.0 / rc.5 |
| 10 | macOS model patch | pi-tui YAML apiKeyEnv/baseURL/models · --dump-config grep |
| 11 | macOS keys + Tavily | secrets env export · daemon restart · plugin @0.8.1-rc.2 · ModSearch optional |
| 12 | Verify + verdict | test search · Activity $0.00 no globe key dsh · Tavily +~1 |
