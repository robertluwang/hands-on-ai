# Episode 5 commands (placeholders only)

## Key first
OpenRouter dashboard → Keys → Create key: name `dsh`, credit limit $1–$2
(lifetime unless reset period set). Other tools keep their own keys.

## Windows desktop
Settings → Models: add OpenRouter, paste capped key, slug
`openrouter/free`, set default. Key stored as ref `OPENROUTER_API_KEY`.

```cmd
dsh plugin --profile desktop add dsh-web-search-plugin
```
Fully quit + restart app. Settings → Web search & fetch: provider
Tavily, Auth mode API key (explicit), own key (ref `TAVILY_API_KEY`),
depth Basic, topic General/News, fetch local, Save → Overridden badges.

Expected `profiles\desktop\cordis.patch.yml` excerpt:
```yaml
- id: dsh-web-search-plugin
  config: {provider: tavily, tavilyMode: keyed, tavilyApiKey: ""}
- id: web
  config: {fetchProvider: http, searchProvider: dsh-web-search}
```

## Windows TUI (pi-tui profile)
```cmd
dsh plugin --profile pi-tui add dsh-web-search-plugin
copy "%USERPROFILE%\.dsh\profiles\pi-tui\cordis.patch.yml" "%USERPROFILE%\.dsh\profiles\pi-tui\cordis.patch.yml.bak"
```
Edit `profiles\pi-tui\cordis.patch.yml`: `openrouter: {apiKeyEnv: OPENROUTER_API_KEY}`,
append tavily plugin entry (`provider: tavily, tavilyMode: keyed,
tavilyApiKey: "", tavilyTopic: news`) + web entry above.
```cmd
dsh-tui-restart -Start
dsh-tui
```

## macOS 15 CLI
```sh
command -v dsh; dsh --version; node --version; npm --version
# Node ^24.22.3 (24.x) or >=26.13.1; Node 25 out
npm view @deepseek-ai/dsh dist-tags
npm view @deepseek-ai/dsh@latest version engines
npm install --global @deepseek-ai/dsh@0.3.0-rc.4
dsh web   # http://127.0.0.1:3080
dsh --profile headless "run the tests"
dsh plugin --profile pi-tui -- add @xmoon76/dsh-pi-tui@0.7.0  # with DSH 0.3.0-rc.5
dsh --profile pi-tui
```
`~/.dsh/profiles/pi-tui/cordis.patch.yml` (merge, no duplicates):
```yaml
openrouter:
  apiKeyEnv: OPENROUTER_API_KEY
  api: openai-completions
  baseURL: https://openrouter.ai/api/v1
  models:
    - id: openrouter/free
    - id: deepseek/deepseek-v4-flash
```
```sh
dsh --profile pi-tui --dump-config | grep -n -C 5 -i openrouter
set -a; source ~/.config/secrets/ai.env; set +a
dsh --profile pi-tui daemon restart
dsh plugin --profile pi-tui -- add dsh-web-search-plugin@0.8.1-rc.2
dsh plugin --profile web add @liustack/modsearch@5.10.17  # optional
# keys: YOUR_OPENROUTER_API_KEY / YOUR_TAVILY_API_KEY (never in YAML/chat)
```
