export interface BoardBenchmark {
  slug: string;
  label: string;
  dailyStarsMin: number;
  dailyStarsMax: number;
  weeklyStarsMin: number;
  weeklyStarsMax: number;
  recommendedForkPct: number;
}

export type MilestoneGoal =
  | "trending_daily"
  | "trending_weekly"
  | "cold_start"
  | "authority"
  | "grant";

export interface VelocityEstimate {
  board: string;
  goal: MilestoneGoal;
  currentStars: number;
  currentForks: number;
  currentForkRatioPct: number;
  forkRatioHealthy: boolean;
  starsNeeded: number;
  matchedForksNeeded: number;
  recommendedDailyPace: number;
  rolloutDays: number;
  calculatorUrl: string;
}

export const BOARDS: readonly BoardBenchmark[] = [
  { slug: "python", label: "Python", dailyStarsMin: 70, dailyStarsMax: 125, weeklyStarsMin: 340, weeklyStarsMax: 650, recommendedForkPct: 9 },
  { slug: "typescript", label: "TypeScript", dailyStarsMin: 65, dailyStarsMax: 115, weeklyStarsMin: 310, weeklyStarsMax: 580, recommendedForkPct: 8 },
  { slug: "rust", label: "Rust", dailyStarsMin: 38, dailyStarsMax: 70, weeklyStarsMin: 190, weeklyStarsMax: 360, recommendedForkPct: 7 },
  { slug: "go", label: "Go", dailyStarsMin: 42, dailyStarsMax: 75, weeklyStarsMin: 210, weeklyStarsMax: 390, recommendedForkPct: 9 },
  { slug: "ai-mcp", label: "AI / MCP", dailyStarsMin: 65, dailyStarsMax: 140, weeklyStarsMin: 350, weeklyStarsMax: 700, recommendedForkPct: 10 },
  { slug: "cli", label: "CLI / DevTools", dailyStarsMin: 38, dailyStarsMax: 80, weeklyStarsMin: 185, weeklyStarsMax: 410, recommendedForkPct: 8 },
];

export function estimateVelocity(params: {
  lang?: string;
  stars?: number;
  forks?: number;
  days?: number;
  goal?: MilestoneGoal;
}): VelocityEstimate {
  const slug = (params.lang || "python").trim().toLowerCase();
  const board = BOARDS.find((b) => b.slug === slug) || BOARDS[0];
  const currentStars = Math.max(0, Math.floor(params.stars ?? 0));
  const currentForks = Math.max(0, Math.floor(params.forks ?? 0));
  const rolloutDays = Math.min(30, Math.max(3, Math.floor(params.days ?? 7)));
  const goal: MilestoneGoal = params.goal || "trending_daily";

  let starsNeeded = 290;
  if (goal === "trending_daily") {
    starsNeeded = Math.round(((board.dailyStarsMin + board.dailyStarsMax) / 2) * Math.min(rolloutDays, 5));
  } else if (goal === "trending_weekly") {
    starsNeeded = Math.round((board.weeklyStarsMin + board.weeklyStarsMax) / 2);
  } else if (goal === "cold_start") {
    starsNeeded = Math.max(60, 120 - currentStars);
  } else if (goal === "authority") {
    starsNeeded = Math.max(115, 1050 - currentStars);
  } else if (goal === "grant") {
    starsNeeded = Math.max(290, 5050 - currentStars);
  }

  const currentForkRatioPct = currentStars > 0 ? Number(((currentForks / currentStars) * 100).toFixed(1)) : 0;
  const forkRatioHealthy = currentStars < 30 || currentForkRatioPct >= 6;
  const targetTotalStars = currentStars + starsNeeded;
  const healthyForkTarget = Math.ceil(targetTotalStars * (board.recommendedForkPct / 100));
  const matchedForksNeeded = Math.max(5, Math.min(500, Math.max(0, healthyForkTarget - currentForks)));
  const recommendedDailyPace = Math.max(1, Math.round(starsNeeded / rolloutDays));

  return {
    board: board.label,
    goal,
    currentStars,
    currentForks,
    currentForkRatioPct,
    forkRatioHealthy,
    starsNeeded,
    matchedForksNeeded,
    recommendedDailyPace,
    rolloutDays,
    calculatorUrl: `https://gitstar.dev/tools/trending-calculator?lang=${encodeURIComponent(board.slug)}&goal=${encodeURIComponent(goal)}`,
  };
}
