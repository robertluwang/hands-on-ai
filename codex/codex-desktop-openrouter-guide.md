# Codex Desktop on Windows 11: free ChatGPT login + OpenRouter models

Tested 2026-12-21 on Windows 11 with Codex Desktop `26.1215.x`, a free ChatGPT account, and OpenRouter models `deepseek/deepseek-v4-pro` and `deepseek/deepseek-v4-flash`.

Statements marked **(unverified)** come from third-party docs or my own inference and were not confirmed on this machine.

## 1. What this setup is

- **Login:** a free ChatGPT account. It keeps Desktop in its normal signed-in state.
- **Model requests:** go to OpenRouter through a custom provider in `config.toml`. The ChatGPT login is not used for them. An OpenRouter API key is.
- **Model list:** comes from a local `models.json`, because Desktop has no provider-aware model picker.

Known limits:

| Limit | Source |
|---|---|
| Desktop has no UI to set a model for a custom provider. Request closed May 10, 2026 for too few upvotes, not fixed. | [openai/codex#15364](https://github.com/openai/codex/issues/15364) |
| App-server `model/list` has no provider field. `model_catalog_json` replaces the bundled catalog and does not merge into it. | [openai/codex#29156](https://github.com/openai/codex/issues/29156) (open) |
| Windows Desktop hides chat history from other providers after you switch `model_provider`. History is not deleted. | [openai/codex#31625](https://github.com/openai/codex/issues/31625) (open) |

## 2. Prerequisites

- Codex Desktop installed and signed in with a ChatGPT account (free is enough). Keep `C:\Users\<you>\.codex\auth.json`. Do not delete it.
- An OpenRouter account with credit and an API key (`sk-or-...`).
- Windows PowerShell.

## 3. Set the OpenRouter key

```powershell
setx OPENROUTER_API_KEY "sk-or-..."
```

Open a **new** PowerShell window and check:

```powershell
$env:OPENROUTER_API_KEY.Length    # must be greater than 0
```

Test the key and model directly before touching Codex:

```powershell
$body = @{ model = "deepseek/deepseek-v4-pro"; input = "say hi" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "https://openrouter.ai/api/v1/responses" `
  -Headers @{ Authorization = "Bearer $env:OPENROUTER_API_KEY" } `
  -ContentType "application/json" -Body $body
```

`status: completed` means the key, credit and model are fine. Any problem after this is on the Codex side.

## 4. Edit `config.toml`

File: `C:\Users\<you>\.codex\config.toml`. **Close Codex fully first** (section 7). Desktop rewrites this file.

**Rule: top-level keys go above the first `[table]` header.** In TOML, a key written after `[desktop]` belongs to `desktop`, not to the top level. In this setup `model_provider`, `model` and `model_catalog_json` once ended up under `[desktop]` and were ignored.

```toml
# ---- top level: must be above every [table] ----
notify = [ ...keep your existing value... ]
model_provider = "openrouter"
model = "deepseek/deepseek-v4-pro"
model_catalog_json = 'C:\Users\<you>\.codex\models.json'
model_reasoning_effort = "low"
web_search = "disabled"          # optional, see section 9

# ---- tables: keep your existing ones ----
[desktop]
conversationDetailMode = "STEPS_COMMANDS"
ambient-suggestions-enabled = true

[model_providers.openrouter]
name = "openrouter"
base_url = "https://openrouter.ai/api/v1"
env_key = "OPENROUTER_API_KEY"
wire_api = "responses"
supports_websockets = false
```

Notes:

- `wire_api = "responses"` is the only supported value.
- `supports_websockets = false` is what OpenRouter's own guide recommends.
- `model_provider` and `model_providers` are only honored in the user-level file, not in a project `.codex\config.toml`.
- Single quotes around Windows paths avoid backslash-escape problems.
- Keep the existing `[marketplaces.*]`, `[plugins.*]`, `[mcp_servers.*]` and `[windows]` blocks as they are.

## 5. Create `models.json`

File: `C:\Users\<you>\.codex\models.json`. It must contain every model you want in the picker. Because it **replaces** the bundled catalog, the built-in GPT models disappear from the picker while this is set. To keep them, remove `model_catalog_json` and select the model with `model =` only.

Entry used here, one per model:

```json
{
  "models": [
    {
      "slug": "deepseek/deepseek-v4-flash",
      "display_name": "DeepSeek V4 Flash",
      "context_window": 1048576,
      "max_context_window": 1048576,
      "input_modalities": [
        "text"
      ],
      "shell_type": "shell_command",
      "supported_reasoning_levels": [
        {
          "effort": "low",
          "description": "Fast responses"
        },
        {
          "effort": "medium",
          "description": "Balanced"
        },
        {
          "effort": "high",
          "description": "Deeper reasoning"
        }
      ],
      "supports_reasoning_summaries": false,
      "supports_parallel_tool_calls": false,
      "support_verbosity": true,
      "supported_in_api": true,
      "default_verbosity": "low",
      "visibility": "list",
      "priority": 1000,
      "base_instructions": "You are an expert software engineer.",
      "truncation_policy": {
        "mode": "tokens",
        "limit": 10000
      },
      "experimental_supported_tools": [],
      "supported_tools": [],
      "default_reasoning_level": "medium"
    },
    {
      "slug": "deepseek/deepseek-v4-pro",
      "display_name": "DeepSeek V4 Pro",
      "context_window": 1048576,
      "max_context_window": 1048576,
      "input_modalities": [
        "text"
      ],
      "shell_type": "shell_command",
      "supported_reasoning_levels": [
        {
          "effort": "low",
          "description": "Fast responses"
        },
        {
          "effort": "medium",
          "description": "Balanced"
        },
        {
          "effort": "high",
          "description": "Deeper reasoning"
        }
      ],
      "supports_reasoning_summaries": false,
      "supports_parallel_tool_calls": false,
      "support_verbosity": true,
      "supported_in_api": true,
      "default_verbosity": "low",
      "visibility": "list",
      "priority": 950,
      "base_instructions": "You are an expert software engineer.",
      "truncation_policy": {
        "mode": "tokens",
        "limit": 10000
      },
      "experimental_supported_tools": [],
      "supported_tools": [],
      "default_reasoning_level": "medium"
    }
  ]
}
```

- `slug` must be the exact OpenRouter model ID. Check it at <https://openrouter.ai/models>.
- Save as UTF-8 **without BOM**. Windows PowerShell 5.1 `Set-Content` adds a BOM. Use `[IO.File]::WriteAllText($p, $text, (New-Object Text.UTF8Encoding $false))`.
- Reasoning levels were not required here. I tried adding `low/medium/high` plus `default_reasoning_level`, and the picker still showed "None". The model worked once the processes were restarted (section 7).
- The empty `supported_tools` arrays did not stop DeepSeek from answering. Whether tools such as shell and file edits work through this entry was not tested separately. **(unverified)**
- The field names were copied from a working file and may differ in other Codex versions.

## 6. Quick sanity checks

```powershell
Select-String $HOME\.codex\config.toml -Pattern '^(model_provider|model|model_catalog_json|web_search)'
Test-Path $HOME\.codex\auth.json                      # should be True
```

The first command should print each key at the top level. If the keys do not show up, check that they are above the first `[table]`.

Optional, if it runs on your machine: Desktop bundles its own `codex.exe` (path in `CODEX_CLI_PATH` inside `config.toml`). `codex.exe debug models` lists what Codex sees. Windows may block running it from `WindowsApps`.

## 7. Restart properly (this was the fix)

Closing the window is not enough. The ChatGPT/Codex app leaves background processes that keep the old environment and old config.

1. Quit the app.
2. Task Manager > Details: end every process with `codex` or `ChatGPT` in the name. Only end processes whose publisher is OpenAI.
3. Reopen the app and start a **new chat**. Do not reuse an old thread.
4. Pick the model and send "hi".

Do this again after every change to `setx`, `config.toml` or `models.json`. Signing out of Windows and back in also clears the processes.

## 8. Verify

- A reply arrives in the new chat.
- A request appears on <https://openrouter.ai/activity>.
- The model name on that page is the DeepSeek slug, not a GPT model.

## 9. Optional: stop built-in web search

The built-in `web_search` tool is sent through OpenRouter, which fulfills it with its own search and bills for it (one test charge was about $0.007). To remove the tool, add this at the top level of `config.toml`:

```toml
web_search = "disabled"
```

You can also check **Settings → Configuration** for a web search setting in builds that expose it, and set it to **Disabled**. The top-level config setting works when that UI option is absent.

Valid values: `disabled`, `cached`, `indexed`, `live`. Source: [Codex config reference](https://developers.openai.com/codex/config-file/config-reference).

### Add Tavily as a remote MCP server

In Codex Desktop, open **Settings → Plugins → MCPs → Add server**. Set the transport/type to **Streamable HTTP** and enter:

- **Name:** `tavily`
- **URL:** `https://mcp.tavily.com/mcp/?tavilyApiKey=<YOUR_TAVILY_API_KEY>`

Replace the placeholder with your Tavily API key, save, and restart Codex if prompted. Treat the completed URL as a secret because it contains the API key. Tavily documents this endpoint format at <https://docs.tavily.com/documentation/mcp>.

The resulting entry in `%USERPROFILE%\.codex\config.toml` should look like this (with your real key in place of the placeholder):

```toml
[mcp_servers.tavily]
enabled = true
url = "https://mcp.tavily.com/mcp/?tavilyApiKey=<YOUR_TAVILY_API_KEY>"
```

To check the connection, confirm that `mcp_servers.tavily` appears in the config and that Tavily’s tools are available in a new chat. This MCP setup is separate from the optional Tavily CLI integration described at <https://docs.tavily.com/documentation/tavily-cli>.

## 10. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Picker shows only GPT models | `model_catalog_json` is missing, or sits under `[desktop]` | Put it at the top level (section 4). Make sure `models.json` is valid JSON. |
| DeepSeek model is in the picker but the chat says **"This model isn't available. Choose another model."** | Stale background processes, or an old chat bound to an earlier model | Section 7: end all `codex`/`ChatGPT` processes, reopen, use a **new chat**. This fixed it here. |
| 401 or "Missing Authentication header" | `OPENROUTER_API_KEY` not visible to the app | Re-run `setx`, then section 7. A 401 saying it is not an OpenRouter key means the app read some other provider's key. |
| `config.toml` edit reverts | Desktop rewrote the file on exit | Edit with the app fully closed. Re-check the top-level keys afterward. |
| Effort shows "None" and returns after you remove it | Desktop writes `model_reasoning_effort = "none"` itself for this model setup. Cause was not identified. | Harmless here. Pick Low/Medium in the picker if you want reasoning. Editing `models.json` did not change it. |
| Old chats vanish after changing `model_provider` | History is filtered by provider (#31625) | Not deleted. Switch the provider back to see them. |
| Empty or broken picker after editing `models.json` | Invalid JSON, BOM, or wrong field name | Restore `models.json.bak`, then redo the edit without a BOM. |
| Picker hides custom models even with a correct config | A third-party doc says Desktop gates the picker on an official login and that switching providers can delete `auth.json` **(unverified)** | Keep `auth.json`. If it is gone, sign in again with the ChatGPT account. |

## 11. Things that are still open

- Why Desktop saves `model_reasoning_effort = "none"` for these models.
- Whether the free-account login is required for the custom picker. It was present during the successful test, so it was not isolated.
- Tool use (shell commands, file edits) with DeepSeek through OpenRouter was not tested separately from plain chat.
- No supported way to show GPT models and OpenRouter models in one picker. Community proxies exist (`codex-ccswitch`, `codex-model-router`). Neither was tested.

## 12. Cheat sheet

| Item | Path or command |
|---|---|
| Codex home | `C:\Users\<you>\.codex` |
| Main config | `...\.codex\config.toml` |
| Model catalog | `...\.codex\models.json` |
| Login file | `...\.codex\auth.json` |
| Set key | `setx OPENROUTER_API_KEY "sk-or-..."` |
| Check key | `$env:OPENROUTER_API_KEY.Length` |
| Activity page | <https://openrouter.ai/activity> |
| Models page | <https://openrouter.ai/models> |
| OpenRouter's Desktop guide | <https://openrouter.ai/docs/cookbook/coding-agents/codex-desktop> |

## Appendix: change log of this setup

1. Started with `model_provider = "openrouter"` and `model = "gpt-5.6-sol"` at the top level, plus a second `model_provider`/`model`/`model_catalog_json` block that landed under `[desktop]`. The catalog was never loaded.
2. Moved those keys to the top level. DeepSeek models appeared in the picker.
3. Chat returned "This model isn't available". Checked key (valid), direct API call (worked), `auth.json` (present).
4. Ended all `ChatGPT`/`codex` processes, reopened, started a new chat. It worked.
