# GitHub Trending Velocity and Fork-Ratio Calculator (`gh-trending-calc`)

Read-only developer utilities, empirical 2026 language-board benchmarks, an MCP server, and a Manifest V3 browser badge for sizing GitHub Trending star velocity, spotting unhealthy fork-to-star skew below 6%, and planning the 5,000-star open-source compute grant milestone.

- Live interactive calculator: https://gitstar.dev/tools/trending-calculator
- 2026 language board table: https://gitstar.dev/trending
- Dataset license: MIT (`dataset/2026_github_trending_thresholds.csv` and `.json`)
- Chinese README: `README.zh-CN.md`

## 2026 observed GitHub Trending floors

| Language board | Daily stars | Weekly stars | Target fork ratio |
| --- | --- | --- | --- |
| Python | 70 - 125 / day | 340 - 650 / wk | 9% |
| TypeScript | 65 - 115 / day | 310 - 580 / wk | 8% |
| Rust | 38 - 70 / day | 190 - 360 / wk | 7% |
| Go | 42 - 75 / day | 210 - 390 / wk | 9% |
| AI / MCP | 65 - 140 / day | 350 - 700 / wk | 10% |
| CLI / DevTools | 38 - 80 / day | 185 - 410 / wk | 8% |

## Quickstart

Run the TypeScript / Bun CLI:

```sh
bun run packages/cli-ts/src/cli.ts --lang rust --stars 85 --forks 3 --days 7 --goal trending_daily
```

Run the Python CLI:

```sh
python3 packages/cli-py/src/gh_trending_calc/cli.py --lang python --stars 140 --forks 6 --goal grant
```

Run the stdio MCP server (exposes `estimate_trending_threshold` and `audit_fork_ratio`):

```sh
bun run packages/cli-ts/src/mcp.ts
```

## Included packages

- `packages/cli-ts/`: TypeScript CLI and stdio MCP server (`server.json` + `smithery.yaml`).
- `packages/cli-py/`: Zero-dependency Python package (`pyproject.toml` ready for PyPI).
- `packages/cli-rs/`: Rust crate (`Cargo.toml` ready for crates.io / docs.rs).
- `packages/cli-go/`: Zero-dependency Go module (`go.mod` ready for pkg.go.dev).
- `packages/browser-ext-mv3/`: Local Manifest V3 extension adding a fork-ratio badge on GitHub repository pages.
- `packages/vscode-ext/`: Lightweight VS Code command palette calculator.
- `docs/site/`: Static HTML5 benchmark page and calculator widget.
- `docs/pdf/`: Typst source and compiled 2026 benchmark report PDF.
