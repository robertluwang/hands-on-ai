# Episode 4 commands — Grok Build

Placeholders only; set your own key with a per-key credit limit.

```bash
export OPENROUTER_API_KEY=YOUR_OPENROUTER_API_KEY

# Two homes
GROK_HOME="$HOME/.grok" grok login          # xAI Free, once per profile
grok-free inspect                            # verify free home
grok-or inspect                              # verify OpenRouter home

# Daily aliases
grok-free                                    # xAI Free Plan
grok-or                                      # OpenRouter free default
grok-ds                                      # DeepSeek V4 Flash
grok-ds -p "your prompt"                     # headless
grok-or models                               # list models
# In the TUI: /model to switch, /compact at the 128k free limit
```
