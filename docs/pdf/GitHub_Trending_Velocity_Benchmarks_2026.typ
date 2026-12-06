#set page(paper: "a4", margin: (x: 2cm, y: 2cm))
#set text(font: "Helvetica Neue", size: 10.5pt, fill: rgb("#1f2328"))
#set heading(numbering: none)

#align(left)[
  #text(size: 9pt, weight: "bold", fill: rgb("#1a7f37"))[2026 OPEN-SOURCE BENCHMARK REPORT - MIT LICENSE]
  #v(4pt)
  #text(size: 21pt, weight: "bold")[GitHub Trending Daily Velocity and Fork-to-Star Ratio Benchmarks (2026)]
  #v(4pt)
  #text(size: 10pt, fill: rgb("#57606a"))[
    Empirical language-board star floors, fork-ratio skew diagnostics, and 5,000-star OSS compute grant schedules. \
    Interactive calculator: #link("https://gitstar.dev/tools/trending-calculator")[https://gitstar.dev/tools/trending-calculator] | Live table: #link("https://gitstar.dev/trending")[https://gitstar.dev/trending]
  ]
]

#line(length: 100%, stroke: 0.6pt + rgb("#d0d7de"))

== 1. Executive Summary

GitHub Trending ranks short-term repository momentum within a language category rather than cumulative lifetime star totals. A 90-star Rust CLI gaining 55 stars inside 24 hours routinely ranks ahead of a 40,000-star framework gaining 30 stars over the same interval.

Three mechanical patterns separate durable launch momentum from noisy spike events:
- Daily and weekly velocity matched to the specific language board floor.
- Proportional fork-to-star ratios held between 6% and 14% across evaluating developer categories.
- Multi-day diurnal pacing paired with real commit activity, tagged releases, and runnable quickstarts.

== 2. Observed 2026 Language Board Thresholds

#table(
  columns: (auto, auto, auto, auto, 1fr),
  inset: 7pt,
  stroke: 0.5pt + rgb("#d0d7de"),
  fill: (col, row) => if row == 0 { rgb("#f6f8fa") } else { none },
  [*Board*], [*Daily Floor*], [*Weekly Floor*], [*Fork Ratio*], [*Observed Ecosystem Dynamics*],
  [Python], [70 - 125 / day], [340 - 650 / wk], [9%], [Local LLM runners, eval suites, and agent repos dominate.],
  [TypeScript], [65 - 115 / day], [310 - 580 / wk], [8%], [Devtools, MCP servers, and starter kits spike midweek.],
  [Rust], [38 - 70 / day], [190 - 360 / wk], [7%], [Lower daily entry bar; strong conversion from Show HN.],
  [Go], [42 - 75 / day], [210 - 390 / wk], [9%], [Self-hosted proxies, tunnels, and Kubernetes utilities.],
  [AI / MCP], [65 - 140 / day], [350 - 700 / wk], [10%], [Crowded category; fork balance and /llms.txt docs matter.],
  [CLI / DevTools], [38 - 80 / day], [185 - 410 / wk], [8%], [Single-binary utilities convert well past 100 initial stars.],
)

#pagebreak()

== 3. Star-to-Fork Ratio Diagnostics

Evaluating engineers check three header counters within seconds: Stars, Forks, and Watchers. Across healthy open-source repositories inspected in 2026:
- CLI utilities, SDKs, and backend libraries typically sit in the 6% to 14% fork-to-star range.
- Starter kits, Docker templates, and self-hosted apps regularly reach 15% to 25% forks.
- Repositories displaying 500+ stars alongside fewer than 5 forks (below 1%) fail both automated anti-abuse heuristics and human due diligence during Show HN or investor evaluation.

Test any repository ratio interactively at #link("https://gitstar.dev/tools/trending-calculator")[gitstar.dev/tools/trending-calculator].

== 4. The 5,000-Star Open-Source Compute Grant Threshold

Several 2026 AI developer grants (offering 6-month flagship LLM seats valued between USD 1,200 and USD 2,400 per maintainer) gate automated application forms at 5,000 GitHub stars plus active recent commits.

Maintainers sitting between 2,200 and 4,400 stars face a step-function bottleneck. Spreading milestone growth across 14 to 30+ days alongside real release tags, documentation updates, and balanced fork counts preserves clean Star History slopes. Full milestone schedules are documented at #link("https://gitstar.dev/github-stars-oss-grants")[gitstar.dev/github-stars-oss-grants].

== 5. Reproducible CLI, MCP Server, and Citation Metadata

All numbers in this report are mirrored in machine-readable CSV and JSON formats under the MIT license (`gh-trending-calc` CLI and read-only MCP server).

- Interactive Velocity & Fork Calculator: #link("https://gitstar.dev/tools/trending-calculator")[https://gitstar.dev/tools/trending-calculator]
- Live 2026 Trending Language Boards: #link("https://gitstar.dev/trending")[https://gitstar.dev/trending]
- 2026 Provider Comparison Matrix: #link("https://gitstar.dev/compare")[https://gitstar.dev/compare]
- Chinese Language Reference: #link("https://gitstar.dev/zh/github-trending-service")[https://gitstar.dev/zh/github-trending-service]
