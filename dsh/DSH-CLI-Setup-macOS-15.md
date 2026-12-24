# DSH CLI Setup Guide for macOS 15

This guide covers the npm-installed DeepSeek Harness CLI (`dsh`) on macOS 15
(Sequoia), including the official Web UI, optional Pi TUI, OpenRouter models,
and a Tavily-backed search setup verified in testing. It is not an
installation guide for DSH NEXT or the native DSH Desktop app.

> **Developer preview:** DSH can run model-generated commands, load plugins,
> access files, and use credentials available to your account. Review the
> [official safety notice](https://github.com/deepseek-ai/deepseek-harness/blob/main/SAFETY.md),
> install only plugins you trust, keep backups, and run DSH only with access
> you are willing to grant.

## 1. Check an existing CLI before reinstalling

Upgrading macOS does not, by itself, require reinstalling a Node-based CLI.
First check which executable your shell will run, which Node version is
active, and the DSH version:

```sh
command -v dsh
dsh --version
node --version
npm --version
```

If you use `nvm`, each Node version has its own global npm packages and `dsh`
executable. After switching Node versions, run the checks again; `dsh` may
need to be installed in that active `nvm` version. Profile data is separate
from those global packages and normally lives under `~/.dsh`.

Desktop applications may bundle their own runtime or CLI. A working Desktop
app does not prove which runtime a Terminal command uses; `command -v dsh`,
`node --version`, and `dsh --version` identify the CLI environment.

## 2. Install a compatible Node.js and DSH

The DSH `0.3.0-rc.4` release declares
`^24.22.3 || >=26.13.1`. Use Node 24.22.3 or newer within 24.x, or Node
26.13.1 or newer, for that release. Node 25 is outside this range. Check the
engine requirement for the version you intend to install; it may change
between DSH releases. Pi TUI `0.7.0` was tested below with DSH
`0.3.0-rc.5`.

Install Node.js from the [official downloads](https://nodejs.org/en/download)
or a version manager. Select ARM64 for Apple silicon or x64 for Intel. With
`nvm`, for example:

```sh
nvm install 24
nvm use 24
node --version
```

An earlier CLI test used Node `v24.24.0`, DSH `0.3.0-rc.4`, and pnpm
`12.30.1`.

Before installing, inspect the package's published tags and engine:

```sh
npm view @deepseek-ai/dsh dist-tags
npm view @deepseek-ai/dsh@latest version engines
```

Install a version or tag that is available and compatible with your active
Node runtime. An explicit version tested successfully was:

```sh
npm install --global @deepseek-ai/dsh@0.3.0-rc.4
dsh --version
```

Do not assume the version in this example will remain the newest. If an
unversioned `npm install --global @deepseek-ai/dsh` returns `ETARGET`, do not
uninstall a working CLI or assume the cause. Check `npm config get registry`,
the `dist-tags` output, and the exact package version/engine with `npm view`;
then install an explicit available version if appropriate. An earlier
unversioned install returned `ETARGET`; its cause was not established.

If npm reports that package install scripts are not approved, read the
specific warning and follow that npm version's instructions. One DSH
`0.3.0-rc.4` install listed scripts for `pnpm`,
`@deepseek-ai/dsh-subprocess-local`, `koffi`, `node-pty`, and `protobufjs`;
review the current npm output and approve scripts only for packages you trust.
Do not blindly reuse that package list for a different DSH release.

If `dsh` is not found, open a new terminal and check that the active npm
global executable directory is on `PATH`:

```sh
npm prefix --global
command -v dsh
```

Avoid using `sudo npm install` to work around an `nvm` or PATH issue.

## 3. Use the official profiles

The official CLI includes `web` and `headless` profiles. The directory you
run DSH from is the default filesystem location:

```sh
cd ~/path/to/your/project
dsh web
```

The Web UI defaults to `http://127.0.0.1:3080`. To use another port, pass the
Web app's option after the profile command:

```sh
dsh web --port 13080
```

In the Web UI, select a workspace and open **Settings → Models** to configure
a provider. See the [official model-provider guide](https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/providers.md).

Other useful commands:

```sh
dsh --profile headless "run the tests"
dsh --profile web --help
dsh --help
```

Each profile has its own configuration. Setting up a model in `web` does not
automatically configure the separate `pi-tui` profile.

### Optional: add ModSearch to the Web profile

ModSearch is a community plugin, not part of the default DSH installation.
Install it into the `web` profile to use it from the browser-based Web UI:

```sh
dsh plugin --profile web add @liustack/modsearch@5.10.17
dsh --profile web --dump-config | grep -n -C 3 -i modsearch
```

The resolved config should show the Web plugin using `searchProvider: modsearch`
and a ModSearch plugin entry. ModSearch may not appear as a separate button or
tool in the UI; it provides the backend for the existing web search feature.
Then restart the Web UI with `dsh web` and test a search. Installing it in
`web` does not install it in `pi-tui` or another profile.

One installation completed and passed the lockfile supply-chain check, but
also reported peer-dependency issues for `@deepseek-ai/cordis` and `react`.
Treat installation as unverified until the Web UI starts and a search
succeeds; a config dump confirms configuration, not runtime behavior. The
package's skills were also awaiting approval. Review them and approve only
those you intend to enable; that notice is separate from provider setup.

## 4. Optionally add a community TUI

The official CLI does not include an interactive terminal UI. The macOS
combination verified in this setup is Node `v24.24.0`, DSH `0.3.0-rc.5`, and
[`@xmoon76/dsh-pi-tui@0.7.0`](https://github.com/XMoon/dsh-pi-tui), a
community-maintained TUI that supports macOS, Linux, and Windows. Its
compatibility guide recommends DSH `0.3.0-rc.5` for version `0.7.0`.

With `nvm`, activate the supported Node version before invoking DSH:

```sh
nvm use 24.24.0
node --version
dsh --version
```

Install pnpm in that same Node environment if it is not already available,
then install Pi TUI into its own `pi-tui` profile:

```sh
npm install --global pnpm
pnpm --version
dsh plugin --profile pi-tui -- add @xmoon76/dsh-pi-tui@0.7.0
```

If npm blocks DSH install scripts, review the package names and scripts in
its warning before allowing them. For the verified DSH `0.3.0-rc.5` install,
the listed scripts were for `@deepseek-ai/dsh-subprocess-local`, `koffi`,
`node-pty`, and `protobufjs`.

The profile is stored under `~/.dsh/profiles/pi-tui` by default; if
`DSH_HOME` is set, it is under `$DSH_HOME/profiles/pi-tui`. Start it from the
project directory:

```sh
cd ~/path/to/your/project
dsh --profile pi-tui
```

In Pi TUI, `/help` lists commands, `/model` lists and switches models,
`/doctor` checks its environment and catalog, `/version` prints runtime
versions, and `/exit` leaves. The profile is independent of `web`, `tui`, and
DSH NEXT profiles.

The previously tried
[`@nexlineai/dsh-tui`](https://github.com/nexlineai/dsh-tui) `0.1.2` resolved
an incompatible `dsh-code-runtime-worker-thread` version with DSH
`0.3.0-rc.4`; do not grant an exact-version exemption to force that
combination. With Pi TUI `0.7.0` and DSH `0.3.0-rc.5`, `pnpm peers check`
reported missing host peer packages, but the profile launched and the model
tests below succeeded. Do not install those internal peers manually based
only on that report.

## 5. Keep DeepSeek account access and OpenRouter separate

The recommended `pi-tui` default is the account-authenticated
`deepseek-account/deepseek-flash`, with OpenRouter as an additional provider.
Testing confirmed that this account-backed model and OpenRouter's
`openrouter/free` router both worked. The patch also registers additional
OpenRouter models; their live requests were not separately verified. The
patch below sets the account model as the default.

In that setup, a `/doctor` notice that `DEEPSEEK_API_KEY` is missing did not
mean the account-backed default model was broken. Test the live
`deepseek-account/deepseek-flash` model; do not add a dummy API key just to
silence a diagnostic. An API key is needed only for providers configured to
use one. A `MISSING_CREDENTIAL: llm-deepseek` error indicates that the
key-based DeepSeek provider was selected; use `deepseek-account` for the
signed-in account route.

An OpenRouter key alone does not register its provider or models. The
following profile patch was confirmed with
`dsh --profile pi-tui --dump-config` and live model requests. It keeps
`deepseek-account/deepseek-flash` as the default while making
`openrouter/free`, `deepseek/deepseek-v4-flash`, and
`anthropic/claude-sonnet-4` available through OpenRouter.

The default patch file is:

```text
~/.dsh/profiles/pi-tui/cordis.patch.yml
```

If `DSH_HOME` is set, use
`$DSH_HOME/profiles/pi-tui/cordis.patch.yml` instead.

If editing an existing patch, back it up and **carefully merge the entries**;
do not repeatedly append duplicate IDs or replace unrelated settings. An
earlier unindented, duplicated append caused a YAML parse failure. A complete
patch for the configuration below is:

```yaml
- id: agent-default-model
  name: "@deepseek-ai/dsh-agent-default-model"
  config:
    provider: deepseek-account
    model: deepseek-flash

- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      openrouter:
        apiKeyEnv: OPENROUTER_API_KEY
        api: openai-completions
        baseURL: https://openrouter.ai/api/v1
        models:
          - id: openrouter/free
          - id: deepseek/deepseek-v4-flash
          - id: anthropic/claude-sonnet-4
```

Profile patches are version-sensitive. This is the configuration confirmed
with Pi TUI `0.7.0` and DSH `0.3.0-rc.5`; verify it against the installed
bundle if you use a different version. After saving, resolve the patch before
starting Pi TUI:

```sh
dsh --profile pi-tui --dump-config | grep -n -C 5 -i openrouter
```

Confirm the output shows the OpenRouter provider and model IDs. If the command
prints nothing, check that you edited the active profile's patch file. If it
reports a YAML error, check indentation and remove duplicate `llm-pi-ai`
entries. Do not paste a complete config dump into a public support request.

### Supply the OpenRouter key to the Pi TUI host

Setting `OPENROUTER_API_KEY` in the shell before starting DSH made the
configured OpenRouter models work. In the default
macOS zsh, enter it at a hidden prompt when you intend to use an OpenRouter
model:

```zsh
read -s 'OPENROUTER_API_KEY?OpenRouter API key: '
printf '\n'
export OPENROUTER_API_KEY
dsh --profile pi-tui
unset OPENROUTER_API_KEY
```

Run these lines in the same terminal window. The variable is inherited by DSH
and its child processes; use it only in a trusted workspace/session. Pi TUI's
daemon host may outlive the terminal client, so unsetting the shell variable
does not remove it from an already-running host. If the host is running
without the key, restart it while the variable is set; stop it when you no
longer want it to retain the key in its process environment.

DSH's credentials file uses a structured format with `version`, `records`,
and `refs`; it is not a flat environment-variable mapping. Do not put API
keys in plain YAML values, extract a key from a credential file with `grep`,
or print the file. Prefer the hidden shell prompt or DSH's supported
credential UI. Protect any environment or credential file with restrictive
permissions and do not share its contents.

OpenRouter and DeepSeek API usage have separate authentication and billing.
Check the provider's current terms and pricing for the model you select.
Also, a free OpenRouter model does not make web search free: pin the search
provider separately and verify OpenRouter Activity for search charges.

### Route Pi TUI web search through Tavily

The built-in tool remains named `web_search`; the plugin changes its search
backend. The following keyed Tavily configuration was added to the `pi-tui`
profile, and a test search increased Tavily usage. This confirms Tavily
received the request; check OpenRouter Activity separately for any search
charge.

Install the provider plugin into this profile:

```sh
dsh plugin --profile pi-tui -- add dsh-web-search-plugin@0.8.1-rc.2
```

Merge these entries into the existing
`~/.dsh/profiles/pi-tui/cordis.patch.yml`; preserve the model entries and
avoid duplicate `web` or `dsh-web-search-plugin` IDs:

```yaml
- id: dsh-web-search-plugin
  name: dsh-web-search-plugin
  config:
    provider: tavily
    tavilyMode: keyed
    tavilyApiKey: ""
    tavilyTopic: news

- id: web
  name: "@deepseek-ai/dsh-web"
  config:
    searchProvider: dsh-web-search
    fetchProvider: http
```

The key is not stored in this YAML. This setup stores `OPENROUTER_API_KEY` and
`TAVILY_API_KEY` in `~/.config/secrets/ai.env`. To export them for the Pi TUI
host, source the shell-compatible file before starting or restarting the
daemon:

```sh
set -a
source ~/.config/secrets/ai.env
set +a
dsh --profile pi-tui daemon restart
dsh --profile pi-tui
```

If no host is running yet, omit the `daemon restart` line. The plugin selects
Tavily in keyed mode; the existing `web_fetch` tool uses direct HTTP fetch.
After a search, check Tavily usage and OpenRouter Activity independently.

## 6. Verify the setup end to end

1. Run `dsh --profile pi-tui --dump-config` and confirm the account default
   and OpenRouter provider/model IDs resolve. For Tavily, confirm
   `searchProvider: dsh-web-search` and the plugin's `provider: tavily`.
2. Launch `dsh --profile pi-tui`.
3. Run `/doctor` and `/version`. Treat a missing `DEEPSEEK_API_KEY` notice as
   separate from account authentication if `deepseek-account` chat is working.
4. Run `/model`; confirm the account-backed DeepSeek Flash and OpenRouter
   models appear.
5. Test `deepseek-account/deepseek-flash`, then test `openrouter/free` with
   `OPENROUTER_API_KEY` set.

A successful config dump proves the patch was composed, not that the provider
key or network request works. The model requests verify both routes.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| macOS was upgraded and you wonder whether to reinstall | Check `command -v dsh`, `node --version`, and `dsh --version`. Reinstall only if the runtime/version needs updating or the CLI is actually broken. |
| `ETARGET` while installing DSH | Check `npm config get registry`, `npm view @deepseek-ai/dsh dist-tags`, and the exact version/engine. An earlier unversioned install failed while an explicit version succeeded; the cause was not established. |
| `EBADENGINE` | Check the engine requirement for the selected DSH version and the active Node version. With `nvm`, switch Node, then reinstall global packages for that runtime. |
| Pi TUI 0.7 reports Node engine mismatch | Use Node `24.22.3` or newer within 24.x (the verified setup used `24.24.0`), then check `node --version`, `command -v dsh`, and `dsh --version`. |
| `dsh` or `pnpm` not found | Check `command -v dsh`, `command -v pnpm`, `npm prefix --global`, and the active `nvm` version. |
| npm warns about blocked install scripts | Review the package names and follow the current npm output's allow-list instructions; do not reuse an old allow-list without checking it. |
| `EADDRINUSE` on port 3080 | Inspect the listener with `lsof -nP -iTCP:3080 -sTCP:LISTEN`, or try `dsh web --port 13080`. |
| ModSearch is missing or search fails in the Web UI | Confirm it was installed with `--profile web`, inspect `dsh --profile web --dump-config`, restart `dsh web`, and test a search. Peer warnings mean runtime behavior still needs verification. |
| Pi TUI peer check lists missing DSH internals | With Pi TUI `0.7.0` and DSH `0.3.0-rc.5`, the checker listed missing host peers even though startup and model requests worked. Do not install internal packages individually; diagnose actual startup errors instead. |
| Tavily usage does not increase after `web_search` | Confirm the `pi-tui` config pins `searchProvider: dsh-web-search` and `provider: tavily`; export `TAVILY_API_KEY` before starting or restarting the Pi TUI host. |
| YAML parse error in `cordis.patch.yml` | Restore the backup if needed; ensure each list entry and nested key is indented correctly, and ensure there is only one `llm-pi-ai` entry. |
| `MISSING_CREDENTIAL: llm-deepseek` in Pi TUI | This is the API-key-based DeepSeek route. Set `deepseek-account` as the default for signed-in account auth, or configure a key only if you intend to use the API-key provider. |
| OpenRouter is absent from `/model` | Check the active `pi-tui` profile patch and `--dump-config`; an API key alone does not register models. |
| OpenRouter appears but reports missing credentials | Set `OPENROUTER_API_KEY` before starting or restarting the Pi TUI host. Confirm the configured key variable name is exact. |
| `/doctor` reports missing `DEEPSEEK_API_KEY` | If `deepseek-account/deepseek-flash` responds, the notice may only indicate that no API-key environment variable is set; it does not disprove account-based authentication. |

Never share API keys, complete credential files, or unredacted config dumps.

## References

- [Official DSH repository](https://github.com/deepseek-ai/deepseek-harness)
- [Official CLI documentation](https://github.com/deepseek-ai/deepseek-harness/tree/main/apps/cli)
- [Official model-provider guide](https://github.com/deepseek-ai/deepseek-harness/blob/main/docs/user/guide/providers.md)
- [Official safety notice](https://github.com/deepseek-ai/deepseek-harness/blob/main/SAFETY.md)
- [Community dsh-tui README](https://github.com/nexlineai/dsh-tui)
- [Community Pi TUI README and compatibility guide](https://github.com/XMoon/dsh-pi-tui)
- [dsh-web-search-plugin README](https://github.com/X-C1811/dsh-web-search-plugin)
- [Node.js downloads](https://nodejs.org/en/download)
