# Master Guide: GitHub Copilot & OpenRouter Setup on Windows 11 + WSL2

This guide covers everything needed to install, configure, and troubleshoot **GitHub Copilot** (including **Copilot Free** and **OpenRouter BYOK**) across **Windows 11** and **WSL2** in VS Code.

---

## 1. Architecture: How VS Code Splits Copilot Across Windows & WSL

When you connect VS Code on Windows 11 to a WSL distro (such as `Ubuntu-26.04`), VS Code splits extensions into two contexts:

* **Local (Windows 11 UI Host):** Stores your **OpenRouter API keys** (in Windows Credential Manager), color themes, and UI preferences.
* **Remote (`WSL: <Distro>`):** Runs workspace extensions, terminal execution, and Linux file operations inside `~/.vscode-server/`.

> **Key Takeaway:** Because `GitHub.copilot` and `GitHub.copilot-chat` provide workspace features, they must be installed inside your **WSL remote context** to appear when a WSL folder is open—even if you already installed them on Windows.

---

## 2. Installation & Initial Setup

### Step 1: Connect VS Code to WSL
1. Open VS Code on Windows 11.
2. Click the blue **Remote Window** button (`><`) in the bottom-left corner (or press `Ctrl+Shift+P` -> **`WSL: Connect to WSL`**).
3. Verify the bottom-left badge reads **`WSL: <Your-Distro>`** (e.g., `WSL: Ubuntu-26.04`).

### Step 2: Install Both Official Copilot Extensions in WSL
GitHub Copilot consists of two official extensions:

* **`GitHub.copilot`** — Inline ghost-text autocomplete and Next Edit Suggestions.
* **`GitHub.copilot-chat`** — Chat sidebar, inline editor chat (`Ctrl+I`), and Agent mode.

Install both directly into your WSL server from VS Code's integrated WSL terminal (`Ctrl+` `):

```bash
code --install-extension GitHub.copilot
code --install-extension GitHub.copilot-chat
```

*(Alternatively, open Extensions with `Ctrl+Shift+X`, search `GitHub Copilot`, and click **Install in WSL: <Distro>**.)*

### Step 3: Sign In & Restore Missing Copilot Icons
If the Copilot icon is hidden in your WSL window:

1. Click the **Accounts** icon (bottom-left Activity Bar) and sign in to **GitHub**.
2. Press `Ctrl+Shift+P` and run **`Developer: Reload Window`**.
3. Open Settings (`Ctrl+,`), search for **`chat.commandCenter.enabled`**, and ensure it is enabled so the Copilot icon stays pinned in the top title bar.

---

## 3. Configuring Copilot Free vs. OpenRouter (BYOK)

### Option A: Using GitHub Copilot Free
On the **Copilot Free** plan, direct selection of premium models is disabled; you must use **Copilot Fusion** (`Standard` tier).

* **Fixing `400 The requested model is not supported`:**
  1. Ensure **GitHub Copilot Chat** is updated to the latest version (`Ctrl+Shift+X`).
  2. Start a **brand-new chat thread** (`+` icon) so VS Code clears any cached failed model ID.
  3. Open User Settings JSON (`Ctrl+Shift+P` -> **`Preferences: Open User Settings (JSON)`**) and remove any stale `"github.copilot.chat..."` or `"chat..."` lines pinning a specific model or `High`/`Max` Fusion tier.
  4. Sign out and back in via the **Accounts** icon, then run **`Developer: Reload Window`**.

### Option B: Adding OpenRouter (Bring Your Own Key)
OpenRouter lets you use models like DeepSeek, Claude, or Gemini inside Copilot Chat without hitting Copilot Free credit limits.

1. Open Copilot Chat (`Ctrl+Alt+I`) and click the **Model Picker** dropdown at the bottom of the chat box.
2. Click the **`+`** icon next to **Copilot** (or click **Manage Models...** -> **OpenRouter**).
3. Paste your OpenRouter API key (`sk-or-v1-...`). This saves securely to your Windows 11 host.
4. Select the models you want to display and click **OK**.

> **Model Selection Rules for OpenRouter in VS Code:**
> * **Never pick `:batch` models** (e.g., `...:batch`). They only work on asynchronous batch endpoints and will fail with `404` / `502` errors in VS Code chat.
> * **Check for Tool Support:** If using **Agent** mode, only pick models with the **wrench/tools icon** next to their name so they can edit files and run terminal commands.

---

## 4. Agent Harnesses (`Local` vs. `Copilot` vs. `Background` vs. `Cloud`)

At the bottom-right of the Copilot Chat input bar (next to `Interactive` and `Manual permissions`), VS Code displays the **Agent Harness switcher**. Understanding these four modes prevents remote BYOK errors in WSL:

| Harness | Where It Runs | OpenRouter (BYOK) Support | Best Use Case |
| :--- | :--- | :--- | :--- |
| **`Local`** | Windows 11 VS Code UI | **Supported** (Windows & WSL) | Using OpenRouter / custom API keys on open files |
| **`Copilot`** | Active Host (WSL or Windows) | **Blocked in WSL** (Works on Local Windows folders) | Native WSL execution using GitHub Copilot models |
| **`Background`** | Local async process | GitHub Copilot models only | Handing off tasks to run in parallel while you code |
| **`Cloud`** | GitHub Cloud (Actions) | GitHub Copilot models only | Autonomous PR creation from GitHub issues while offline |

### How to Use OpenRouter on a WSL Folder Without Errors
When you open a WSL folder, new chats default to the **`Copilot`** harness, which runs remotely in Linux and cannot access your Windows-stored OpenRouter key (*"Your bring your own key (BYOK) models aren't available in this remote Copilot session"*).

**To use OpenRouter in WSL:**

1. Click **`+` (New Chat)** at the top of the Copilot Chat panel.
2. Click the **`Copilot`** harness button at the bottom-right of the chat box (to the left of `Interactive`).
3. Switch it to **`Local`**.
4. Select your OpenRouter model and send your prompt.

*(Note: When you open a **local Windows folder**, both `Copilot` and `Local` harnesses run on Windows, so OpenRouter works in either mode without needing to switch.)*

---

## 5. Essential Workspace & Navigation Shortcuts

### Switching Between WSL and Local Windows Folders
* **Open a Local Windows Folder in a Separate Window:** Press **`Ctrl+Shift+N`** (File -> New Window) -> **`Ctrl+K Ctrl+O`** (Open Folder). Your WSL window stays open untouched.
* **Switch Current WSL Window Back to Local:** Click the **`WSL: <Distro>`** badge in the bottom-left corner (or press `Ctrl+Shift+P`) -> select **`Remote: Close Remote Connection`**. *(Do not right-click in the Remote Explorer sidebar, as that only shows `Delete Distro`.)*

### Docking the Terminal on the Right Side
* **For Existing Workspaces:** Press `Ctrl+Shift+P` -> run **`View: Move Panel Right`** (or right-click the terminal tab bar -> **Panel Position -> Right**). VS Code remembers this layout per workspace.
* **For Brand-New Workspaces:** Add `"workbench.panel.defaultLocation": "right"` to your `settings.json`.

### WSL DNS Fix (If Model Lists Fail to Load in WSL)
If VS Code inside WSL cannot reach GitHub or OpenRouter endpoints, run this in your WSL terminal, then run `wsl --shutdown` in Windows PowerShell:

```bash
sudo tee /etc/wsl.conf << 'EOF'
[network]
generateResolvConf = false
EOF
sudo rm -f /etc/resolv.conf
sudo tee /etc/resolv.conf << 'EOF'
nameserver 8.8.8.8
nameserver 1.1.1.1
EOF
```

---

## 6. Bonus: Native WSL Agent Alternative (Claude Code + OpenRouter)

Because Copilot's `Local` harness executes from the Windows UI side, heavy Linux shell workflows in WSL sometimes run smoother with an agent installed natively inside WSL:

* **Claude Code (`anthropic.claude-code`):** Install inside WSL (`code --install-extension anthropic.claude-code`) and configure `~/.claude/settings.json` in WSL to point `ANTHROPIC_BASE_URL` to `https://openrouter.ai`. This gives you native WSL execution using the exact same OpenRouter credits without needing to switch harnesses.
