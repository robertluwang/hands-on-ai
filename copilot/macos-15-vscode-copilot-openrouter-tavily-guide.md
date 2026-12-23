# Master Guide: GitHub Copilot Free + OpenRouter BYOK + Tavily MCP in VS Code (macOS 15)

A complete reference for using GitHub Copilot Free, OpenRouter BYOK models, and Tavily MCP together on macOS 15.8.5 with VS Code 1.151.1+ and the GitHub Copilot CLI.

This guide covers installation, authentication, VS Code BYOK configuration, CLI configuration, model selection, web-search isolation, verification, troubleshooting, and daily usage.

---

## 1. System and Software Overview

### Recommended Setup

* **Operating system:** macOS 15.8.5 or later
* **Editor:** VS Code 1.151.1 or later
* **Shell:** bash
* **GitHub Copilot plan:** Copilot Free
* **BYOK provider:** OpenRouter
* **Web search provider:** Tavily MCP
* **CLI:** GitHub Copilot CLI

This setup separates responsibilities into four lanes:

| Lane | Purpose | Authentication | Typical Use |
| --- | --- | --- | --- |
| GitHub Copilot Free | VS Code chat and inline completions | GitHub OAuth | Normal editing and chat |
| OpenRouter BYOK | Additional models with direct billing | OpenRouter API key | Reasoning-heavy or quota-free tasks |
| Tavily MCP | Silent web search and extraction | Tavily API key | Live research in Agent mode |
| GitHub Copilot CLI | Terminal-based agent workflows | GitHub OAuth and optional BYOK | Prompts, scripts, and repository tasks |

The result is one VS Code and terminal workflow that keeps GitHub Free available while allowing OpenRouter models and Tavily MCP to be used independently.

---

## 2. Installing and Updating VS Code

### macOS 15 Compatibility

VS Code 1.151.1+ is fully compatible with macOS 15.8.5. There is no need to lock VS Code to an older macOS 13-compatible build unless you deliberately need to match a legacy setup.

### Recommended Installation

1. Download the macOS `.zip` or `.dmg` for VS Code.
2. Drag `Visual Studio Code.app` into `/Applications`.
3. Launch VS Code from `/Applications`.
4. Open **Extensions** and install **GitHub Copilot**.

### Automatic Updates

Automatic updates can remain enabled on macOS 15. Open **User Settings (JSON)** with `Cmd + Shift + P`, then choose **Preferences: Open User Settings (JSON)**.

If a legacy setting is still present, remove it or set it as follows:

```json
{
  "update.mode": "default",
  "extensions.autoUpdate": true
}
```

Restart VS Code after upgrading if Agent mode or model providers do not refresh immediately.

### First-Launch Gatekeeper Warning

If macOS reports that VS Code is from an unidentified developer:

1. Open **System Settings** > **Privacy & Security**.
2. Scroll to the Security section.
3. Click **Open Anyway** beside the VS Code warning.
4. Confirm the prompt.

As an alternative, right-click `Visual Studio Code.app` in `/Applications`, choose **Open**, and confirm **Open**.

To remove the quarantine attribute from a previously downloaded app:

```bash
xattr -dr com.apple.quarantine "/Applications/Visual Studio Code.app"
```

---

## 3. GitHub Copilot Free Plan and Quotas

### Plan Overview

GitHub Copilot Free is a permanent $0 plan and does not require a credit card.

* **Inline code completions:** 2,000 per month
* **Chat, Edit, and Agent requests:** 200 AI credits per month
* **Reset:** 00:00 UTC on the first day of each calendar month
* **Unused quota:** Does not roll over

### Default Model Routing

Leaving the chat model selector on **Auto** uses Copilot Fusion Standard routing. GitHub may route requests to models such as Claude Haiku, GPT-5 mini, Gemini, or another cost-optimized model.

Auto mode is ideal for everyday questions and quick coding tasks. Heavy reasoning models can consume more than one AI credit per request, so monitor usage when running large Agent workflows.

### Monitoring Usage

* Hover over the **Copilot** status-bar icon in VS Code.
* Review usage in the GitHub billing and Copilot settings page at `https://github.com/settings/copilot`.

---

## 4. GitHub Authentication in VS Code and the CLI

### VS Code Authentication

1. Sign in to VS Code with GitHub when prompted.
2. Open Copilot Chat with `Ctrl + Cmd + I`.
3. Confirm that Copilot Free or **Auto** appears in the model picker.

If browser authorization becomes stuck:

* Use Chrome or Firefox instead of Safari.
* Configure TOTP authentication at `https://github.com/settings/security`.
* Wait briefly for the GitHub authorize button's anti-clickjacking timer.
* Re-run `Developer: Reload Window` if VS Code remains stuck after browser success.

If stale VS Code GitHub tokens remain in macOS Keychain, open **Keychain Access**, search for `vscodevscode.github-authentication`, remove stale matching entries, reload VS Code, and sign in again.

### Copilot CLI Authentication

Install the CLI and sign in:

```bash
copilot login
```

The CLI stores OAuth metadata in `~/.copilot/config.json` and uses macOS Keychain for authentication. Do not edit the login fields manually.

Verify GitHub authentication:

```bash
copilot -p "say ok"
```

This command should use the native GitHub lane unless `--model` is supplied.

---

## 5. VS Code Copilot Interfaces

| Interface | Best For | Inline Completion | OpenRouter BYOK |
| --- | --- | --- | --- |
| VS Code Chat | In-editor coding and file context | Yes | Yes |
| Copilot Desktop | Multi-repository inboxes and parallel sessions | No | Yes |
| Copilot CLI | Terminal automation and repository workflows | No | Yes |

### Choosing a Chat Mode

* **Ask:** Questions, explanations, and focused recommendations
* **Edit:** Direct code changes with a clear scope
* **Agent:** Multi-file edits, terminal work, MCP tools, and automated verification

Start new chat threads for unrelated tasks. Long threads resend accumulated context and consume more quota.

---

## 6. Adding OpenRouter Models to VS Code

OpenRouter BYOK lets VS Code use OpenRouter-hosted models without spending GitHub Copilot credits.

### 1. Create an OpenRouter API Key

Create or copy an API key from `https://openrouter.ai/settings/keys`.

### 2. Configure the Provider

1. Open Copilot Chat.
2. Open the model picker.
3. Choose **Manage Language Models**.
4. Select **OpenRouter**.
5. Enter the API key.
6. Enable the models you intend to use.
7. Pin frequently used models to the top of the picker.

### 3. Choose the Endpoint Type

If prompted, set the endpoint type to **Responses** (`POST /api/v1/responses`) for Agent workflows. The Responses endpoint is better suited to multi-step tool calls.

### 4. Recommended Daily Routing

* **Everyday coding:** Leave Copilot Chat on **Auto**.
* **Deep refactoring:** Use a pinned OpenRouter reasoning model.
* **Quota exhausted:** Switch to a BYOK `:free` model or paid OpenRouter model.
* **Inline autocomplete:** Continues to use the Copilot Free completion allowance regardless of chat model selection.

Set an OpenRouter budget at `https://openrouter.ai/settings/limits` if paid models are enabled.

---

## 7. Tavily Web Search in VS Code

VS Code has several built-in ways to fetch web content. Tavily MCP provides a dedicated, silent search tool that does not open browser tabs.

### 1. Create a Tavily API Key

Create an account at `https://app.tavily.com/home` and copy the `tvly-...` API key.

The free plan includes 1,000 API credits per month.

### 2. Configure the Hosted MCP Server

1. Run **MCP: Add Server...** from the Command Palette.
2. Choose **HTTP (HTTP or Server-Sent Events)**.
3. Enter:

   ```text
   https://mcp.tavily.com/mcp/?tavilyApiKey=YOUR_TAVILY_API_KEY
   ```

4. Name the server `tavily-mcp`.
5. Save it to the user configuration.

### 3. Configure a Local MCP Server

For a local Node-based server, run **MCP: Open User Configuration** and add:

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "tavily-api-key",
      "description": "Tavily API key (tvly-...)",
      "password": true
    }
  ],
  "servers": {
    "tavily-mcp": {
      "command": "npx",
      "args": ["-y", "tavily-mcp@latest"],
      "env": {
        "TAVILY_API_KEY": "${input:tavily-api-key}"
      }
    }
  }
}
```

Click **Start** above the server definition and enter the Tavily key when prompted.

### 4. Disable Browser Pop-Ups

In VS Code Agent mode:

1. Open **Configure Tools**.
2. Disable the built-in `browser` tool.
3. Keep `tavily-mcp` enabled.
4. Keep `search` enabled for workspace search.
5. Keep `web` enabled only if you want a direct URL fetch tool.

This is the recommended setup for quiet background research: Tavily handles web search while workspace and file tools remain available.

---

## 8. GitHub Copilot CLI Configuration

The CLI configuration gives terminal workflows the same GitHub Free, OpenRouter BYOK, and Tavily separation.

### Shell Environment

Store secrets in `~/.bashrc` rather than in `~/.copilot/*.json`:

```bash
export OPENROUTER_API_KEY="sk-or-v1-YOUR_KEY"
export TAVILY_API_KEY="tvly-YOUR_KEY"

copilot() {
  command copilot --disable-builtin-mcps --deny-url '*' "$@"
}
```

Then reload the shell:

```bash
source ~/.bashrc
type copilot
printenv OPENROUTER_API_KEY TAVILY_API_KEY
```

The wrapper disables built-in MCP servers and direct URL fetching. Tool confirmations remain enabled because `--allow-all-tools` is not set.

For a one-off non-interactive command that intentionally needs auto-approval, pass `--allow-all-tools` directly:

```bash
copilot --allow-all-tools -p "run the verification suite"
```

Do not bake `--allow-all-tools` into the wrapper or shell profile.

### OpenRouter Providers

Create `~/.copilot/providers.json`:

```json
{
  "providers": [
    {
      "name": "openrouter",
      "type": "openai",
      "baseUrl": "https://openrouter.ai/api/v1",
      "apiKeyCommand": "printenv OPENROUTER_API_KEY"
    }
  ],
  "models": [
    {
      "id": "or-free-nemotron",
      "provider": "openrouter",
      "modelId": "nvidia/nemotron-3.5-super-vl:free",
      "wireModel": "nvidia/nemotron-3.5-super-vl:free"
    },
    {
      "id": "deepseek-v4-flash",
      "provider": "openrouter",
      "modelId": "deepseek/deepseek-v4-flash"
    }
  ]
}
```

`wireModel` is important for custom IDs and `:free` slugs. It tells the CLI which upstream model ID to send to OpenRouter.

### Tavily MCP for the CLI

Create `~/.copilot/mcp-config.json`:

```json
{
  "mcpServers": {
    "tavily": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "tavily-mcp@latest"],
      "env": {
        "TAVILY_API_KEY": "${TAVILY_API_KEY}"
      }
    }
  }
}
```

This loads Tavily as a local MCP server and keeps the key out of the configuration file.

### Auto-Managed CLI Login File

Leave `~/.copilot/config.json` alone. `copilot login` manages fields such as `loggedInUsers` and `lastLoggedInUser`. This preserves GitHub authentication alongside the OpenRouter provider entries.

---

## 9. Verification and Daily Commands

### Verify OpenRouter Free Slugs

```bash
curl -s https://openrouter.ai/api/v1/models \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  | grep -oE '"id":"[^"]*:free"' | sort -u
```

Confirm that the model ID configured in `providers.json` is still live.

### Test GitHub Copilot

```bash
copilot -p "say ok"
```

Expected result: `ok`.

### Test OpenRouter BYOK

```bash
copilot --model openrouter/or-free-nemotron -p "say ok"
copilot --model openrouter/deepseek-v4-flash -p "say ok"
```

Both lanes should return `ok` without a model-ID validation error or no-supported-model error.

### Test Tavily MCP

Start an interactive session:

```bash
copilot
```

Inside the session, run:

```text
/mcp show
```

Confirm that `tavily` is listed and that built-in MCPs are disabled. Then ask the assistant to search for a current public fact and approve the Tavily tool prompt.

---

## 10. Troubleshooting

### `400 ... is not a valid model ID`

Check the upstream and custom model IDs in `~/.copilot/providers.json`.

Add or verify `wireModel` for custom aliases and `:free` models:

```json
"wireModel": "nvidia/nemotron-3.5-super-vl:free"
```

Then refresh the model catalog and repeat the prompt.

### `Error: No supported model available`

This may mean the selected OpenRouter model is unavailable, offline, or no longer published as a free model.

1. Query the live OpenRouter model catalog.
2. Update `modelId` and `wireModel`.
3. Re-run a small `-p "say ok"` test.

### Tavily Does Not Appear

Check all of the following:

* `TAVILY_API_KEY` is exported and non-empty.
* `~/.copilot/mcp-config.json` is valid JSON.
* `npx` is installed and can run.
* The CLI wrapper did not disable the local Tavily MCP server.
* `/mcp show` is run inside an interactive session.

### VS Code Browser Tabs Open

Open **Configure Tools** in Copilot Agent mode and disable the built-in browser tool. Use Tavily for general search and the web tool only for a specific URL that needs direct reading.

### Stale GitHub Authentication

For VS Code:

1. Open Keychain Access.
2. Remove stale `vscodevscode.github-authentication` entries.
3. Run `Developer: Reload Window`.
4. Sign in again.

For the CLI:

```bash
copilot login
```

Do not replace `~/.copilot/config.json` while the CLI is running.

### Automatic Updates Break a Known Setup

If a VS Code update introduces a compatibility regression, set `update.mode` to `none` temporarily and install a known working build. Record the VS Code version and extension versions before changing the environment.

---

## 11. Quick Habits for Lower Usage

* Use **Ask** mode for non-editing questions.
* Use **Agent** only for multi-step or multi-file work.
* Start a new thread for unrelated tasks.
* Pin only the models you actually use.
* Prefer OpenRouter `:free` models for low-cost experimentation.
* Set paid OpenRouter limits before adding expensive reasoning models.
* Approve only the specific MCP tools a task requires.
* Keep secrets in the shell environment or VS Code secure prompts, never in source control.
