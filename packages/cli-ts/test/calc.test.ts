import { describe, expect, test } from "bun:test";
import { BOARDS, estimateVelocity } from "../src/calc";

describe("gh-trending-calc", () => {
  test("flags unhealthy fork ratio below 6% and suggests matched forks", () => {
    const res = estimateVelocity({ lang: "rust", stars: 100, forks: 2, days: 7, goal: "trending_daily" });
    expect(res.board).toBe("Rust");
    expect(res.forkRatioHealthy).toBe(false);
    expect(res.currentForkRatioPct).toBe(2);
    expect(res.matchedForksNeeded).toBeGreaterThanOrEqual(20);
    expect(res.calculatorUrl).toContain("https://gitstar.dev/tools/trending-calculator");
  });

  test("computes 5000-star OSS grant gap accurately", () => {
    const res = estimateVelocity({ lang: "python", stars: 3800, forks: 350, days: 30, goal: "grant" });
    expect(res.forkRatioHealthy).toBe(true);
    expect(res.starsNeeded).toBe(1250);
    expect(res.recommendedDailyPace).toBe(42);
    expect(BOARDS.length).toBe(6);
  });
});
