const vscode = require("vscode");
const os = require("os");

function workspaceCwd() {
  const active = vscode.window.activeTextEditor?.document.uri;
  if (active && active.scheme === "file") {
    const folder = vscode.workspace.getWorkspaceFolder(active);
    if (folder) return folder.uri.fsPath;
  }
  const folders = vscode.workspace.workspaceFolders;
  if (folders && folders.length > 0) return folders[0].uri.fsPath;
  return os.homedir();
}

/**
 * Always place the Grok terminal in the rightmost editor group.
 * With a single editor group, ViewColumn.Two creates a new group on the right.
 * With multiple groups, reuse the rightmost group so repeated clicks do not
 * keep adding columns.
 */
function rightSideColumn() {
  const groups = vscode.window.tabGroups?.all ?? [];
  if (groups.length >= 2) {
    return groups.reduce((best, group) =>
      group.viewColumn > best.viewColumn ? group : best
    ).viewColumn;
  }
  return vscode.ViewColumn.Two;
}

function openIn() {
  return vscode.workspace
    .getConfiguration("grokButtons")
    .get("openIn", "editorSide");
}

/**
 * Run a command once the terminal shell is ready.
 *
 * Sending the command immediately can race with shell startup files (for
 * example an interactive prompt in ~/.bashrc), which eats or delays the
 * input. When shell integration is available we wait for it to activate
 * (after startup files finish and the first prompt appears) and then execute
 * the command. A short fallback covers shells without shell integration.
 */
function runWhenShellReady(terminal, command) {
  let done = false;
  let timer;
  let integrationSub;
  let closeSub;

  const cleanup = () => {
    if (timer) clearTimeout(timer);
    timer = undefined;
    integrationSub?.dispose();
    integrationSub = undefined;
    closeSub?.dispose();
    closeSub = undefined;
  };

  const run = () => {
    if (done) return;
    done = true;
    const integration = terminal.shellIntegration;
    cleanup();
    if (integration) {
      integration.executeCommand(command);
    } else {
      terminal.sendText(command, true);
    }
  };

  if (terminal.shellIntegration) {
    run();
    return;
  }

  integrationSub = vscode.window.onDidChangeTerminalShellIntegration((event) => {
    if (event.terminal === terminal) run();
  });

  closeSub = vscode.window.onDidCloseTerminal((closed) => {
    if (closed === terminal) {
      done = true;
      cleanup();
    }
  });

  // Fallback for shells where shell integration is disabled or unsupported.
  const integrationEnabled = vscode.workspace
    .getConfiguration("terminal.integrated.shellIntegration")
    .get("enabled", true);
  timer = setTimeout(run, integrationEnabled ? 5000 : 500);
}

function launch(name, grokHome, extraArgs = []) {
  const options = {
    name,
    cwd: workspaceCwd(),
    env: { GROK_HOME: grokHome },
  };
  if (openIn() === "editorSide") {
    options.location = { viewColumn: rightSideColumn() };
  }
  const terminal = vscode.window.createTerminal(options);
  terminal.show();
  const command = extraArgs.length > 0 ? `grok ${extraArgs.join(" ")}` : "grok";
  runWhenShellReady(terminal, command);
}

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand("grokButtons.xai", () =>
      launch("Grok · xAI", os.homedir() + "/.grok")
    ),
    vscode.commands.registerCommand("grokButtons.openrouter", () =>
      launch("Grok · OpenRouter", os.homedir() + "/.grok-openrouter")
    ),
    vscode.commands.registerCommand("grokButtons.deepseek", () =>
      launch("Grok · DeepSeek", os.homedir() + "/.grok-openrouter", [
        "-m",
        "deepseek-v4-flash",
      ])
    )
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
