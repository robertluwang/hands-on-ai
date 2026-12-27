# Episode 4 script — Grok Build

### 1 · Hook
I'm Robert. Episode four is Grok Build, and my rule is still free first — xAI's free plan for everyday work, OpenRouter when I want another model. But here is the honest part up front: only the CLI works with my OpenRouter models. No desktop lane, no official VS Code extension. The terminal is the product.

### 2 · The map
Here's my map. On macOS, Grok Build lives in my native terminal. On Windows eleven, the CLI runs inside WSL2, and VS Code reaches it through the Remote WSL window — extension and CLI installed on the remote side. Nothing configured in native PowerShell. Two machines, one rule: the agent runs where the code lives.

### 3 · Two homes
The whole setup is two isolated homes, switched by one variable: GROK_HOME. Dot-grok is my xAI free plan. Dot-grok-openrouter is my OpenRouter profile. Separate folders mean separate logins, separate default models, nothing overwriting the other. I keep the channel blocks in both configs, so grok update keeps working.

### 4 · xAI free profile
Profile one is free. In dot-grok, my default model is grok-4.7, and I run grok login once for this profile. That's it — no key to manage, no billing to watch. This is the lane I start in, and the alias grok-free always lands me here, whichever terminal I opened.

### 5 · OpenRouter profile
Profile two is where OpenRouter lives — in the CLI config, nowhere else. My default there is openrouter-free, a hundred twenty-eight K context, and I set the session summary model to the same free slug, so Grok never calls an xAI model just to title my sessions. My key stays in the environment, never in the config file.

### 6 · DeepSeek lane
When free is not enough, the same profile carries DeepSeek V4 Flash — one million context, and my paid fallback. Three aliases run my day: grok-free, grok-or for OpenRouter free, grok-ds straight to DeepSeek. Headless works too, with a dash-p prompt. I verify each home with grok inspect, pointing at its own config.

### 7 · VS Code buttons
So what about VS Code? There is no official xAI extension, so I built my own local one: Grok Buttons. Three buttons in the editor title — xAI free, OpenRouter free, DeepSeek. Each opens a terminal in my workspace, sets GROK_HOME, and launches the CLI. It looks like integration; underneath, it is still the CLI doing the work. No telemetry, no extra layer.

### 8 · Traps
Three traps cost me time. Launch bare grok instead of an alias, and you silently fall back to the free home — your OpenRouter config never loads. A four-oh-one means the key is not exported in that terminal; a GUI-launched VS Code can miss it entirely. And when the free model's hundred twenty-eight K context fills up, I compact — or switch to DeepSeek's million.

### 9 · Verdict
My verdict: xAI free first, OpenRouter free second, DeepSeek V4 Flash when it matters — seven cents in, fourteen out per million tokens on December twenty-fifth, providers vary. Two homes, three aliases, and one honest limit: OpenRouter means CLI. Guides linked below. I'm Robert — episode five next.
