#!/usr/bin/env bun
import { BOARDS, estimateVelocity, type MilestoneGoal } from "./calc";

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const eqIdx = token.indexOf("=");
      if (eqIdx !== -1) {
        out[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        out[token.slice(2)] = argv[++i];
      } else {
        out[token.slice(2)] = "true";
      }
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
if (args.boards === "true") {
  console.log(JSON.stringify({ source: "https://gitstar.dev/trending", boards: BOARDS }, null, 2));
  process.exit(0);
}

const result = estimateVelocity({
  lang: args.lang || "python",
  stars: Number(args.stars || 0),
  forks: Number(args.forks || 0),
  days: Number(args.days || 7),
  goal: (args.goal as MilestoneGoal) || "trending_daily",
});
console.log(JSON.stringify(result, null, 2));
