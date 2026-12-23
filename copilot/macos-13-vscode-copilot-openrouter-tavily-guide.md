# Master Guide: GitHub Copilot Free + OpenRouter BYOK + Tavily MCP in VS Code (macOS 13)

A complete reference covering installation, macOS 13 compatibility, GitHub authentication workarounds, Copilot Free quotas, OpenRouter model routing, and silent web search via Tavily MCP.

---

## 1. Installing & Locking VS Code on macOS 13 (Ventura)

### Compatibility & Version Selection
* **macOS 13 (Ventura) support:** VS Code 1.151+ dropped support for macOS 13. Use **VS Code 1.150** (final officially supported Ventura build) or **VS Code 1.141** (recommended for Intel Macs if Agent mode triggers `runtime.node` `dlopen` crashes).
* **Move to Applications:** Extract the downloaded `.zip` and drag `Visual Studio Code.app` into `/Applications` before launching to avoid Gatekeeper path errors.

### Bypassing macOS "Unidentified Developer" Block
If macOS blocks VS Code on first launch, use one of these methods:
1. **System Settings (GUI):** Open **Apple Menu () > System Settings > Privacy & Security**, scroll to **Security**, and click **Open Anyway** next to the VS Code notice.
2. **Finder Context Menu:** Right-click (or `Control + Click`) `Visual Studio Code.app` in `/Applications`, choose **Open**, and confirm **Open**.
3. **Terminal Quarantine Removal:**
   ```bash
   xattr -dr com.apple.quarantine "/Applications/Visual Studio Code.app"
   ```

### Disabling Automatic Updates (Crucial for macOS 13)
Prevent VS Code or extensions from auto-updating to builds that drop macOS 13 support:
1. Open **User Settings (JSON)** via `Cmd + Shift + P` -> `Preferences: Open User Settings (JSON)`.
2. Add and save (`Cmd + S`):
   ```json
   {
     "update.mode": "none",
     "extensions.autoUpdate": false
   }
   ```

---

## 2. GitHub Copilot Free Plan & Quotas

### Plan Overview
* **Cost:** $0/month permanently (no credit card required; not a 30-day trial).
* **Monthly Reset:** Resets at **00:00 UTC on the 1st of every calendar month** (7:00 PM EST / 8:00 PM EDT on the last day of the month in Eastern Time). Unused quota does not roll over.
* **Monthly Allowances:**
  * **2,000 inline code completions** (ghost-text autocomplete).
  * **200 AI credits** for Chat, Edit, and Agent requests.

### Default Model Routing (`Auto`)
* Leaving the chat model selector on **Auto** (Copilot Fusion Standard) routes prompts to fast, low-cost models (such as Claude Haiku 4.5, GPT-5 mini, and Gemini 3.8 Flash), typically costing **1 credit per turn**.
* Heavy reasoning models in the catalog consume multiple credits per turn and drain the 200-credit pool much faster.

### Monitoring Usage
* **In VS Code:** Click or hover over the **Copilot icon** in the bottom-right **Status Bar** to view live percentage meters for both **Inline suggestions (2,000)** and **AI credits (200)**.
* **On GitHub Web:** Visit `github.com/settings/copilot` or `github.com/settings/billing`.

---

## 3. Troubleshooting GitHub Auth & Runtime Errors on macOS 13

### Fixing Stuck 2FA / Greyed-Out Buttons in Safari
Older Safari versions on macOS 13 frequently stall on GitHub's modern 2FA/Passkey JavaScript or leave the **Send SMS** / **Authorize** buttons disabled:
1. **Use Google Chrome or Firefox:** Set Chrome/Firefox as your temporary default browser (or copy the VS Code OAuth URL from Safari into Chrome) to complete login cleanly.
2. **Use a TOTP Authenticator App:** Configure an authenticator app (Apple Passwords, Google Authenticator, 1Password) in `github.com/settings/security` to bypass GitHub Mobile push loops and throttled SMS buttons.
3. **OAuth Authorize Button Delay:** On GitHub's `Authorize Visual-Studio-Code` page, wait 2–3 seconds for the anti-clickjacking timer to finish. If Safari still blocks it, run in Web Inspector Console (`Option + Cmd + C`):
   ```javascript
   document.querySelector('button[name="authorize"]').disabled = false;
   ```
4. **Clear Stale Keychain Tokens (if VS Code spins after browser success):** Open **Keychain Access**, search for `vscodevscode.github-authentication`, delete stale entries, and run `Developer: Reload Window` (`Cmd + Shift + P`).

### Fixing `copilot-runtime: failed to load runtime cdylib ... dlopen failed`
On Intel Macs running macOS 13, newer Copilot SDK builds (`1.142–1.150`) can fail to load `runtime.node` when starting **Agent** mode:
* **Quick Workaround:** Switch the Chat mode dropdown (bottom-left of chat box) from **Agent** to **Ask** or **Edit**.
* **Permanent Fix (Full Agent & MCP Support):** Downgrade VS Code to **v1.141** (keeping `update.mode` set to `"none"`). Your existing login session and extensions remain intact across downgrades.

---

## 4. Comparing Copilot Interfaces (VS Code vs. Desktop vs. CLI)

| Feature | VS Code Extension | Copilot Desktop App | Copilot CLI |
| :--- | :--- | :--- | :--- |
| **Best For** | Active coding, inline edits, file context | Multi-repo Inbox, parallel agent sessions | Fast terminal workflows, low RAM overhead |
| **Inline Autocomplete** | Yes (2,000/mo quota) | No | No |
| **Computer Use (GUI)** | No | Yes (local + cloud sandbox) | Yes (`/computer on`) |
| **OpenRouter BYOK** | GUI (`Manage Language Models`) | GUI (`Settings -> Model Providers`) | `~/.copilot/providers.json` or env vars |

---

## 5. Adding OpenRouter Models (BYOK) Alongside Copilot Free

Connecting OpenRouter lets you keep **Copilot Free (`Auto`)** as your default while switching to OpenRouter `:free` or paid models whenever you want deeper reasoning or after exhausting your 200 monthly GitHub credits.

### Setup Steps
1. Generate an API key at `openrouter.ai/settings/keys`.
2. Open Copilot Chat (`Ctrl + Cmd + I`), click the **Model Picker** dropdown (`Auto`), and select **Manage Language Models**.
3. Choose **OpenRouter**, paste your API key, and select the models you want to enable (pin your favorites so they stay at the top of the dropdown).
4. Set **Endpoint type** to **Responses** (`POST /api/v1/responses`) when prompted so multi-step Agent tool calls execute cleanly without duplication.

### Daily Model Switching Strategy
* **Everyday coding & quick questions:** Leave the dropdown on **Auto** (uses your 200 monthly GitHub Free credits; $0 OpenRouter cost).
* **Heavy refactoring / quota reached:** Switch the dropdown to a pinned OpenRouter model (e.g., `:free` models or paid models like `deepseek/deepseek-v3.2` or Claude/Qwen models). Uses **0 GitHub credits**.
* **Inline autocomplete:** Continues running automatically on your 2,000/mo Copilot Free quota regardless of which Chat model is selected.

---

## 6. Silent Background Web Search via Tavily MCP

By default, VS Code Copilot lacks a native search engine API and uses its built-in `browser` tool to pop open visible browser tabs when searching. Connecting **Tavily MCP** enables silent, background web search inside Agent mode.

### Step 1: Get a Tavily API Key
* Create a free account at `app.tavily.com/home` (**1,000 free API credits/month**, no credit card required) and copy your `tvly-...` key.

### Step 2: Configure Tavily MCP in VS Code

#### Option A: Remote Hosted MCP (No Node.js Required)
1. Press `Cmd + Shift + P` and run **`MCP: Add Server...`**.
2. Choose **HTTP (HTTP or Server-Sent Events)**.
3. Enter (replace `YOUR_TAVILY_API_KEY`):
   ```text
   https://mcp.tavily.com/mcp/?tavilyApiKey=YOUR_TAVILY_API_KEY
   ```
4. Name it `tavily-mcp` and save to **User Settings (Global)**.

#### Option B: Local `npx` MCP (Encrypted Secret Storage — Requires Node.js 20+)
1. Press `Cmd + Shift + P` and run **`MCP: Open User Configuration`** (`mcp.json`).
2. Add and save:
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
3. Click **Start** above `"tavily-mcp"` and enter your `tvly-...` key when prompted.

### Step 3: Configure Chat Tools (Stop Browser Pop-Ups)
1. Switch Copilot Chat to **Agent** mode and click the **Configure Tools** (wrench/slider) icon.
2. **Uncheck:** `Built-In > browser` (*Open and interact with integrated browser pages*).
3. **Keep checked:**
   * `tavily-mcp` (silent background web search and extraction)
   * `Built-In > web` (silent `#fetch` tool for reading specific URLs)
   * `Built-In > search` (local workspace file search)

---

## 7. Quick Habits to Maximize Free Quotas
* **Start fresh threads (`+`):** Long chat threads resend full history on every turn, increasing token/credit consumption.
* **Use `Ask` mode for Q&A:** Reserve **Agent** mode for multi-file edits and `tavily-mcp` web searches.
* **Set spending alerts:** Add a monthly budget limit on OpenRouter (`openrouter.ai/settings/limits`) if you pin paid models alongside `:free` models.
