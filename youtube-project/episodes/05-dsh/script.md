# Episode 5 script — DSH

### 1 · Hook and map
I'm Robert. Episode five is DSH, the DeepSeek Harness — the exact setup: free model, my own Tavily search, default system search off. Windows eleven is native, desktop plus terminal UI; macOS fifteen is the CLI. Every client is its own profile.

### 2 · Key first
Step one: OpenRouter dashboard, Keys, Create key. Name it dsh, set a one-to-two-dollar credit limit, other tools keep their own keys. Gotcha: the limit counts lifetime usage unless I set a reset period. A used-up key just stops, which is exactly the protection I want.

### 3 · Windows desktop model
Windows desktop: Settings, Models. Add OpenRouter, paste the capped key, add slug openrouter/free, set it default. The key is stored as the shared reference OPENROUTER_API_KEY, never in the profile file. The patch file then shows the free router as the agent default model.

### 4 · Windows desktop search
Search: run the plugin command for the desktop profile, then fully quit and restart the app. Settings, Web search and fetch: provider Tavily, auth mode API key chosen explicitly — pasting a key does not switch it — my own Tavily key, depth Basic, local fetch. Save; both fields show Overridden. Topic is General, or News if I mostly ask about recent events.

### 5 · Default search off
That pinning switches the default off. On Automatic, openrouter/free routes to a billed per-search tool — globe rows, five to seven cents over zero-cost model rows. After Save, the patch shows provider tavily, tavilyMode keyed, empty tavilyApiKey, searchProvider dsh-web-search.

### 6 · Windows TUI profile
The TUI is the pi-tui profile; desktop settings don't carry over. Same plugin command, profile pi-tui. Back up its cordis.patch.yml, set openrouter apiKeyEnv to the shared reference, and append the Tavily and web entries on screen. Don't touch the other entries in that file, and keep the backup until a test search passes.

### 7 · Restart the TUI host
The host reads config only at start; closing the client doesn't restart it. Run dsh-tui-restart with Start, launch dsh-tui from a project folder, ask what is news today — Activity should read web_search times one.

### 8 · macOS check and install
Mac: check command -v dsh, dsh version, node version first. This release wants Node twenty-four point twenty-two point three plus in the twenty-four line, or twenty-six point thirteen point one plus — Node twenty-five is out. Inspect dist-tags and engines, install an explicit version, never assume newest. With nvm, each Node version has its own global packages, so I re-check after switching.

### 9 · macOS profiles
Official profiles: dsh web on localhost thirty eighty, headless takes a prompt. Terminal UI is community Pi — add dsh-pi-tui zero point seven point zero into pi-tui, paired with DSH release candidate five, start from the project folder.

### 10 · macOS model patch
Models register in the pi-tui patch file. Merge, don't duplicate: openrouter with apiKeyEnv, base URL, model IDs openrouter/free and deepseek-v4-flash. Verify with dump-config piped to grep. DeepSeek account stays separate. A key alone registers nothing — the patch is what lists the models.

### 11 · macOS keys and Tavily
Keys reach the host before it starts: hidden prompt or a sourced secrets file, never plain YAML. Tavily plugin, pinned version on screen, into pi-tui with the same entries as Windows. ModSearch optional, web profile only. If the host is already running without the keys, I restart the daemon with them exported.

### 12 · Verify and verdict
Verify: test search, then Activity — zero dollars, no globe, no web search line, key name dsh — Tavily up about one credit, weekly glance after. Tool-ignoring free model? Resend or pin. Verdict: capped key, own Tavily pinned, default off. DeepSeek V4 Flash seven in, fourteen out per million, December twenty-fifth, providers vary. I'm Robert.
