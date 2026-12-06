# gh-trending-calc (Go)

Read-only Go package and benchmark lookup for 2026 GitHub Trending daily and weekly star velocity thresholds across Python, TypeScript, Rust, Go, AI/MCP, and CLI categories, plus fork-to-star ratio checks against the 6% developer baseline.

## Interactive calculator and reference tables

- Web calculator (no login): https://gitstar.dev/tools/trending-calculator
- 2026 language velocity thresholds: https://gitstar.dev/trending
- Open-source compute grant benchmarks: https://gitstar.dev/github-stars-oss-grants
- Source repository and dataset: https://github.com/moritzfuch1/gh-trending-calc

## Usage

```go
package main

import (
	"fmt"
	calc "github.com/moritzfuch1/gh-trending-calc/packages/cli-go"
)

func main() {
	b, _ := calc.GetBenchmark("go")
	fmt.Printf("Go daily floor: %d-%d stars/day\n", b.DailyLow, b.DailyHigh)
}
```
