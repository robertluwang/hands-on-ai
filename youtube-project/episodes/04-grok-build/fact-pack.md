# Episode 4 fact-pack — Grok Build

Sources: my CLI guide/blog (2026-12-22) and VS Code guide/blog (2026-12-24,
verified vs VS Code 1.151.1, Grok CLI 2.0.25). Robert's correction
2026-12-27: only the CLI works with OpenRouter models in his setup.

- Two isolated profiles via `GROK_HOME`: `~/.grok` xAI Free Plan (default
  `grok-4.7`, `grok login` once per profile), `~/.grok-openrouter` OpenRouter.
  Keep `[cli]`/channel blocks so `grok update` works.
- OpenRouter profile: default `openrouter-free` (`openrouter/free`, 128k),
  `session_summary = "openrouter-free"` so titles don't call an xAI model;
  `deepseek-v4-flash` (`deepseek/deepseek-v4-flash`, 1,048,576 context).
  `env_key = "OPENROUTER_API_KEY"`, chat_completions, openrouter.ai/api/v1.
- Aliases `grok-free` / `grok-or` / `grok-ds`, headless `grok-ds -p "..."`,
  verify `grok-free inspect` / `grok-or inspect`.
- Traps: bare `grok` falls back to `~/.grok`; 401 = key not exported in the
  active terminal (GUI-launched VS Code may miss it); 404 = test the slug;
  128k free limit → `/compact` or DeepSeek 1M.
- VS Code: no official xAI extension; my local Grok Buttons 0.0.4, three
  editor-title buttons, terminal env `GROK_HOME`, no telemetry, no ACP layer.
  Remote WSL: extension + CLI installed on the remote side. Community GUI
  alternatives are not my route (not presented as OpenRouter surfaces).
- Windows: CLI inside WSL2, Remote-WSL terminal, nothing in native
  PowerShell. macOS: native terminal.
- DeepSeek V4 Flash headline $0.07 in / $0.14 out per 1M tokens,
  25 Dec 2026, providers vary (Episodes 2–3 figure).
