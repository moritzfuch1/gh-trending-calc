const vscode = require("vscode");

const BOARDS = [
  { label: "Python", detail: "70-125 stars/day | 340-650/wk | target 9% forks", slug: "python" },
  { label: "TypeScript", detail: "65-115 stars/day | 310-580/wk | target 8% forks", slug: "typescript" },
  { label: "Rust", detail: "38-70 stars/day | 190-360/wk | target 7% forks", slug: "rust" },
  { label: "Go", detail: "42-75 stars/day | 210-390/wk | target 9% forks", slug: "go" },
  { label: "AI / MCP", detail: "65-140 stars/day | 350-700/wk | target 10% forks", slug: "ai-mcp" },
  { label: "CLI / DevTools", detail: "38-80 stars/day | 185-410/wk | target 8% forks", slug: "cli" },
];

function activate(context) {
  const disposable = vscode.commands.registerCommand("ghTrendingCalc.check", async () => {
    const picked = await vscode.window.showQuickPick(BOARDS, {
      placeHolder: "Pick a 2026 GitHub Trending language board",
    });
    if (!picked) return;
    const action = await vscode.window.showInformationMessage(
      `${picked.label}: ${picked.detail}`,
      "Open Full Calculator"
    );
    if (action === "Open Full Calculator") {
      vscode.env.openExternal(
        vscode.Uri.parse(`https://gitstar.dev/tools/trending-calculator?lang=${picked.slug}`)
      );
    }
  });
  context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = { activate, deactivate };
