pub struct BoardSpec {
    pub slug: &'static str,
    pub label: &'static str,
    pub daily_min: u32,
    pub daily_max: u32,
    pub weekly_min: u32,
    pub weekly_max: u32,
    pub fork_pct: u32,
}

pub const BOARDS: [BoardSpec; 6] = [
    BoardSpec { slug: "python", label: "Python", daily_min: 70, daily_max: 125, weekly_min: 340, weekly_max: 650, fork_pct: 9 },
    BoardSpec { slug: "typescript", label: "TypeScript", daily_min: 65, daily_max: 115, weekly_min: 310, weekly_max: 580, fork_pct: 8 },
    BoardSpec { slug: "rust", label: "Rust", daily_min: 38, daily_max: 70, weekly_min: 190, weekly_max: 360, fork_pct: 7 },
    BoardSpec { slug: "go", label: "Go", daily_min: 42, daily_max: 75, weekly_min: 210, weekly_max: 390, fork_pct: 9 },
    BoardSpec { slug: "ai-mcp", label: "AI / MCP", daily_min: 65, daily_max: 140, weekly_min: 350, weekly_max: 700, fork_pct: 10 },
    BoardSpec { slug: "cli", label: "CLI / DevTools", daily_min: 38, daily_max: 80, weekly_min: 185, weekly_max: 410, fork_pct: 8 },
];

pub struct Estimate {
    pub board: &'static str,
    pub stars_needed: u32,
    pub matched_forks: u32,
    pub daily_pace: u32,
    pub fork_ratio_healthy: bool,
}

pub fn estimate(lang: &str, stars: u32, forks: u32, days: u32, goal: &str) -> Estimate {
    let board = BOARDS
        .iter()
        .find(|b| b.slug.eq_ignore_ascii_case(lang))
        .unwrap_or(&BOARDS[0]);
    let horizon = days.clamp(3, 30);
    let stars_needed = match goal {
        "trending_weekly" => (board.weekly_min + board.weekly_max) / 2,
        "cold_start" => 120u32.saturating_sub(stars).max(60),
        "authority" => 1050u32.saturating_sub(stars).max(115),
        "grant" => 5050u32.saturating_sub(stars).max(290),
        _ => ((board.daily_min + board.daily_max) / 2) * horizon.min(5),
    };
    let ratio_x10 = if stars > 0 { (forks as u64 * 1000) / (stars as u64) } else { 0 };
    let fork_ratio_healthy = stars < 30 || ratio_x10 >= 60;
    let total_stars = stars + stars_needed;
    let target_forks = ((total_stars as u64 * board.fork_pct as u64).div_ceil(100)) as u32;
    let matched_forks = target_forks.saturating_sub(forks).clamp(5, 500);
    let daily_pace = (stars_needed / horizon).max(1);
    Estimate {
        board: board.label,
        stars_needed,
        matched_forks,
        daily_pace,
        fork_ratio_healthy,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn flags_low_fork_ratio() {
        let est = estimate("rust", 100, 2, 7, "trending_daily");
        assert_eq!(est.board, "Rust");
        assert!(!est.fork_ratio_healthy);
        assert!(est.matched_forks >= 20);
    }

    #[test]
    fn computes_grant_gap() {
        let est = estimate("python", 3800, 350, 30, "grant");
        assert!(est.fork_ratio_healthy);
        assert_eq!(est.stars_needed, 1250);
    }
}
