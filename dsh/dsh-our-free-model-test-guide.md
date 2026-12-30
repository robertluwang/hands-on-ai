# Master Guide — Testing `@ebony-vinyl/dsh-our-free-model` (OFM) in `dsh pi-tui`

**Test date:** 2026-12-30
**Host:** macOS 15.8.5 (x86_64 / Intel)
**Result:** Plugin installed, made to work partially, then fully uninstalled. This document records everything learned so the test can be repeated or reversed without re-discovery.

---

## 1. TL;DR

| Phase | What happened | Key takeaway |
|---|---|---|
| Install | `@ebony-vinyl/dsh-our-free-model ^3.2.9` present in `~/.dsh/profiles/pi-tui/package.json` | Plugin installs cleanly, but the **running daemon must be restarted** to load it |
| First use | `TRANSPORT: OpenCode 免费车道推理需要本…` | OpenCode free-lane inference shells out to a **local Bun binary**; none was installed |
| Fix 1 | `brew install bun` failed → `npm i -g bun` (1.5.0) worked | Homebrew tried a source build and hit the old Xcode 14.2; npm ships a prebuilt native binary |
| Second use | `RATE_LIMIT: Free usage limit reached` on most models | The 10 **OpenCode anonymous free models share one per-IP quota**; this IP was already over it |
| Working path | **Kilo free models** (`Kilo …` names, e.g. `kilo-auto/free`) returned 200 | Same provider group, separate free pool, not subject to OpenCode's IP counter |
| Uninstall | Removed package, bundle entry, data dir, reset default model, restarted daemon, removed Bun | `/model` changes persist in `cordis.patch.yml` and must be reverted manually |

---

## 2. Environment baseline

| Item | Value |
|---|---|
| DSH CLI | `dsh` 0.3.0-rc.5 at `~/.nvm/versions/node/v24.24.0/bin/dsh` |
| Node (interactive shell) | v22.22.3 |
| DSH home | `~/.dsh` |
| Profiles | `desktop`, `pi-tui`, `tui`, `web` under `~/.dsh/profiles/` |
| pi-tui bundle | `@xmoon76/dsh-pi-tui` 0.7.0 (daemon mode, local host `dist/local-host.mjs`) |
| Other pi-tui plugins | `dsh-web-search-plugin` 0.8.1-rc.2 |
| Daemon port | 3081 |
| OFM package | `@ebony-vinyl/dsh-our-free-model` ^3.2.9 (repo latest at test time: 3.2.10) |
| OFM data dir | `~/.dsh/our-free-model` (created by plugin) |
| Proxy / egress | None configured (`HTTP(S)_PROXY` unset, only `NO_PROXY=127.0.0.1,localhost,::1`); no Clash/mihomo/Verge installed |
| Egress IP seen by plugin | `<egress-ip>` (from `availability.json`; redacted) |

### Profile layout (pi-tui)

```
~/.dsh/profiles/pi-tui/
├── package.json        # dependencies + dsh.profile.bundles (load order)
├── cordis.yml          # always [] — do not edit
├── cordis.patch.yml    # user layer: per-plugin config overrides (edit this)
├── pnpm-lock.yaml
├── node_modules/
└── .plugin-manager/logs/
```

Config is composed as: each bundle in `dsh.profile.bundles` → `cordis.patch.yml` → any `--patch` overlays.
Check what the daemon will actually load with:

```sh
dsh --profile pi-tui --dump-config | grep -n -B2 -A8 our-free-model
```

---

## 3. How the plugin integrates with `dsh pi-tui`

From `node_modules/@ebony-vinyl/dsh-our-free-model/`:

- **Host half** (`index.js`, `src/…`) registers two LLM adapter routes on the DSH `llm` service:
  - `our-free-model` → display name **Our Free Model**
  - `our-free-model-region` → **Our Free Model · region-limited**
  - Registered via `ctx.llm.registerAdapter([ROUTE_MAIN, ROUTE_REGION], adapter)` in `index.js` (~line 849).
  - Also calls `ctx.llm.registerConfigurableProviders` and `ctx.llm.registerModelDiscovery`.
- **Bundle patch** (`cordis.patch.yml` in the package) inserts one row:
  ```yaml
  - id: our-free-model
    name: '@ebony-vinyl/dsh-our-free-model'
    config:
      nativeCandidate: 'auto'
  ```
- **Client half** (`client.js`) is declared as **web only** in `package.json`:
  ```json
  "dsh": { "bundle": { "patch": "./cordis.patch.yml" },
           "client": { "platform": "web", "immediately": true, "inject": [] } }
  ```
  → The rich OFM settings console (14 pages: free models, EAC, channels, tuning, usage dashboard, extensions, upgrades, feedback) **does not render in pi-tui**. pi-tui only gets the provider's models in `/model` plus any config keys DSH surfaces generically.
  → To see the OFM console, install the same package into the `web` profile (`dsh plugin --profile web add @ebony-vinyl/dsh-our-free-model`) and run `dsh web`; it shares `~/.dsh/our-free-model`.
- **Lanes** the host can serve:
  - **OpenCode anonymous free lane** — keyless, 10 models, per-egress-IP quota, inference POST requires Bun.
  - **Kilo free pool** — keyless, 14 models, endpoint `https://ai-gateway.kilo.ai/api/v1` (override `OUR_FREE_MODEL_KILO_BASE`), headers `http-referer: https://kilo.ai/`, `x-title: Our Free Model`, `user-agent: dsh-our-free-model`. No Bun requirement.
  - EAC free channel (needs GitHub auth + repo star), account channels (reuse local client logins such as Trae/ZCode/etc.), aggregate channels (own API keys / local endpoints), combos, local models/extensions — **not exercised in this test**.

### Plugin data dir (`~/.dsh/our-free-model`)

| File / dir | Contents |
|---|---|
| `settings.json` | enabled flags, visibility policy, `freeLane` (`proxies`, `proxyUrl`, `maxTries`), `egress`, `aggregate`, `combos`, `tokenSaver`, … |
| `catalog.json` | `entries` (10 OpenCode anonymous rows) + `kiloRows` (14 Kilo rows) |
| `availability.json` | egress IP, lane state (`lane.state: "ok"`) |
| `stats.json` | per-day/per-model calls, failures, tokens, samples, logical turns |
| `session-map.json` | DSH session → plugin session mapping |
| `native-product/…` | native installation state/identities for bundled providers |
| `local-hub/`, `extensions/`, `subscriptions/` | extension/market state |

---

## 4. Installation state as found

`~/.dsh/profiles/pi-tui/package.json` (while installed):

```json
{
  "name": "dsh-profile-pi-tui",
  "private": true,
  "dependencies": {
    "@ebony-vinyl/dsh-our-free-model": "^3.2.9",
    "@xmoon76/dsh-pi-tui": "0.7.0",
    "dsh-web-search-plugin": "0.8.1-rc.2"
  },
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@xmoon76/dsh-pi-tui",
        "dsh-web-search-plugin",
        "@ebony-vinyl/dsh-our-free-model"
      ]
    }
  }
}
```

The user-facing README command for a profile named `web` is:

```sh
dsh plugin --profile web add @ebony-vinyl/dsh-our-free-model
```

For this machine the profile is `pi-tui`:

```sh
dsh plugin --profile pi-tui add @ebony-vinyl/dsh-our-free-model
```

> README warning: never install the bare name `dsh-our-free-model` (third-party modified package, no signature-manifest verification or in-app upgrade). Always use the scoped `@ebony-vinyl/dsh-our-free-model`.

`dsh plugin` forwards to `pnpm` inside the profile directory and also maintains `dsh.profile.bundles`.

---

## 5. Step-by-step test log

### 5.1 Restarting the host after install

**Symptom (found by inspection):** the pi-tui daemon had started at 08:03; the plugin files landed at 08:08–08:14. The running host predated the install, so OFM was not loaded.

**Action:**

```sh
dsh --profile pi-tui daemon restart
dsh --profile pi-tui
```

- `dsh --profile pi-tui daemon status` → `host=ready`, `pid=…`, `port=3081`.
- In the TUI, `/exit` only detaches the client; the daemon host keeps running. Plugin add/remove requires `daemon restart` (may interrupt running sessions/jobs — DSH prints a warning).
- `dsh --profile pi-tui --dump-config` showed the inserted row:
  ```yaml
  # == @ebony-vinyl/dsh-our-free-model
  - id: our-free-model
    name: '@ebony-vinyl/dsh-our-free-model'
    config:
      nativeCandidate: auto
  ```

### 5.2 Using the models in pi-tui

- Type `/model`, choose provider **Our Free Model** (or **Our Free Model · region-limited**), pick a model.
- The profile default lives in `~/.dsh/profiles/pi-tui/cordis.patch.yml`:
  ```yaml
  - id: agent-default-model
    name: "@deepseek-ai/dsh-agent-default-model"
    config:
      provider: openrouter
      model: openrouter/free
      reasoningEffort: off
  ```
  Choosing a default via `/model` rewrites this block (observed: it changed to `provider: our-free-model`, `model: scaledown/toolcall:free`, `reasoningEffort: balanced`). Remember to revert it on uninstall.
- Selecting a model in the OFM provider group is the whole usage flow for pi-tui — no API key needed for the keyless free lanes.

### 5.3 Error #1 — `TRANSPORT: OpenCode 免费车道推理需要本…`

**Observed error in TUI:**

```
Error [error] — TRANSPORT: OpenCode 免费车道推理需要本…
```

**Full source message** (`src/egress.js`, ~line 539):

> OpenCode 免费车道推理需要本机 Bun：请安装 Bun（https://bun.sh 或 npm i -g bun）后重试，或把 Bun 可执行文件路径写入 OUR_FREE_MODEL_BUN 环境变量。安装 Bun 后上游仍可能以 403 地区限制或 429 免费额度拒绝；这属于另一层状态。/ Install Bun or set OUR_FREE_MODEL_BUN to its executable path (OUR_FREE_MODEL_FREE_TRANSPORT=node restores the legacy transport). …

**Root cause (from `src/egress.js`):**

- Only requests where `hostname === 'opencode.ai'` and `pathname` starts with `/inference/` use the special transport.
- `transport = process.env.OUR_FREE_MODEL_FREE_TRANSPORT ?? 'auto'`.
- In `auto`/`bun` mode:
  - `GET` (listing reads) may still ride Node.
  - `POST` (inference) calls `findBunExecutable()`; if not found → the error above (`laneConfig: true`, not retried).
  - Upstream fingerprints the client on POST, so Node's `fetch` is not an acceptable substitute.
- `findBunExecutable()` (`src/bun-fetch.js`) scans, in order: `OUR_FREE_MODEL_BUN` env var, `~/.bun/bin/bun`, pnpm/npm/yarn locations, PATH, and on macOS `/opt/homebrew/bin/bun`, `/usr/local/bin/bun`, `/opt/local/bin/bun`. It requires a real native executable (checks magic bytes), not a shell shim.
- Bun was **not installed** on this machine (`which bun` empty, `~/.bun/bin` absent, `OUR_FREE_MODEL_BUN` unset).
- The daemon's `PATH` started with `~/.hermes/node/bin`, then `~/.local/bin`, `/usr/local/bin`, nvm node bin, `~/.opencode/bin`, etc.

**Fix attempts:**

1. **Homebrew (chosen first, failed):**
   ```sh
   HOMEBREW_NO_AUTO_UPDATE=1 brew install bun
   ```
   Homebrew 7.0.24 had no usable bottle for this configuration and fell back to building from source (pulled `rust`, `llvm`, `nasm`, …), then aborted:
   ```
   Error: Xcode 14.2 at /Applications/Xcode.app is below the minimum supported version.
   Update to Xcode 26.3 or delete the old version.
   ```
   Nothing was installed. (Only Homebrew's download cache was touched.)
2. **npm global (worked):**
   ```sh
   npm i -g bun
   ```
   → `added 2 packages in 12s`; `bun --version` → **1.5.0**; binary at `~/.hermes/node/bin/bun` (symlink to `../lib/node_modules/bun/bin/bun.exe`), which is the first entry of the daemon's PATH and therefore auto-detected.
3. **Verified detection with the plugin's own resolver:**
   ```sh
   cd ~/.dsh/profiles/pi-tui/node_modules/@ebony-vinyl/dsh-our-free-model
   node -e "import('./src/bun-fetch.js').then(m=>console.log('bun found:', m.findBunExecutable()))"
   # bun found: ~/.hermes/node/bin/bun
   ```
4. Restarted the daemon (`pid 10849`) and retried in pi-tui.

**Alternatives if Bun cannot be installed:**

- `OUR_FREE_MODEL_BUN=/abs/path/to/bun` in the daemon environment.
- `OUR_FREE_MODEL_FREE_TRANSPORT=node` — legacy Node transport; no new software, but upstream fingerprinting makes rejection likely (not tested).

### 5.4 Error #2 — `RATE_LIMIT: Free usage limit reached`

**Observed error in TUI (on most models):**

```
Error [error] — RATE_LIMIT: Free usage limit reached. …
```

**Root cause:**

- The 10 OpenCode anonymous free models share a **single quota counted per egress IP** on OpenCode's free lane; a burned IP answers every request with `429 FreeUsageLimitError` and a multi-hour/growing `Retry-After`.
- This machine's egress IP (`<egress-ip>`, see `availability.json`) had already exhausted that quota. Switching between the 10 OpenCode models does not help — same lane, same counter.
- The plugin's adapter deliberately does **not** auto-retry `RATE_LIMIT` (`src/adapter.js` `providerRetryPolicy()`: `maxRetries: 2`, retryable codes `EMPTY_RESPONSE`, `SERVER`, `TIMEOUT`, `TRANSPORT`; comment references issue #13: retrying turned every quota wall into three walls).

**Evidence from `~/.dsh/our-free-model/stats.json` (2026-12-30):**

| Model | Lane | Calls | Failed |
|---|---|---:|---:|
| `muse-ember-1.1-free` | OpenCode anonymous | 4 | 4 |
| `big-pickle` | OpenCode anonymous | 5 | 5 |
| `nemotron-3.5-super-vl-free` | OpenCode anonymous | 1 | 1 |
| `scaledown/toolcall:free` | **Kilo** | 6 | **0** |

`logical.models` showed the same split (`turns: 16, failed: 10`). `availability.json` reported `egress.ip: <egress-ip>`, `lane.state: "ok"` — the lane itself was healthy; only the per-IP quota was spent.

**Workaround that works — use Kilo free models:**

In `/model` → **Our Free Model** → pick a `Kilo …` entry:

- `kilo-auto/free` — **Kilo Auto Free** (auto-routes across Kilo free models; best default)
- `openrouter/free` — Kilo OpenRouter Free Models Router
- `upstage/solar-mini-4-5-free` — Kilo Solar Mini 4.5
- `nvidia/nemotron-3.5-super-vl:free` — Kilo Nemotron 3.5 Super VL
- `nvidia/nemotron-3.5-lightning:free` — Kilo Nemotron 3.5 Lightning
- `prime-intellect/intellect-4:free`, `recursive/flint-v1.1:free`, `liquid/lfm-3-1.7b:free`, `scaledown/toolcall:free`, `particle-ai/particle-1:free`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`, `reflection/beam-contributor`, `stealth/glyph-cluster`, `~recursive/flint-latest:free`

Live verification (curl from this machine, keyless):

```sh
curl -sS -m 60 -X POST https://ai-gateway.kilo.ai/api/v1/chat/completions \
  -H 'content-type: application/json' \
  -H 'http-referer: https://kilo.ai/' \
  -H 'x-title: Our Free Model' \
  -H 'user-agent: dsh-our-free-model' \
  -d '{"model":"upstage/solar-mini-4-5-free","messages":[{"role":"user","content":"Reply with OK"}],"max_tokens":16,"stream":false}'
```

- `kilo-auto/free` → HTTP 200 (routed to `nvidia/nemotron-3.5-super-vl:free`)
- `upstage/solar-mini-4-5-free` → HTTP 200, content `OK`
- `liquid/lfm-3-1.7b:free` → HTTP 200
- `openrouter/free` → HTTP 200 (routed to `nvidia/nemotron-3.5-lightning:free`)

> Note: with `max_tokens: 16`, some reasoning models return HTTP 200 with `content: null` because the budget was spent on reasoning tokens. That is a token-budget artifact, not a failure.

**Getting the OpenCode models back:**

- The only lever is a different egress IP for that lane. OFM supports `freeLane.proxies` / `freeLane.proxyUrl` / `freeLane.maxTries` in `~/.dsh/our-free-model/settings.json` (the settings console calls these "lane exits"). Entries are `http(s)/socks5(h)` proxy URLs; appending `#pool` (or prefixing `pool+`) marks a rotating-pool endpoint that changes IP per connection and is never cooled.
- The adapter walks the exit pool within one turn only on `429` or IP-level abuse `403`; a burned IP is cooled for the `Retry-After` window.
- Global egress (settings `egress`: `client` proxy address, or `subscription` mode where the plugin spawns `mihomo` with a proxy-provider subscription) also carries this traffic.
- On this machine there was no proxy app/binary and no env proxy, so nothing could be tested here. Otherwise: wait out the multi-hour `Retry-After`, or use Kilo models.
- The shipped combo `combo:recommended-free` ("推荐免费组") lists `deepseek-v4.1-flash-free`, `glm-5.3-flash-free`, `space-bunny-free` (strategy `fallback`, `stickyLimit: 1`). In this test `glm-5.3-flash-free` and `space-bunny-free` were not even in the catalog, and `deepseek-v4.1-flash-free` is on the rate-limited OpenCode lane — so that combo was unusable as shipped. Rewriting `combos[0].models` to Kilo models (e.g. `["kilo-auto/free","upstage/solar-mini-4-5-free","openrouter/free"]`) was proposed but not applied because the plugin was being uninstalled.

**Caveats / privacy (from repo README):**

- Free ≠ unlimited ≠ private. Upstreams may rate-limit, charge, or delist models at any time.
- Kilo free-pool prompts may be logged by the upstream provider to improve its services. Do not send passwords, keys, PII, or business secrets through free lanes.
- EAC needs GitHub auth + a star on the repo and may be geo-restricted; EAC co-payment forwards full prompts/context/tool results to the operator.

---

## 6. Uninstall procedure (what was actually done)

1. **Remove the package from the pi-tui profile:**
   ```sh
   dsh plugin --profile pi-tui remove @ebony-vinyl/dsh-our-free-model
   ```
   This removed the dependency, the `dsh.profile.bundles` entry, `node_modules/@ebony-vinyl/…`, and the lockfile entry.
   (pnpm printed a pre-existing engine warning for `@xmoon76/dsh-pi-tui@0.7.0`: wants Node `^24.22.3 || >=26.13.1`, running `22.22.3` — unrelated to OFM.)
2. **Revert the persisted default model** in `~/.dsh/profiles/pi-tui/cordis.patch.yml` (it had been switched to `our-free-model` / `scaledown/toolcall:free` / `balanced`):
   ```yaml
   - id: agent-default-model
     name: "@deepseek-ai/dsh-agent-default-model"
     config:
       provider: openrouter
       model: openrouter/free
       reasoningEffort: off
   ```
3. **Delete plugin data:**
   ```sh
   rm -rf ~/.dsh/our-free-model
   ```
4. **Restart the daemon** to unload the plugin:
   ```sh
   dsh --profile pi-tui daemon restart
   ```
   Result: `host=ready`, `pid=11463`, `port=3081`.
5. **Verify nothing is left:**
   ```sh
   dsh --profile pi-tui --dump-config | grep -c -i our-free-model   # → 0
   grep -rn "our-free-model\|ebony" \
     ~/.dsh/profiles/pi-tui/package.json \
     ~/.dsh/profiles/pi-tui/cordis.patch.yml \
     ~/.dsh/profiles/pi-tui/pnpm-lock.yaml                          # → no matches
   ls -d ~/.dsh/our-free-model                                       # → No such file or directory
   ```
6. **Remove Bun** (it was installed only for this plugin):
   ```sh
   npm uninstall -g bun
   # removed 2 packages; `which bun` empty; `bun --version` → command not found
   ```

Final pi-tui state: only `@xmoon76/dsh-pi-tui@0.7.0` and `dsh-web-search-plugin@0.8.1-rc.2` in dependencies/bundles; default model `openrouter/openrouter/free`; daemon running; Bun absent; OFM data gone.

---

## 7. Command cheat sheet

```sh
# Install / remove in the pi-tui profile
dsh plugin --profile pi-tui add @ebony-vinyl/dsh-our-free-model
dsh plugin --profile pi-tui remove @ebony-vinyl/dsh-our-free-model

# Optional: web profile for the OFM settings console (shares ~/.dsh/our-free-model)
dsh plugin --profile web add @ebony-vinyl/dsh-our-free-model
dsh web

# Daemon lifecycle
dsh --profile pi-tui daemon status
dsh --profile pi-tui daemon restart
dsh --profile pi-tui daemon logs --lines 300
dsh --profile pi-tui daemon stop

# Launch TUI
dsh --profile pi-tui

# Inspect composed config (verify plugin row present/absent)
dsh --profile pi-tui --dump-config | grep -n -i -B2 -A8 our-free-model

# Check what the plugin sees
cat ~/.dsh/our-free-model/settings.json
cat ~/.dsh/our-free-model/availability.json
python3 -c "import json,os;c=json.load(open(os.path.expanduser('~/.dsh/our-free-model/catalog.json')));print(len(c['entries']),'free,',len(c.get('kiloRows',[])),'kilo')"
cat ~/.dsh/our-free-model/stats.json

# Bun helpers
which bun; bun --version
npm i -g bun
npm uninstall -g bun
OUR_FREE_MODEL_BUN=/abs/path/to/bun
OUR_FREE_MODEL_FREE_TRANSPORT=node   # legacy transport fallback (unreliable)
```

---

## 8. Lessons / checklist for next time

- [ ] After `dsh plugin add/remove`, **restart the daemon** (`dsh --profile pi-tui daemon restart`) — the TUI `/exit` only detaches the client; `--dump-config` confirms what the next host will load.
- [ ] OpenCode free-lane inference requires a native **Bun** binary. On this Intel Mac, `brew install bun` falls back to a source build and fails on Xcode 14.2; `npm i -g bun` installs a working 1.5.0 binary into `~/.hermes/node/bin` (on the daemon's PATH and auto-detected).
- [ ] `RATE_LIMIT: Free usage limit reached` on OpenCode models is a **per-IP upstream quota**, not a local bug. All 10 OpenCode anonymous models share it. Check `stats.json` to see which lane failed.
- [ ] Use **Kilo free models** (`Kilo …` names, `kilo-auto/free` is the safest single pick) for keyless use from a shared/burned IP. They live in the same "Our Free Model" provider group.
- [ ] To move the OpenCode quota, configure free-lane exits (`freeLane.proxies`/`proxyUrl`/`maxTries`, `#pool` endpoints) or global egress (`client` or `subscription` + mihomo). Not possible without a proxy/subscription.
- [ ] OFM's settings UI is web-only; pi-tui only consumes the models. Add the plugin to the `web` profile if you need the console.
- [ ] `/model` persists the default into `cordis.patch.yml` (`agent-default-model`) — revert it on uninstall.
- [ ] Uninstall = `dsh plugin remove` + revert `cordis.patch.yml` + `rm -rf ~/.dsh/our-free-model` + `daemon restart` + (if installed for this) `npm uninstall -g bun`.
- [ ] Free lanes are not private: never send credentials, PII, or confidential material through them.

---

## 9. Appendix — Model roster observed at test time

**OpenCode anonymous free lane (`catalog.json → entries`, 10 rows; per-IP quota; needs Bun for POST):**

`big-pickle`, `mimo-v2.6-flash-free`, `deepseek-v4.1-flash-free`, `iceman-free`, `nemotron-3.5-super-vl-free`, `jev-1.13-free`, `nemotron-3.5-lightning-free`, `hy4-flash-free`, `muse-ember-1.1-free`, `flint-v1.1-free`

**Kilo free pool (`catalog.json → kiloRows`, 14 rows; keyless; no Bun needed):**

| Model id | Display name |
|---|---|
| `kilo-auto/free` | Kilo Auto Free |
| `upstage/solar-mini-4-5-free` | Kilo Solar Mini 4.5 |
| `prime-intellect/intellect-4:free` | Kilo INTELLECT-4 |
| `~recursive/flint-latest:free` | Kilo Flint Latest |
| `recursive/flint-v1.1:free` | Kilo Flint 1.1 |
| `scaledown/toolcall:free` | Kilo Toolcall |
| `liquid/lfm-3-1.7b:free` | Kilo LFM3-1.7B |
| `particle-ai/particle-1:free` | Kilo Particle-1 |
| `nvidia/nemotron-3.5-super-vl:free` | Kilo Nemotron 3.5 Super VL |
| `nvidia/nemotron-3.5-lightning:free` | Kilo Nemotron 3.5 Lightning |
| `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | Kilo Nemotron 3 Nano Omni |
| `openrouter/free` | Kilo OpenRouter Free Models Router |
| `reflection/beam-contributor` | Kilo Beam 1.0 Contributor |
| `stealth/glyph-cluster` | Kilo Glyph Cluster |

**Combo shipped in default settings (`combo:recommended-free` / "推荐免费组"):** `deepseek-v4.1-flash-free`, `glm-5.3-flash-free`, `space-bunny-free` — strategy `fallback`, `stickyLimit: 1`. (Two of the three were absent from the catalog; the remaining one was on the rate-limited OpenCode lane.)
