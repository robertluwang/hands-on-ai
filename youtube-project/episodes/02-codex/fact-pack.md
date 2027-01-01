# Fact pack — Episode 2 Codex (checked 25 Dec 2026)

- Desktop Mac requirements: macOS 14+, Apple silicon (M1+) or Intel today;
  official Intel Mac support for the ChatGPT desktop app, Codex CLI and IDE
  extension ends 15 Jan 2027, after which a supported version needs Apple
  silicon. Existing installs are not disabled. Source: OpenAI Help Center,
  "Downloading the ChatGPT macOS app" and "End of Intel Mac support for
  ChatGPT and Codex" (help.openai.com), checked 25 Dec 2026.
- Free plan: OpenAI pricing lists Free/Go as limited Codex (GPT-6 Luna,
  desktop app, subject to rollout), CLI/IDE/web/cloud from Plus. My WSL2
  test (Codex CLI 0.179.0, Dec 2026) signed in with a free account in the
  CLI and answered, including a tvly lookup. Limits untested.
- Desktop Win11 tested 2026-12-21: free login, OpenRouter provider in
  config.toml, models.json picker (DeepSeek V4 Pro/Flash), restart fix,
  activity-page verification. Tavily replacement on desktop untested.
- TUI WSL2 tested Dec 2026: default free login; `-p openrouter` profile
  layers ~/.codex/openrouter.config.toml; base config provider-neutral;
  Tavily CLI + skills; whole chain verified.
- VS Code: official extension openai.chatgpt reads ~/.codex/config.toml;
  named profiles are separate ~/.codex/<name>.config.toml files; sidebar
  default account, integrated terminal for the OpenRouter profile; diffs
  via /diff or Source Control. My Win11 setup (corrected 26 Dec 2026):
  the extension is installed inside the Remote-WSL window, so the plugin
  runs in WSL2 and shares the WSL ~/.codex with the terminal TUI; only
  the desktop app is native Win11 with Windows-home config. My rule from
  Win11 testing: all agents go through the Remote WSL extension, no
  config on Win11 native PowerShell.
- DeepSeek V4 Flash on OpenRouter: 1,048,576 context; headline
  $0.07 in / $0.14 out per 1M tokens, 25 Dec 2026; providers vary
  (default route seen at $0.09/$0.18). Check the model page.
- search_service: $0 search fees in my 34-minute / 68-request test
  ($0.0218 total inference); undocumented free quotas; ~26 connector tool
  schemas can bloat prompts on non-OpenAI providers; Tavily predictable.
