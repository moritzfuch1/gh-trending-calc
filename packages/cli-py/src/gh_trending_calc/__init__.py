from dataclasses import asdict, dataclass
import math

@dataclass(frozen=True)
class BoardSpec:
    slug: str
    label: str
    daily_min: int
    daily_max: int
    weekly_min: int
    weekly_max: int
    fork_pct: int

BOARDS: tuple[BoardSpec, ...] = (
    BoardSpec("python", "Python", 70, 125, 340, 650, 9),
    BoardSpec("typescript", "TypeScript", 65, 115, 310, 580, 8),
    BoardSpec("rust", "Rust", 38, 70, 190, 360, 7),
    BoardSpec("go", "Go", 42, 75, 210, 390, 9),
    BoardSpec("ai-mcp", "AI / MCP", 65, 140, 350, 700, 10),
    BoardSpec("cli", "CLI / DevTools", 38, 80, 185, 410, 8),
)

def estimate_velocity(
    lang: str = "python",
    stars: int = 0,
    forks: int = 0,
    days: int = 7,
    goal: str = "trending_daily",
) -> dict:
    slug = (lang or "python").strip().lower()
    board = next((b for b in BOARDS if b.slug == slug), BOARDS[0])
    cur_stars = max(0, int(stars))
    cur_forks = max(0, int(forks))
    horizon = min(30, max(3, int(days)))
    if goal == "trending_daily":
        needed = round(((board.daily_min + board.daily_max) / 2.0) * min(horizon, 5))
    elif goal == "trending_weekly":
        needed = round((board.weekly_min + board.weekly_max) / 2.0)
    elif goal == "cold_start":
        needed = max(60, 120 - cur_stars)
    elif goal == "authority":
        needed = max(115, 1050 - cur_stars)
    elif goal == "grant":
        needed = max(290, 5050 - cur_stars)
    else:
        needed = 290
    cur_ratio = round((cur_forks / cur_stars) * 100.0, 1) if cur_stars > 0 else 0.0
    healthy = cur_stars < 30 or cur_ratio >= 6.0
    target_forks = math.ceil((cur_stars + needed) * (board.fork_pct / 100.0))
    matched_forks = max(5, min(500, max(0, target_forks - cur_forks)))
    daily_pace = max(1, round(needed / horizon))
    return {
        "board": board.label,
        "goal": goal,
        "current_stars": cur_stars,
        "current_forks": cur_forks,
        "current_fork_ratio_pct": cur_ratio,
        "fork_ratio_healthy": healthy,
        "stars_needed": needed,
        "matched_forks_needed": matched_forks,
        "recommended_daily_pace": daily_pace,
        "rollout_days": horizon,
        "calculator_url": f"https://gitstar.dev/tools/trending-calculator?lang={board.slug}&goal={goal}",
    }

def list_boards() -> list[dict]:
    return [asdict(b) for b in BOARDS]
