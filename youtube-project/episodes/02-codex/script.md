# Episode 2 script — Codex

### 1 · Hook
I'm Robert. Episode two is Codex, and my rule is free first. I sign in with a free ChatGPT account, and when I want a stronger or cheaper lane, I switch one profile to paid DeepSeek V4 Flash on OpenRouter. Desktop, terminal, and VS Code — terminal and editor share one dot-codex folder.

### 2 · The matrix
Here's my map. Windows is the tricky part. The desktop app lives natively on Windows eleven, with its config in my Windows home. Everything else — the terminal and VS Code — runs inside WSL2, sharing one dot-codex. On the Mac side, the desktop app needs macOS fourteen or later, and Intel support ends January fifteenth, twenty twenty-seven — so terminal and VS Code carry the Mac.

### 3 · Desktop on Windows 11
Desktop on Windows: I sign in free, then point the model requests at OpenRouter. The key goes in an environment variable, never in a file. In config dot toml, the provider, model, and catalog keys sit above the first table header — below it, they silently belong to the wrong table. A local models dot json puts DeepSeek in the picker.

### 4 · Desktop restart fix
The fix that mattered: closing the window is not quitting. Background processes keep the old config and the old environment. I quit, end the Codex and ChatGPT processes in Task Manager, reopen, and start a new chat — never an old thread. Then I check OpenRouter's activity page: the DeepSeek slug there proves the route.

### 5 · Terminal profiles
My terminal Codex is the Linux binary inside WSL2, and the two lanes live there. Plain codex means my free ChatGPT login. Codex dash p openrouter layers a profile file that swaps in OpenRouter — provider, model, catalog — without touching the login. The base config stays provider-neutral, so the free lane never leaks into the paid one, or the other way round.

### 6 · VS Code plugin
In VS Code, I install the official openai dot chatgpt extension inside the Remote WSL window, so the plugin runs in WSL2 and shares one dot-codex with the terminal. The sidebar runs my default ChatGPT account; the paid lane is codex dash p openrouter in the terminal. Same files, diffs in Source Control, staged hunk by hunk. My rule: every agent through Remote WSL, nothing configured in native PowerShell.

### 7 · Free plan, honestly
The free plan, honestly. OpenAI's pricing page, checked December twenty-fifth, lists Free as limited Codex in the desktop app, with the terminal and editor from Plus. But my own WSL2 test signed in free in the CLI and got answers. Both facts are true today; neither is a promise. Check your account, and keep the paid profile ready.

### 8 · Search
Search has two doors. Codex's built-in search service ran at zero search fees in my test, even beside a paid third-party model — but its quotas on the free plan are undocumented, and its tool schemas bloat every prompt. Tavily is the predictable lane: explicit quota, explicit citations. I keep both, and I choose per task.

### 9 · Verdict
My verdict: free login for everyday Codex, one profile flag for paid DeepSeek — headline seven cents in, fourteen out per million tokens on December twenty-fifth, one million context. Desktop native on Windows eleven; terminal and VS Code inside WSL2, and the same pair carries the Mac. Commands and my full guides are linked below. I'm Robert — see you in episode three.
