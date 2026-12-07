# GitHub Trending Velocity and Fork-Ratio Calculator (`gh-trending-calc`)

Read-only developer utilities, live daily observed GitHub Trending threshold snapshots, an MCP server, and a Manifest V3 browser badge for sizing GitHub Trending star velocity, spotting unhealthy fork-to-star skew below 6%, and planning realistic pre-launch release pacing.

- Live interactive calculator: https://gitstar.dev/tools/trending-calculator
- 2026 language board table: https://gitstar.dev/trending
- Cloudflare Pages benchmark mirror: https://gh-trending-benchmarks.pages.dev/
- GitHub Pages mirror: https://moritzfuch1.github.io/gh-trending-calc/
- Open CSV & benchmark Gist: https://gist.github.com/nils-w75/2a4c23900976f48aaabc9c69f8799819
- Star credibility and safety reference: https://gitstar.dev/is-buying-github-stars-safe
- Live dataset license: MIT (`dataset/daily_history.csv`, `dataset/latest_snapshot.json`, `dataset/2026_github_trending_thresholds.csv`)
- Chinese README: `README.zh-CN.md`

## Live observed GitHub Trending floors

<!-- LIVE_TRENDING_START -->
Live scraped from `github.com/trending` on `2026-12-07` (UTC) via `scripts/scrape_trending.ts`. Raw history: `dataset/daily_history.csv`.

| Board | Daily floor (min - median) | Weekly floor (min - median) | Median fork % | Daily leader |
| --- | --- | --- | --- | --- |
| All languages | 73 - 416 / day | 405 - 3232 / wk | 10.7% | `RinDig/icm-architect` (+2723) |
| Python | 17 - 201 / day | 169 - 2041 / wk | 14.2% | `RinDig/icm-architect` (+2723) |
| TypeScript | 12 - 161 / day | 116 - 800 / wk | 14.4% | `thesysdev/openui` (+1056) |
| Rust | 159 - 213 / day | 135 - 1004 / wk | 4.8% | `dmtrKovalenko/fframes` (+480) |
| Go | 3 - 21 / day | 7 - 249 / wk | 9.7% | `ollama/ollama` (+146) |
| JavaScript | 8 - 35 / day | 452 - 730 / wk | 9.8% | `jackwener/OpenCLI` (+138) |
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
