# Google Antigravity (`agy`) Master Intro Guide for Free Accounts

A practical, hands-on introduction to **Google Antigravity** across all three core developer surfaces—**Antigravity App**, **Antigravity IDE** (plus IDE extensions), and **Antigravity CLI (`agy`)**—focused on what you get and how to work effectively on a **Free personal Google account**.

---

## Table of Contents

1. [What Is Google Antigravity?](#1-what-is-google-antigravity)
2. [What You Get on a Free Account](#2-what-you-get-on-a-free-account)
3. [How Free LLM Quota Works](#3-how-free-llm-quota-works)
4. [Comparing the Three Surfaces: App vs. IDE vs. CLI](#4-comparing-the-three-surfaces-app-vs-ide-vs-cli)
5. [Surface 1: Antigravity App (Desktop)](#5-surface-1-antigravity-app-desktop)
6. [Surface 2: Antigravity IDE & Extensions](#6-surface-2-antigravity-ide--extensions)
7. [Surface 3: Antigravity CLI (`agy`)](#7-surface-3-antigravity-cli-agy)
8. [Skills, Custom Agents, Rules & Plugins (Shared Everywhere)](#8-skills-custom-agents-rules--plugins-shared-everywhere)
9. [BYOK: Using Your Own Gemini API Key](#9-byok-using-your-own-gemini-api-key)
10. [Tips to Stretch Your Free Weekly Quota](#10-tips-to-stretch-your-free-weekly-quota)
11. [Official Links & References](#11-official-links--references)

---

## 1. What Is Google Antigravity?

**Google Antigravity** is Google's AI-first agentic development platform. Instead of a single chatbot sidebar, it gives you an agentic engine that can read and edit files, run terminal commands, browse live web pages, spawn parallel subagents, and integrate external tools via MCP (Model Context Protocol)—accessible from whichever surface fits your workflow:

- **Antigravity App:** Standalone desktop application (Antigravity 2.0+) designed as an agent command center for running and monitoring parallel agents, scheduled tasks, and multi-project workflows.
- **Antigravity IDE:** Standalone AI-first code editor (built on VS Code) with inline Tab autocomplete, inline edits, diffs, and a sidebar agent—plus official **IDE extensions** for VS Code, JetBrains, Android Studio, Visual Studio, Zed, Xcode, and Eclipse.
- **Antigravity CLI (`agy`):** Lightweight terminal TUI and command-line runner for fast interactive sessions, scripting, and headless one-shot prompts.

*(There is also a [Python SDK](https://github.com/google-antigravity/antigravity-sdk-python) for programmatic agent orchestration.)*

---

## 2. What You Get on a Free Account

On a **personal Google account** (`@gmail.com` or unmanaged Google Account), the **Free tier (\$0/month)** includes:

| Capability | Free Tier (`Antigravity Starter Quota`) |
| :--- | :--- |
| **Included LLM** | **Gemini 4 Hydrogen** (supports `Low`, `Medium`, `High`, and `Extra` / `xhigh` thinking levels) |
| **Quota Refresh Cycle** | **Weekly** refresh (no 5-hour rolling top-ups) |
| **Tab Autocomplete (IDE)** | **Unlimited** baseline Tab completions / Supercomplete in the editor |
| **Surfaces Included** | Antigravity App, Antigravity IDE, IDE extensions, Antigravity CLI (`agy`), and SDK |
| **Customizations** | Full support for **Skills**, **Rules**, **Subagents / Custom Agents**, **Plugins**, **Hooks**, and **MCP servers** |
| **Bring Your Own Key (BYOK)** | Supported via a personal Gemini API key from Google AI Studio |
| **Frontier Gemini Models (`Neon`, `Carbon`, `Orchestrator`)** | Not included *(requires paid Google AI Pro, Ultra, or eligible device/Team/Enterprise plan)* |
| **Third-Party Models (e.g., Claude)** | Not included *(requires paid Google AI Pro or Ultra)* |
| **AI Credit Overages** | Not included *(requires paid Google AI Pro or Ultra)* |

### Notes on Trials & Work Accounts
- **Pro Trials / Promos:** Standard free or promotional Google AI Pro trials receive lower limits and fewer models than a paid Pro subscription (defaulting primarily to **Gemini 4 Hydrogen** without third-party models like Claude), though certain eligible device promotions may unlock **Gemini 4 Neon** and **Carbon**. Paid student-discounted Google AI Pro plans receive full paid Pro benefits once active.
- **Google Workspace Accounts:** Unlicensed work/school accounts (`@company.com`) receive a limited **Antigravity Starter Quota** by default (if enabled by the domain admin), do **not** support the standalone Antigravity IDE (use App, CLI, or IDE extensions instead), and do **not** support personal BYOK keys or Google One AI credits.

---

## 3. How Free LLM Quota Works

Google does not publish a fixed prompt or token cap for the Free tier. Instead:

1. **Metered by Work Done, Not Message Count:**
   - Quota tracks actual compute/token consumption per turn, not a flat number of messages.
   - Quick Q&A or small single-file edits consume very little quota.
   - Long multi-file refactors, repeated terminal/test loops, large conversation histories, and higher thinking settings (`High` or `Extra`) consume quota much faster.
2. **Weekly Reset Only:**
   - Paid **Google AI Pro** and **Ultra** plans get rolling **5-hour** refreshes under a weekly cap.
   - The **Free** plan has **only a weekly reset**. Once you exhaust your weekly quota, agent/chat requests pause until the weekly timer resets (unless you switch to a BYOK Gemini API key or upgrade).
3. **How to Check Remaining Quota:**
   - **Antigravity App / IDE:** Open **Settings > Models & Usage** or click **View Usage** in the model selector.
   - **Antigravity CLI (`agy`):** Run `/usage` (or `/quota`) inside the TUI, or run `agy usage` in your terminal.

---

## 4. Comparing the Three Surfaces: App vs. IDE vs. CLI

| Feature | Antigravity App | Antigravity IDE | Antigravity CLI (`agy`) |
| :--- | :--- | :--- | :--- |
| **Primary Role** | Command center for parallel autonomous agents | AI-first code editor for hands-on coding | Fast terminal agent & scriptable CLI |
| **Best For** | Delegating tasks across repos, background/scheduled tasks, reviewing artifacts | Line-by-line coding, Tab completions, inline diffs, debugging | Terminal-first workflows, quick one-liners (`agy -p`), SSH/remote shells |
| **UI Layout** | Left sidebar (Projects, Tasks, Plugins) + Chat Canvas + Auxiliary Pane | Classic VS Code editor layout + Agent side panel (`Cmd+L` / `Ctrl+L`) | Terminal User Interface (TUI) + CLI flags |
| **Browser Automation** | Built-in native browser tabs with pause-and-resume sign-in | Routes through external Chrome via remote debugging / MCP | Headless / configured MCP / browser tooling |
| **Inline Tab & `Cmd+I`** | No (focuses on agent tasks & diffs) | Yes (Tab autocomplete/Supercomplete, `Cmd+I` inline edit, code lenses) | No |
| **Account Support** | Personal + Workspace / Team / Enterprise / PAYG | Personal Google accounts only *(use IDE extensions for Workspace)* | Personal + Workspace / Team / Enterprise / PAYG |

> **Tip:** Many developers pair them—for example, using **Antigravity App** (or `agy`) for larger multi-file tasks and scheduled checks, while coding hands-on in **Antigravity IDE** (or VS Code/JetBrains with the official extension).

---

## 5. Surface 1: Antigravity App (Desktop)

### Download & Setup (macOS / Windows / Linux)
1. Download the **Antigravity App** installer from **[antigravity.google](https://antigravity.google)** (supports both Apple Silicon and Intel Macs).
2. Install into Applications, launch it, and choose **Continue with Google** to sign in with your free Google account.
3. Set your initial approval/sandbox preferences (for beginners, a review-driven tool policy is safest so commands and edits outside your workspace require approval).

### Key Interface Elements
- **Left-hand Sidebar:**
  - **New Conversation:** Start a fresh agent thread.
  - **Projects:** Manage and switch between local workspaces/repositories.
  - **Scheduled Tasks:** Create recurring cron automations or one-time delayed timers.
  - **Plugins** *(formerly Customizations)*: Browse the **Marketplace** and manage **Installed** Plugins, Skills & Rules, Custom Agents, and MCP Servers.
  - **Settings:** Configure model selection, thinking level, tool execution policies (`always-proceed`, `request-review`, `strict`, `proceed-in-sandbox`), terminal sandbox, file/internet policies, and **Models & Usage**.
- **Chat Canvas:**
  - Type `/` for **Slash Commands** (built-in workflows and custom skills).
  - Type `@` for **Mentions** to attach files, folders, past conversations, terminal sessions, rules, or MCP tools.
  - Drag-and-drop or paste images/files directly into prompts.
- **Auxiliary Pane:** Inspect live **Subagents**, **Background Tasks**, **Artifacts**, **Files Changed**, and **Terminals** without cluttering the chat stream.
- **Project-Level Overrides:** Each project can override global sandbox, file access, internet access, and permission grant settings.

---

## 6. Surface 2: Antigravity IDE & Extensions

### Download & Setup
- Download the standalone **Antigravity IDE** from **[antigravity.google](https://antigravity.google)** (or trigger its installation from inside the Antigravity App).
- Prefer your existing editor? Install the official **Antigravity extension** for **VS Code**, **JetBrains IDEs**, **Android Studio**, **Visual Studio**, **Zed**, **Xcode**, or **Eclipse**.

### Three Core AI Modalities
1. **Passive — Antigravity Tab (Unlimited baseline on Free):**
   - **Autocomplete & Supercomplete:** Suggests inline completions and multi-line diffs (including deletions).
   - **Tab to Jump:** Predicts your next cursor destination; press `Tab` to jump there.
   - **Tab to Import:** Automatically inserts missing imports at the top of the file.
   - **Shortcuts:** `Tab` (accept), `Esc` (dismiss), `Cmd+→` / `Ctrl+→` (accept word-by-word).
2. **Instructive — Inline Command (`Cmd+I` on macOS / `Ctrl+I` on Windows/Linux):**
   - Highlight code and press `Cmd+I` to refactor, explain, or add docstrings in place; invoke with no selection to generate new code at the cursor.
3. **Collaborative — Sidebar Chat & Agent (`Cmd+L` / `Ctrl+L`):**
   - **Agent Mode:** Multi-step pair programmer that edits files, runs build/test commands, searches the web, and calls MCP tools.
   - **Planning Mode:** Generates a reviewable step-by-step plan before modifying code.

### Editor Integrations
- **Inline Code Lenses:** One-click actions above functions/classes (*Refactor*, *Write Tests*, *Explain*).
- **Visual Diff Overlays:** Inline red/green diffs to accept or reject proposed edits per hunk.
- **Diagnostic Auto-Fix:** Trigger the agent directly from compiler errors, lint warnings, or the Problems pane.

---

## 7. Surface 3: Antigravity CLI (`agy`)

### Installation

**macOS / Linux:**
```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

**Windows (PowerShell):**
```powershell
irm https://antigravity.google/cli/install.ps1 | iex
```

**Windows (CMD):**
```cmd
curl -fsSL https://antigravity.google/cli/install.cmd -o install.cmd && install.cmd && del install.cmd
```

### Launching & Everyday Commands
Navigate to any project directory and start the interactive TUI:
```bash
cd /path/to/your/project
agy
```

On first launch, follow the prompt to sign in with **Continue with Google** (browser OAuth).

Useful CLI commands and flags:
```bash
agy --help                              # List all CLI flags and subcommands
agy -p "Explain the auth flow here"     # Run a one-shot prompt without staying in the TUI
agy usage                               # Check remaining quota from the shell
agy usage --json                        # Machine-readable quota output
```

### Essential TUI Slash Commands
Inside `agy`:
- `/help` — Show all available slash commands
- `/usage` or `/quota` — View your remaining weekly quota and reset timer
- `/plan` — Enter planning mode
- `/config` — Adjust CLI settings (including status-line quota/reset indicators)
- `/agents` — Inspect/manage agents
- `/exit` or `/quit` (or press `Ctrl+D` twice) — Exit the CLI

### CLI Config File
Settings are stored at:
```text
~/.gemini/antigravity-cli/settings.json
```

---

## 8. Skills, Custom Agents, Rules & Plugins (Shared Everywhere)

All three surfaces (**App**, **IDE**, and **`agy` CLI**) share the same modular file-based customization system. Configurations you commit to `.agents/` in a repository automatically work for anyone opening that repo in any surface.

### Discovery Locations
- **Workspace / Project Scope (team-shared):** `.agents/` at the root of your repo (plus `GEMINI.md` / `AGENTS.md`).
- **Global / Personal Scope (machine-wide):** `~/.gemini/config/` (and `~/.gemini/GEMINI.md` or `~/.gemini/AGENTS.md`).

### Customization Types
1. **Rules (`GEMINI.md`, `AGENTS.md`, `.agents/rules/*.md`)**
   - Persistent standards and constraints (e.g., coding conventions, forbidden patterns, test commands).
   - Rule files under `.agents/rules/` support activation triggers such as `always_on`, `model_decision`, `glob`, or `manual`.
2. **Skills (`.agents/skills/<name>/SKILL.md`)**
   - Reusable step-by-step runbooks and workflows.
   - Uses **progressive disclosure**: only the skill's name and description are kept in context until the agent (or user via `/<skill-name>`) activates it.
3. **Subagents & Custom Agents (`.agents/agents/<name>.md`)**
   - Specialized assistant roles with dedicated system prompts, restricted toolsets, and attached skills—keeping the main conversation context clean.
   - Main agents can also dynamically define and launch parallel subagents in the background.
4. **Plugins & MCP Servers (`plugins/<name>/plugin.json`, `mcp_config.json`)**
   - Bundle related skills, rules, custom agents, hooks, and MCP servers into one installable package (manageable in the App's **Plugins > Marketplace** tab).

---

## 9. BYOK: Using Your Own Gemini API Key

If you run out of your Free weekly starter quota—or want pay-as-you-go / Google AI Studio free-tier API routing for local conversations—personal Google accounts support **Bring Your Own Key (BYOK)**:

- **In the Antigravity App / IDE:**
  1. Generate a Gemini API key in **Google AI Studio**.
  2. Go to **Settings > Models > API Keys** and add your key.
- **In the Antigravity CLI (`agy`):**
  - Configure `modelProvider: "gemini"` in `~/.gemini/antigravity-cli/settings.json` and export `GEMINI_API_KEY`:
    ```bash
    export GEMINI_API_KEY="your-ai-studio-key"
    agy
    ```

> Note: When BYOK is active, requests bill against your own Gemini API key limits/billing rather than your Antigravity Starter Quota.

---

## 10. Tips to Stretch Your Free Weekly Quota

Because the Free plan resets **weekly** and meters **compute/tokens per task**:

1. **Use the right tool for small edits:** Rely on **Tab autocomplete** (unlimited baseline in IDE) and **`Cmd+I` Inline Command** for localized edits instead of running full multi-turn agent loops.
2. **Keep conversations focused:** Start a **New Conversation** when switching tasks—carrying a huge chat history multiplies token consumption on every turn.
3. **Tune the thinking level:** Use **Low** or **Medium** thinking for straightforward questions and routine edits; save **High** / **Extra** for tricky debugging or architecture work.
4. **Be specific in prompts:** Point directly to the target files (`@file.ts`) instead of asking the agent to scan an entire repo blindly.
5. **Use Rules & Skills cleanly:** Put project conventions in concise `AGENTS.md` / `GEMINI.md` rules and multi-step guides in `SKILL.md` files (which load on demand) so you don't repeat long instructions every prompt.
6. **Keep a fallback ready:** Add a Google AI Studio key under **Settings > Models > API Keys** (BYOK) so a weekly quota lockout never stops you mid-task.

---

## 11. Official Links & References

- **Antigravity Home & Downloads:** https://antigravity.google
- **Getting Started:** https://antigravity.google/docs/getting-started
- **Plans, Quotas & Billing:** https://antigravity.google/docs/plans
- **Models & Thinking Levels:** https://antigravity.google/docs/models
- **CLI Reference (`agy`):** https://antigravity.google/docs/cli/reference
- **CLI Best Practices:** https://antigravity.google/docs/cli/best-practices
- **IDE Extensions:** https://antigravity.google/docs/ide/extensions
- **Skills Documentation:** https://antigravity.google/docs/skills
- **Rules Documentation:** https://antigravity.google/docs/rules
- **Plugins Documentation:** https://antigravity.google/docs/plugins
- **Antigravity Python SDK:** https://github.com/google-antigravity/antigravity-sdk-python
