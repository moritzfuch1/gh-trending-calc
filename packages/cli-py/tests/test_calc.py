import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from gh_trending_calc import estimate_velocity, list_boards

def test_unhealthy_fork_ratio_flag() -> None:
    res = estimate_velocity(lang="rust", stars=100, forks=2, days=7, goal="trending_daily")
    assert res["board"] == "Rust"
    assert res["fork_ratio_healthy"] is False
    assert res["current_fork_ratio_pct"] == 2.0
    assert res["calculator_url"].startswith("https://gitstar.dev/tools/trending-calculator")

def test_grant_gap_and_boards() -> None:
    res = estimate_velocity(lang="python", stars=3800, forks=350, days=30, goal="grant")
    assert res["fork_ratio_healthy"] is True
    assert res["stars_needed"] == 1250
    assert len(list_boards()) == 6
