# How to Install DeepSeek Harness (DSH) on macOS 13 and Set It Up for Free

If you’re running **macOS 13 (Ventura)**—especially on an **Intel MacBook Pro**—getting DeepSeek Harness (DSH) up and running with **$0 spent on API credits** takes just a few minutes once you know which installer to pick and which plugins to pair together.

Here is the complete, zero-cost setup guide from installation to live web search and Computer Use.

## Step 1: Pick the Right Installer for macOS 13

First, check your Mac’s chip: click the **Apple menu () → About This Mac**.

- **Apple Silicon (M1 / M2 / M3 / M4):** The official DeepSeek Harness Desktop DMG targets macOS 13 or later on Apple Silicon (`arm64`). Open the DMG, drag **DeepSeek Harness** into **Applications**, and launch it. If Gatekeeper blocks it, go to **System Settings → Privacy & Security → Open Anyway**.

- **Intel Mac (x64, e.g., Core i5 / i7):** DeepSeek’s official desktop build is Apple Silicon-only. Instead, you have two great options:

  1. **Use a community Intel desktop build** (such as **DSH Next** or the signed and notarized `dsh-desktop` Intel x64 DMG) so you get a native macOS app with built-in plugin management.

  2. **Run the local Web UI via Node.js:** Install Node.js 24 (`v24.22.3` or later), open **Terminal**, and run:

     Bash

     ```shell
     npx @deepseek-ai/dsh web
     ```

     This launches DSH locally in your browser at `[http://127.0.0.1:3080](http://127.0.0.1:3080)`.

> **Tip:** If the app launches in Chinese, click **More (⋯)** in the bottom left, go to **Settings → General → Language**, and switch to **English**.

## Step 2: Connect a Free LLM Using OpenRouter ($0 Cost)

DSH’s built-in DeepSeek login/API key options require a funded DeepSeek Platform balance. To run DSH completely free, connect **OpenRouter’s free model tier** instead:

1. Sign in at [openrouter.ai](https://openrouter.ai/) and create a free API key at **Settings → Keys** (it starts with `sk-or-`).
2. In DSH, open **Settings → Models → Providers** and select **OpenRouter** (or add a custom OpenAI-compatible provider with Base URL `[https://openrouter.ai/api/v1](https://openrouter.ai/api/v1)`).
3. Paste your `sk-or-...` API key and save.
4. Set your model ID to **`openrouter/free`** (or any specific `:free` model from OpenRouter’s model catalog).

**Quick test:** Create an empty folder named `dsh-test`, select it as your workspace, start a new session, and send:

> ```
> Reply with "Connected". Do not edit files or run commands.
> ```

If you get `"Connected"`, your free LLM pipeline is live.

*(Note: If the OpenRouter API Key field ever appears greyed out as read-only, add OpenRouter as a custom OpenAI-compatible provider with Base URL `[https://openrouter.ai/api/v1](https://openrouter.ai/api/v1)`.)*

## Step 3: Enable Free Web Search with `@liustack/modsearch`

Out of the box, `openrouter/free` has no live internet access—if you ask for current stock prices or today’s news, it will tell you it can’t browse the web. Meanwhile, DSH’s default built-in search provider (`web-search-deepseek`) requires a paid DeepSeek key.

The easiest zero-cost fix is **`@liustack/modsearch`**, which works with **no signup, no API key, and no credit card**:

- **What you get:**

  - **1,000 free credits/month** via Firecrawl’s keyless tier by default.
  - Automatic failover to **Keenable** (keyless) and **You.com** (keyless) if a limit is hit.
  - Full integration with DSH’s native `web_search` tool (preserving citation cards in the UI) plus a `read_page` tool for reading JavaScript-rendered pages and focused URL digests.

- **How to install it:**

  - **In the Desktop App (DSH Next / DSH Desktop):** Open **Plugins → Add plugin**, type `@liustack/modsearch` (do *not* paste the GitHub URL), and install it.

  - **From the CLI (Web UI):**

    Bash

    ```shell
    npx -y @deepseek-ai/dsh plugin --profile web add @liustack/modsearch@5.10.17
    ```

## Step 4: Turn On the Computer Use Plugin (Optional)

DeepSeek Harness includes a built-in **Computer Use** plugin that lets the agent inspect desktop app windows, read what is on screen, and take actions inside apps you approve. It is **off by default** and uses layered macOS permissions.

1. **Enable the plugin:** In DSH, open **Plugins** in the sidebar, look under **Built-in plugin settings**, and switch on **Computer use**.

2. **Grant macOS permissions:** Open the **Computer use** plugin page and click **Request permission** for both:

   - **Screen Recording**
   - **Accessibility**

   In **System Settings → Privacy & Security**, enable the **DSH Computer Use** helper under both lists (if it isn't listed automatically, drag the helper into the list). Return to the plugin page in DSH and confirm both show **Allowed**.

3. **Leave direct mouse/keyboard control off for now:** DSH simulates clicks and keystrokes in the background whenever possible. You can leave **Allow requests to use the system mouse and keyboard** turned off unless a specific app requires it.

4. **Test it with a simple local task:** Start a new session and ask DSH:

   > `Check free space on my hard disk.`

   The first time DSH tries to interact with an app, it will prompt you for per-app approval—review the app name and click **Allow** (you can optionally check *remember my choice for this app* so it doesn't ask again).

> **Compatibility Note:** DeepSeek’s official documentation lists **macOS 14 or later** as the supported requirement for the native Computer Use helper. On **macOS 13**, you can still enable the plugin and grant Screen Recording and Accessibility permissions, though behavior can vary depending on which desktop build you are running (such as DSH Next) and the specific app being inspected. *(Also note that Computer Use screenshot inspection works best with an image-capable model.)*

## Step 5: Verify Everything Works Together

Open a **new session** inside your `dsh-test` workspace (always start a new chat after installing plugins so the session loads the new tools) and try:

- **Web search test:**

  > `Search the web for today's S&P 500 level and cite your sources.` You should see DSH trigger a `web_search` tool call through `@liustack/modsearch`, pull live results, and return a grounded answer with clickable citations.

- **Local Computer Use test:**

  > `Check free space on my hard disk.`

With **`openrouter/free`**, **`@liustack/modsearch`**, and **Computer Use** enabled, you have a complete zero-cost macOS 13 setup that can search the live web with citations and interact with your Mac—all with **$0 in API or search fees**.

For a visual walkthrough of installing DeepSeek Harness, connecting an OpenRouter API key, and picking free models, check out [DeepSeek Harness Tutorial: Free & Paid Models with OpenRouter](https://www.youtube.com/watch?v=0tb33f1hJHA).