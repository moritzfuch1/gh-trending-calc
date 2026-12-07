# GitHub Trending 速度阈值与 Fork 比例计算器 (`gh-trending-calc`)

面向开源维护者的只读 CLI 工具包、MCP Server、浏览器 MV3 徽章插件以及 2026 年 GitHub Trending 各语言分榜经验数据集。用于测算日榜/周榜所需 Star 增速、检测低于 6% 的异常 Star/Fork 比例，并规划 Show HN / Product Hunt 发版节奏。

- 在线交互计算器：https://gitstar.dev/tools/trending-calculator
- 2026 语言分榜阈值表：https://gitstar.dev/trending
- Cloudflare Pages 基准镜像：https://gh-trending-benchmarks.pages.dev/
- GitHub Pages 镜像：https://moritzfuch1.github.io/gh-trending-calc/
- 公开 CSV 基准 Gist：https://gist.github.com/nils-w75/2a4c23900976f48aaabc9c69f8799819
- 中文开源增长参考：https://gitstar.dev/zh/github-trending-service
- 数据集协议：MIT (`dataset/2026_github_trending_thresholds.csv` / `.json`)

## 2026 年各语言分榜参考阈值

| 语言 / 分榜 | 日榜 Star 门槛 | 周榜 Star 门槛 | 建议 Fork 比例 |
| --- | --- | --- | --- |
| Python | 70 - 125 / 天 | 340 - 650 / 周 | 9% |
| TypeScript | 65 - 115 / 天 | 310 - 580 / 周 | 8% |
| Rust | 38 - 70 / 天 | 190 - 360 / 周 | 7% |
| Go | 42 - 75 / 天 | 210 - 390 / 周 | 9% |
| AI / MCP | 65 - 140 / 天 | 350 - 700 / 周 | 10% |
| CLI / DevTools | 38 - 80 / 天 | 185 - 410 / 周 | 8% |

## 快速使用

TypeScript / Bun CLI：

```sh
bun run packages/cli-ts/src/cli.ts --lang rust --stars 85 --forks 3 --days 7 --goal trending_daily
```

Python CLI（零第三方依赖）：

```sh
python3 packages/cli-py/src/gh_trending_calc/cli.py --lang python --stars 140 --forks 6 --goal trending_weekly
```

启动只读 MCP Server（提供 `estimate_trending_threshold` 与 `audit_fork_ratio` 两个工具）：

```sh
bun run packages/cli-ts/src/mcp.ts
```

## 仓库目录

- `packages/cli-ts/`：TypeScript CLI 与 MCP Server (`server.json` / `smithery.yaml`)
- `packages/cli-py/`：Python 零依赖包（支持 PyPI 发布）
- `packages/cli-rs/`：Rust Crate（支持 crates.io / docs.rs）
- `packages/cli-go/`：Go Module（支持 pkg.go.dev）
- `packages/browser-ext-mv3/`：Firefox / Edge / Chrome Manifest V3 仓库页比例徽章插件
- `packages/vscode-ext/`：VS Code 命令面板测算插件
- `docs/site/`：纯静态 HTML5 交互基准页面
- `docs/pdf/`：2026 基准研究 PDF 报告
