# Grok Build CLI Guide for both free plan and Openrouter deekseek

Here is a complete master guide for running **Grok Build CLI** directly in your terminal with two fully isolated profiles using `GROK_HOME`—keeping your **xAI Free Plan** (`~/.grok`) and **OpenRouter (Free + DeepSeek)** (`~/.grok-openrouter`) completely separate so neither overwrites the other's default model or login state.

## 1. Prerequisites & Directory Setup

Make sure the Grok Build CLI is installed, then create the isolated profile directory for OpenRouter:

Bash

```shell
# Install Grok Build CLI (skip if already installed)
curl -fsSL https://grok.com/product/build/install.sh | bash

# Create the separate OpenRouter profile directory
mkdir -p ~/.grok-openrouter
```

*Verification:* Run `grok --version` and `ls -d ~/.grok ~/.grok-openrouter` to confirm the CLI is installed and both folders exist.

## 2. Profile 1: xAI Free Plan (`~/.grok/config.toml`)

Keep your primary `~/.grok/config.toml` dedicated strictly to your xAI Free Plan. Keeping the `[cli]` and `[[cli.channels.unified.sources]]` blocks ensures `grok update` continues to work.

Ini, TOML

```
[cli]
channel = "unified"
installer = "internal"

[cli.channels.unified]
binary = "agent-host"

[[cli.channels.unified.sources]]
url = "https://x.ai/cli/unified"
auth = "anonymous"

[[cli.channels.unified.sources]]
url = "https://storage.googleapis.com/grok-build-public-artifacts/cli/unified"
auth = "anonymous"

[models]
default = "grok-4.7"
```

*Note:* After saving this file, authenticate once for this profile by running `GROK_HOME="$HOME/.grok" grok login`.

## 3. Profile 2: OpenRouter + DeepSeek (`~/.grok-openrouter/config.toml`)

Save the following to `~/.grok-openrouter/config.toml`. Setting `session_summary = "openrouter-free"` prevents Grok Build from calling an xAI model just to title your chat sessions.

Ini, TOML

```
[cli]
channel = "unified"
installer = "internal"

[cli.channels.unified]
binary = "agent-host"

[[cli.channels.unified.sources]]
url = "https://x.ai/cli/unified"
auth = "anonymous"

[[cli.channels.unified.sources]]
url = "https://storage.googleapis.com/grok-build-public-artifacts/cli/unified"
auth = "anonymous"

[models]
default = "openrouter-free"
session_summary = "openrouter-free"

[model.openrouter-free]
model = "openrouter/free"
base_url = "https://openrouter.ai/api/v1"
name = "OpenRouter Free"
env_key = "OPENROUTER_API_KEY"
api_backend = "chat_completions"
context_window = 128000

[model.deepseek-v4-flash]
model = "deepseek/deepseek-v4-flash"
base_url = "https://openrouter.ai/api/v1"
name = "DeepSeek V4 Flash"
env_key = "OPENROUTER_API_KEY"
api_backend = "chat_completions"
context_window = 1048576

[model.deepseek-v4-1-flash]
model = "deepseek/deepseek-v4.1-flash-1017"
base_url = "https://openrouter.ai/api/v1"
name = "DeepSeek V4.1 Flash 1017"
env_key = "OPENROUTER_API_KEY"
api_backend = "chat_completions"
context_window = 1048576
```

*Model notes:* DeepSeek V4.1 Flash (`deepseek/deepseek-v4.1-flash-1017`) is a newer 1.05M-context coding/agent snapshot. You can also use `~deepseek/deepseek-v4-flash-latest` if you want OpenRouter to always auto-route to the newest V4 Flash release.

## 4. Shell Aliases & API Key (`~/.zshrc` or `~/.bashrc`)

Add your OpenRouter API key and profile aliases to your shell configuration file (`~/.zshrc` on modern macOS, or `~/.bashrc` on bash/Linux):

Bash

```shell
# OpenRouter API key (replace with your actual key)
export OPENROUTER_API_KEY="sk-or-v1-your-actual-key"

# Isolated profile aliases
alias grok-free='GROK_HOME="$HOME/.grok" grok'
alias grok-or='GROK_HOME="$HOME/.grok-openrouter" grok'
alias grok-ds='GROK_HOME="$HOME/.grok-openrouter" grok -m deepseek-v4-flash'
```

Reload your shell to activate the aliases:

Bash

```shell
source ~/.zshrc   # or: source ~/.bashrc
```

## 5. Daily Usage & Verification

| **Task**                             | **Command**                                              |
| ------------------------------------ | -------------------------------------------------------- |
| **Start xAI Free Plan**              | `grok-free`                                              |
| **Start OpenRouter Free (default)**  | `grok-or`                                                |
| **Start DeepSeek V4 Flash directly** | `grok-ds`                                                |
| **Run headless one-liner**           | `grok-ds -p "explain this repo"`                         |
| **List models in a profile**         | `grok-or models`                                         |
| **Switch model inside TUI**          | `/model deepseek-v4-flash` (or `/model openrouter-free`) |
| **Compact long context**             | `/compact`                                               |
| **Re-login to xAI Free Plan**        | `grok-free login`                                        |

*Verification:* Run `grok-free inspect` and `grok-or inspect`. Confirm that `grok-free` points to `~/.grok/config.toml` and `grok-or` points to `~/.grok-openrouter/config.toml`.

## 6. Quick Troubleshooting

- **401 Unauthorized / missing API key:** Verify your key is exported in the active terminal with `echo "${OPENROUTER_API_KEY:0:10}"` (it should print `sk-or-v1-...`).

- **Model not found / 404:** Test your slug directly with OpenRouter using `curl`:

  Bash

  ```shell
  curl https://openrouter.ai/api/v1/chat/completions \
    -H "Authorization: Bearer $OPENROUTER_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"model":"deepseek/deepseek-v4-flash","messages":[{"role":"user","content":"ping"}]}'
  ```

- **Context hitting limit (`128k` on OpenRouter Free):** Run `/compact` inside the TUI, or switch to `deepseek-v4-flash` (`1048576` token context window).

- **Config changes not taking effect:** Check that you are launching with the alias (`grok-or` / `grok-ds`) rather than bare `grok`, which always falls back to `~/.grok/config.toml`.