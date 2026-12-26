# Episode 1 — Claude Code: Desktop, TUI and VS Code on macOS + Windows 11/WSL2

I'm Robert. This is my Claude Code setup on both of my platforms, running on a
paid OpenRouter model: DeepSeek V4 Flash.

## Narration (first person, 10 segments)

### 1 · Hook
I'm Robert. Claude Code is the agent I reach for when a repo needs real edits,
not just answers. In this episode I set it up three ways — desktop, terminal,
and VS Code — on macOS and on Windows 11 with WSL2, all running on one paid
OpenRouter model: DeepSeek V4 Flash.

### 2 · The matrix
Here's my map: three surfaces, two platforms, one shared settings file. The
desktop app for a visual start, the terminal TUI for speed and every slash
command, and the VS Code plugin for diffs beside my code. Configure
dot-claude settings once, and the other surfaces pick it up.

### 3 · Desktop on macOS
Desktop first, on my Mac. I install Claude Desktop, enable Developer Mode
under Help, Troubleshooting, then open Configure Third-Party Inference. I set
the provider to gateway, the base URL to openrouter dot ai slash api, and paste
my OpenRouter key. Apply, save, restart — the Code tab now runs on DeepSeek.

### 4 · Desktop on Windows 11
On Windows 11 the desktop path is the same: install Claude Desktop, enable
Developer Mode, configure the same gateway, restart. My WSL2 projects I drive
from the terminal and VS Code inside WSL, where the Linux toolchain lives.
Desktop for the window, WSL for the work.

### 5 · TUI on macOS
The terminal on macOS: one curl line installs Claude Code. My key stays in my
shell profile, and a small apiKeyHelper script hands it to Claude Code — so the
key never sits in settings dot json. I pin DeepSeek for every model alias, then
check slash status and slash model before I trust it.

### 6 · TUI in WSL2
Inside WSL2, same installer, different auth. I keep the key in a locked-down
file, export it as ANTHROPIC_AUTH_TOKEN, blank ANTHROPIC_API_KEY, and point
the base URL at openrouter dot ai slash api — never slash api slash v1, that
double v1 is a 404. Projects live in my Linux home, not under mnt c.

### 7 · VS Code plugin
VS Code: I install Anthropic's Claude Code plugin — on the Mac directly, and
on Windows inside the WSL remote window, so the extension and its settings
live where the project lives. It reads the same settings file, shows proposed
diffs before anything lands, and I keep or reject hunk by hunk.

### 8 · The paid model
The model story is simple and paid: DeepSeek V4 Flash through OpenRouter, one
million tokens of context, tools and parallel tool calls. Headline price on
December twenty-fifth, twenty twenty-six: seven cents in, fourteen cents out,
per million tokens. Providers vary — I check the model page and my activity
log, and I set a per-key credit limit.

### 9 · Tavily search
For web search I use Tavily, and I turn the built-in search tools off in
permissions. In the terminal and VS Code that's the Tavily plugin and the
tvly command. In Desktop chat, I don't modify the built-in Web search
entry — that's the wrong direction. I create a new blank Managed MCP server
named tavily: Streamable HTTP, Bearer header, OAuth none, default on — and
allow mcp dot tavily dot com on the Egress tab. Same key, two doors.

### 10 · Hands-on and verdict
First task, every surface: open a real repo, check slash status, then ask —
explain this codebase, make one small change, show me the diff. I review every
edit before I keep it. My verdict: desktop to start, VS Code to review,
terminal for serious work — one paid model underneath. Commands and my full
guides are linked below. I'm Robert, see you in episode two.
