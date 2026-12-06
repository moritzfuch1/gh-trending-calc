# GitHub Trending Velocity and Fork-Ratio Calculator (`gh-trending-calc`)

Read-only developer utilities, live daily observed GitHub Trending threshold snapshots, an MCP server, and a Manifest V3 browser badge for sizing GitHub Trending star velocity, spotting unhealthy fork-to-star skew below 6%, and planning realistic pre-launch release pacing.

- Live interactive calculator: https://gitstar.dev/tools/trending-calculator
- 2026 language board table: https://gitstar.dev/trending
- Star credibility and safety reference: https://gitstar.dev/is-buying-github-stars-safe
- Live dataset license: MIT (`dataset/daily_history.csv`, `dataset/latest_snapshot.json`, `dataset/2026_github_trending_thresholds.csv`)
- Chinese README: `README.zh-CN.md`

## Live observed GitHub Trending floors

<!-- LIVE_TRENDING_START -->
Live scraped from `github.com/trending` on `2026-12-06` (UTC) via `scripts/scrape_trending.ts`. Raw history: `dataset/daily_history.csv`.

| Board | Daily floor (min - median) | Weekly floor (min - median) | Median fork % | Daily leader |
| --- | --- | --- | --- | --- |
| All languages | 73 - 476 / day | 496 - 2930 / wk | 11.2% | `RinDig/icm-architect` (+2810) |
| Python | 13 - 243 / day | 243 - 2284 / wk | 13.7% | `RinDig/icm-architect` (+2810) |
| TypeScript | 12 - 152 / day | 112 - 738 / wk | 14.4% | `thesysdev/openui` (+1055) |
| Rust | 174 - 209 / day | 136 - 639 / wk | 4.8% | `dmtrKovalenko/fframes` (+505) |
| Go | 3 - 21 / day | 7 - 244 / wk | 9.7% | `ollama/ollama` (+159) |
| JavaScript | 15 - 37 / day | 455 - 798 / wk | 9.8% | `jackwener/OpenCLI` (+144) |
<!-- LIVE_TRENDING_END -->

## 2026 baseline reference bands

| Language board | Daily stars | Weekly stars | Target fork ratio |
| --- | --- | --- | --- |
| Python | 70 - 125 / day | 340 - 650 / wk | 9% |
| TypeScript | 65 - 115 / day | 310 - 580 / wk | 8% |
| Rust | 38 - 70 / day | 190 - 360 / wk | 7% |
| Go | 42 - 75 / day | 210 - 390 / wk | 9% |
| AI / MCP | 65 - 140 / day | 350 - 700 / wk | 10% |
| CLI / DevTools | 38 - 80 / day | 185 - 410 / wk | 8% |

## Quickstart

Refresh live GitHub Trending snapshots locally (updates `dataset/daily_history.csv`, `dataset/latest_snapshot.json`, `README.md`, and `docs/site/`):

```sh
bun run scripts/scrape_trending.ts
```

Run the TypeScript / Bun CLI:

```sh
bun run packages/cli-ts/src/cli.ts --lang rust --stars 85 --forks 3 --days 7 --goal trending_daily
```

Run the Python CLI:

```sh
python3 packages/cli-py/src/gh_trending_calc/cli.py --lang python --stars 140 --forks 6 --goal trending_weekly
```

Run the stdio MCP server (exposes `estimate_trending_threshold` and `audit_fork_ratio`):

```sh
bun run packages/cli-ts/src/mcp.ts
```

## Included packages

- `scripts/scrape_trending.ts`: Live GitHub Trending daily/weekly threshold scraper + CSV history builder (`docs/daily-trending-cron.yml.example` for GitHub Actions).
- `packages/cli-ts/`: TypeScript CLI and stdio MCP server (`server.json` + `smithery.yaml`).
- `packages/cli-py/`: Zero-dependency Python package (`pyproject.toml` ready for PyPI).
- `packages/cli-rs/`: Rust crate (`Cargo.toml` ready for crates.io / docs.rs).
- `packages/cli-go/`: Zero-dependency Go module (`go.mod` live on `pkg.go.dev`).
- `packages/browser-ext-mv3/`: Local Manifest V3 extension adding a fork-ratio badge on GitHub repository pages.
- `packages/vscode-ext/`: Lightweight VS Code command palette calculator.
- `docs/site/`: Static HTML5 benchmark page and calculator widget (`https://moritzfuch1.github.io/gh-trending-calc/`).
- `docs/pdf/`: Typst source and compiled 2026 benchmark report PDF.
