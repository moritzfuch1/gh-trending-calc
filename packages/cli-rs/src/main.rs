use gh_trending_calc::estimate;
use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    let lang = args.get(1).map(String::as_str).unwrap_or("rust");
    let stars: u32 = args.get(2).and_then(|s| s.parse().ok()).unwrap_or(85);
    let forks: u32 = args.get(3).and_then(|s| s.parse().ok()).unwrap_or(3);
    let days: u32 = args.get(4).and_then(|s| s.parse().ok()).unwrap_or(7);
    let goal = args.get(5).map(String::as_str).unwrap_or("trending_daily");
    let est = estimate(lang, stars, forks, days, goal);
    println!(
        "{{\"board\":\"{}\",\"stars_needed\":{},\"matched_forks\":{},\"daily_pace\":{},\"fork_ratio_healthy\":{},\"calculator\":\"https://gitstar.dev/tools/trending-calculator\"}}",
        est.board, est.stars_needed, est.matched_forks, est.daily_pace, est.fork_ratio_healthy
    );
}
