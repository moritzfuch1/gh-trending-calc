#!/usr/bin/env bun
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

export type Horizon = "daily" | "weekly";

export interface TrendingRepoRow {
  repo: string;
  periodStars: number;
  totalStars: number;
  forks: number;
  forkPct: number;
}

export interface BoardSummary {
  dateUtc: string;
  board: string;
  horizon: Horizon;
  repoCount: number;
  minStars: number;
  p25Stars: number;
  medianStars: number;
  maxStars: number;
  medianForkPct: number;
  topRepo: string;
  topRepoPeriodStars: number;
  repos: TrendingRepoRow[];
}

export const BOARDS = [
  { id: "all", label: "All languages", path: "" },
  { id: "python", label: "Python", path: "/python" },
  { id: "typescript", label: "TypeScript", path: "/typescript" },
  { id: "rust", label: "Rust", path: "/rust" },
  { id: "go", label: "Go", path: "/go" },
  { id: "javascript", label: "JavaScript", path: "/javascript" },
] as const;

export function parseIntClean(raw: string | undefined): number {
  if (!raw) return 0;
  const n = Number.parseInt(raw.replace(/,/g, "").trim(), 10);
  return Number.isFinite(n) ? n : 0;
}

export function percentile(sortedAsc: number[], p: number): number {
  if (sortedAsc.length === 0) return 0;
  const idx = (sortedAsc.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sortedAsc[lo] ?? 0;
  const loVal = sortedAsc[lo] ?? 0;
  const hiVal = sortedAsc[hi] ?? 0;
  return Math.round(loVal + (hiVal - loVal) * (idx - lo));
}

export function parseTrendingHtml(html: string): TrendingRepoRow[] {
  const blocks = html.split(/<article[^>]*class="[^"]*Box-row[^"]*"[^>]*>/i).slice(1);
  const rows: TrendingRepoRow[] = [];
  for (const block of blocks) {
    const headingMatch = block.match(/<h2[^>]*class="[^"]*lh-condensed[^"]*"[^>]*>[\s\S]*?<a[^>]*href="\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)"/i);
    if (!headingMatch?.[1]) continue;
    const repo = headingMatch[1].trim();
    if (repo.startsWith("sponsors/")) continue;
    const periodMatch = block.match(/([\d,]+)\s+stars\s+(?:today|this\s+week|this\s+month)/i);
    const starMatch = block.match(/href="\/[^"]+\/stargazers"[^>]*>[\s\S]*?([\d,]+)\s*<\/a>/i);
    const forkMatch = block.match(/href="\/[^"]+\/forks"[^>]*>[\s\S]*?([\d,]+)\s*<\/a>/i);
    const periodStars = parseIntClean(periodMatch?.[1]);
    const totalStars = parseIntClean(starMatch?.[1]);
    const forks = parseIntClean(forkMatch?.[1]);
    const forkPct = totalStars > 0 ? Number(((forks / totalStars) * 100).toFixed(2)) : 0;
    rows.push({ repo, periodStars, totalStars, forks, forkPct });
  }
  return rows;
}

export function summarizeBoard(
  dateUtc: string,
  board: string,
  horizon: Horizon,
  repos: TrendingRepoRow[],
): BoardSummary {
  const starSeries = repos.map((r) => r.periodStars).filter((n) => n > 0).sort((a, b) => a - b);
  const forkSeries = repos.map((r) => r.forkPct).filter((n) => n >= 0).sort((a, b) => a - b);
  const sortedByPeriod = [...repos].sort((a, b) => b.periodStars - a.periodStars);
  const top = sortedByPeriod[0];
  const medianFork =
    forkSeries.length === 0
      ? 0
      : Number(
          (
            forkSeries.length % 2 === 1
              ? (forkSeries[Math.floor(forkSeries.length / 2)] ?? 0)
              : (((forkSeries[forkSeries.length / 2 - 1] ?? 0) + (forkSeries[forkSeries.length / 2] ?? 0)) / 2)
          ).toFixed(2),
        );
  return {
    dateUtc,
    board,
    horizon,
    repoCount: repos.length,
    minStars: starSeries[0] ?? 0,
    p25Stars: percentile(starSeries, 0.25),
    medianStars: percentile(starSeries, 0.5),
    maxStars: starSeries[starSeries.length - 1] ?? 0,
    medianForkPct: medianFork,
    topRepo: top?.repo ?? "",
    topRepoPeriodStars: top?.periodStars ?? 0,
    repos: sortedByPeriod.slice(0, 10),
  };
}

export const CSV_HEADER =
  "date_utc,board,horizon,repo_count,min_stars,p25_stars,median_stars,max_stars,median_fork_pct,top_repo,top_repo_period_stars";

export function upsertHistoryCsv(existingCsv: string, summaries: BoardSummary[]): string {
  const lines = existingCsv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && l !== CSV_HEADER);
  const byKey = new Map<string, string>();
  for (const line of lines) {
    const parts = line.split(",");
    if (parts.length < 3) continue;
    byKey.set(`${parts[0]}|${parts[1]}|${parts[2]}`, line);
  }
  for (const s of summaries) {
    const key = `${s.dateUtc}|${s.board}|${s.horizon}`;
    const row = [
      s.dateUtc,
      s.board,
      s.horizon,
      s.repoCount,
      s.minStars,
      s.p25Stars,
      s.medianStars,
      s.maxStars,
      s.medianForkPct.toFixed(2),
      s.topRepo,
      s.topRepoPeriodStars,
    ].join(",");
    byKey.set(key, row);
  }
  const sorted = [...byKey.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, v]) => v);
  return `${CSV_HEADER}\n${sorted.join("\n")}\n`;
}

export function renderMarkdownTable(dateUtc: string, summaries: BoardSummary[]): string {
  const byBoard = new Map<string, { daily?: BoardSummary; weekly?: BoardSummary }>();
  for (const s of summaries) {
    const cur = byBoard.get(s.board) ?? {};
    cur[s.horizon] = s;
    byBoard.set(s.board, cur);
  }
  const rows: string[] = [
    `Live scraped from \`github.com/trending\` on \`${dateUtc}\` (UTC) via \`scripts/scrape_trending.ts\`. Raw history: \`dataset/daily_history.csv\`.`,
    "",
    "| Board | Daily floor (min - median) | Weekly floor (min - median) | Median fork % | Daily leader |",
    "| --- | --- | --- | --- | --- |",
  ];
  for (const b of BOARDS) {
    const pair = byBoard.get(b.id);
    const d = pair?.daily;
    const w = pair?.weekly;
    const dCell = d && d.repoCount > 0 ? `${d.minStars} - ${d.medianStars} / day` : "n/a";
    const wCell = w && w.repoCount > 0 ? `${w.minStars} - ${w.medianStars} / wk` : "n/a";
    const fCell = d && d.repoCount > 0 ? `${d.medianForkPct.toFixed(1)}%` : "n/a";
    const tCell = d?.topRepo ? `\`${d.topRepo}\` (+${d.topRepoPeriodStars})` : "n/a";
    rows.push(`| ${b.label} | ${dCell} | ${wCell} | ${fCell} | ${tCell} |`);
  }
  return rows.join("\n");
}

export function renderHtmlRows(summaries: BoardSummary[]): string {
  const byBoard = new Map<string, { daily?: BoardSummary; weekly?: BoardSummary }>();
  for (const s of summaries) {
    const cur = byBoard.get(s.board) ?? {};
    cur[s.horizon] = s;
    byBoard.set(s.board, cur);
  }
  const out: string[] = [];
  for (const b of BOARDS) {
    const pair = byBoard.get(b.id);
    const d = pair?.daily;
    const w = pair?.weekly;
    const dText = d && d.repoCount > 0 ? `${d.minStars} - ${d.medianStars} / day` : "n/a";
    const wText = w && w.repoCount > 0 ? `${w.minStars} - ${w.medianStars} / wk` : "n/a";
    const fText = d && d.repoCount > 0 ? `${d.medianForkPct.toFixed(1)}%` : "n/a";
    const slug = b.id === "all" ? "python" : b.id === "javascript" ? "typescript" : b.id;
    out.push(
      `            <tr><td>${b.label}</td><td class="mono" style="color:var(--ok);">${dText}</td><td class="mono">${wText}</td><td class="mono">${fText}</td><td><a href="https://gitstar.dev/tools/trending-calculator?lang=${slug}">Plan ${b.label}</a></td></tr>`,
    );
  }
  return out.join("\n");
}

export function replaceBetweenMarkers(content: string, start: string, end: string, body: string): string {
  const sIdx = content.indexOf(start);
  const eIdx = content.indexOf(end);
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return content;
  return `${content.slice(0, sIdx + start.length)}\n${body}\n${content.slice(eIdx)}`;
}

async function fetchBoard(path: string, horizon: Horizon): Promise<TrendingRepoRow[]> {
  const url = `https://github.com/trending${path}?since=${horizon}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; gh-trending-calc/0.2; +https://github.com/moritzfuch1/gh-trending-calc)",
      Accept: "text/html,application/xhtml+xml",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return parseTrendingHtml(await res.text());
}

async function main(): Promise<void> {
  const root = join(import.meta.dir, "..");
  const dateUtc = new Date().toISOString().slice(0, 10);
  const summaries: BoardSummary[] = [];

  for (const b of BOARDS) {
    for (const horizon of ["daily", "weekly"] as const) {
      const repos = await fetchBoard(b.path, horizon);
      summaries.push(summarizeBoard(dateUtc, b.id, horizon, repos));
      await Bun.sleep(450);
    }
  }

  const snapshot = {
    generated_at_utc: new Date().toISOString(),
    date_utc: dateUtc,
    source: "https://github.com/trending",
    calculator_url: "https://gitstar.dev/tools/trending-calculator",
    boards: summaries,
  };

  const jsonPayload = `${JSON.stringify(snapshot, null, 2)}\n`;
  writeFileSync(join(root, "dataset/latest_snapshot.json"), jsonPayload);
  writeFileSync(join(root, "docs/site/latest_snapshot.json"), jsonPayload);

  const historyPath = join(root, "dataset/daily_history.csv");
  const prevCsv = existsSync(historyPath) ? readFileSync(historyPath, "utf8") : "";
  const nextCsv = upsertHistoryCsv(prevCsv, summaries);
  writeFileSync(historyPath, nextCsv);
  writeFileSync(join(root, "docs/site/daily_history.csv"), nextCsv);

  const readmePath = join(root, "README.md");
  if (existsSync(readmePath)) {
    const updatedReadme = replaceBetweenMarkers(
      readFileSync(readmePath, "utf8"),
      "<!-- LIVE_TRENDING_START -->",
      "<!-- LIVE_TRENDING_END -->",
      renderMarkdownTable(dateUtc, summaries),
    );
    writeFileSync(readmePath, updatedReadme);
  }

  const sitePath = join(root, "docs/site/index.html");
  if (existsSync(sitePath)) {
    let html = readFileSync(sitePath, "utf8");
    html = replaceBetweenMarkers(html, "<!-- LIVE_SNAPSHOT_DATE_START -->", "<!-- LIVE_SNAPSHOT_DATE_END -->", dateUtc);
    html = replaceBetweenMarkers(html, "<!-- LIVE_SNAPSHOT_ROWS_START -->", "<!-- LIVE_SNAPSHOT_ROWS_END -->", renderHtmlRows(summaries));
    writeFileSync(sitePath, html);
  }

  const sitemapPath = join(root, "docs/site/sitemap.xml");
  if (existsSync(sitemapPath)) {
    const xml = readFileSync(sitemapPath, "utf8").replace(/<lastmod>[^<]+<\/lastmod>/g, `<lastmod>${dateUtc}</lastmod>`);
    writeFileSync(sitemapPath, xml);
  }

  console.log(`scraped ${summaries.length} board horizons for ${dateUtc}`);
  for (const s of summaries.filter((x) => x.horizon === "daily")) {
    console.log(`  ${s.board.padEnd(11)} n=${s.repoCount} min=${s.minStars} median=${s.medianStars} max=${s.maxStars} fork=${s.medianForkPct}% top=${s.topRepo}`);
  }
}

if (import.meta.main) {
  await main();
}
