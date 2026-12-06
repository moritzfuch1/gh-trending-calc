import { describe, expect, test } from "bun:test";
import {
  CSV_HEADER,
  parseTrendingHtml,
  percentile,
  summarizeBoard,
  upsertHistoryCsv,
} from "./scrape_trending";

const SAMPLE_HTML = `
<article class="Box-row">
  <a href="/sponsors/alice">Sponsor</a>
  <h2 class="h3 lh-condensed"><a href="/alice/cool-tool">alice / cool-tool</a></h2>
  <a href="/alice/cool-tool/stargazers">1,200</a>
  <a href="/alice/cool-tool/forks">120</a>
  <span>95 stars today</span>
</article>
<article class="Box-row">
  <h2 class="h3 lh-condensed"><a href="/bob/fast-cli">bob / fast-cli</a></h2>
  <a href="/bob/fast-cli/stargazers">400</a>
  <a href="/bob/fast-cli/forks">20</a>
  <span>45 stars today</span>
</article>
`;

describe("scrape_trending", () => {
  test("parses repo slugs from lh-condensed heading and ignores sponsor links", () => {
    const rows = parseTrendingHtml(SAMPLE_HTML);
    expect(rows.length).toBe(2);
    expect(rows[0]?.repo).toBe("alice/cool-tool");
    expect(rows[0]?.periodStars).toBe(95);
    expect(rows[0]?.totalStars).toBe(1200);
    expect(rows[0]?.forks).toBe(120);
    expect(rows[0]?.forkPct).toBe(10);
    expect(rows[1]?.repo).toBe("bob/fast-cli");
    expect(rows[1]?.forkPct).toBe(5);
  });

  test("summarizes min, median, max, and median fork ratio accurately", () => {
    const rows = parseTrendingHtml(SAMPLE_HTML);
    const summary = summarizeBoard("2026-12-07", "python", "daily", rows);
    expect(summary.minStars).toBe(45);
    expect(summary.medianStars).toBe(70);
    expect(summary.maxStars).toBe(95);
    expect(summary.medianForkPct).toBe(7.5);
    expect(summary.topRepo).toBe("alice/cool-tool");
    expect(percentile([10, 20, 30, 40], 0.25)).toBe(18);
  });

  test("upserts daily_history.csv idempotently per date, board, and horizon", () => {
    const rows = parseTrendingHtml(SAMPLE_HTML);
    const s1 = summarizeBoard("2026-12-07", "python", "daily", rows);
    const first = upsertHistoryCsv("", [s1]);
    const second = upsertHistoryCsv(first, [s1]);
    expect(second).toBe(first);
    expect(second.trim().split("\n").length).toBe(2);
    expect(second.startsWith(`${CSV_HEADER}\n`)).toBe(true);
  });
});
