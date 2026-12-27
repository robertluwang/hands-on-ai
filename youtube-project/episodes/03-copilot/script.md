# Episode 3 script — GitHub Copilot

### 1 · Hook
I'm Robert. Episode three is GitHub Copilot, and my rule is free first. I run four lanes: Copilot Free in VS Code, my own OpenRouter key when I want another model, Tavily for quiet search, and the Copilot CLI in the terminal. Same setup on macOS and Windows eleven with WSL2 — with one surprising Windows switch.

### 2 · The map
Here's my map. On macOS fifteen, everything lives in one home: VS Code, extensions, key, terminal. On Windows, VS Code splits in two. The local side is the Windows host — interface, themes, and my OpenRouter key in Windows Credential Manager. The remote side is WSL2: my files, workspace extensions, and the terminal. That split explains every surprise.

### 3 · Copilot Free
Copilot Free, honestly. Zero dollars, no card, just GitHub sign-in. I get two thousand inline completions a month, and two hundred AI credits for chat, edits, and agent work. Credits reset at midnight UTC on the first, with no rollover. No premium model picker on free — Auto routes through Copilot Fusion Standard, my everyday lane.

### 4 · Bring your own key + Tavily
When free runs out, I bring my own key. In the model picker: Manage Language Models, then OpenRouter. I add my key, pin my models, and use the Responses endpoint for agent work. Inline completions still spend my free allowance, whatever chat model I pick. Tavily adds silent search — a thousand free credits a month — with the built-in browser tool disabled.

### 5 · Copilot CLI
The terminal lane is the Copilot CLI. Copilot login signs me in free. My OpenRouter and Tavily keys live in the shell environment, never inside the dot-copilot JSON files. A wrapper disables built-in MCP servers and direct URL fetching; I never bake in allow-all-tools. Custom model slugs need a wire-model entry — then I verify each lane with a simple say-ok prompt.

### 6 · Install inside WSL
Windows trap number one: installing Copilot is not installing Copilot. On a WSL folder, both extensions — GitHub dot copilot and GitHub dot copilot-chat — must be installed inside the WSL remote context, or they simply don't appear. Windows-side only, they look present and do nothing. Install where the code lives.

### 7 · The harness switch
Trap number two is the surprising one. VS Code has a harness switcher: Local, Copilot, Background, and Cloud. On a WSL folder, new chats default to the Copilot harness — and it cannot see my OpenRouter key, because that key lives on the Windows host. So bring-your-own-key looks broken. The fix is one switch: set the harness to Local, then pick my OpenRouter model. On a local Windows folder, either works.

### 8 · Model rules
Model rules that save an afternoon. Never pick a colon-batch model for chat — it errors out. Agent mode needs a model with tool support, the wrench icon. And a four-hundred model-not-supported error usually means stale state: update the chat extension, start a brand-new thread, remove old model-pinning settings, sign in again, and reload the window.

### 9 · Verdict
My verdict: Copilot Free Auto for everyday work, OpenRouter DeepSeek V4 Flash as the paid fallback — seven cents in, fourteen out per million tokens on December twenty-fifth, providers vary — and Tavily when search must be predictable. On Windows, remember two traps: install inside WSL, and switch the harness to Local. Guides linked below. I'm Robert — episode four next.
