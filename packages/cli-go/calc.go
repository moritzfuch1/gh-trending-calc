package trendingcalc

import "math"

type BoardSpec struct {
	Slug      string
	Label     string
	DailyMin  int
	DailyMax  int
	WeeklyMin int
	WeeklyMax int
	ForkPct   int
}

type Estimate struct {
	Board            string
	StarsNeeded      int
	MatchedForks     int
	DailyPace        int
	ForkRatioHealthy bool
	CalculatorURL    string
}

var Boards = []BoardSpec{
	{Slug: "python", Label: "Python", DailyMin: 70, DailyMax: 125, WeeklyMin: 340, WeeklyMax: 650, ForkPct: 9},
	{Slug: "typescript", Label: "TypeScript", DailyMin: 65, DailyMax: 115, WeeklyMin: 310, WeeklyMax: 580, ForkPct: 8},
	{Slug: "rust", Label: "Rust", DailyMin: 38, DailyMax: 70, WeeklyMin: 190, WeeklyMax: 360, ForkPct: 7},
	{Slug: "go", Label: "Go", DailyMin: 42, DailyMax: 75, WeeklyMin: 210, WeeklyMax: 390, ForkPct: 9},
	{Slug: "ai-mcp", Label: "AI / MCP", DailyMin: 65, DailyMax: 140, WeeklyMin: 350, WeeklyMax: 700, ForkPct: 10},
	{Slug: "cli", Label: "CLI / DevTools", DailyMin: 38, DailyMax: 80, WeeklyMin: 185, WeeklyMax: 410, ForkPct: 8},
}

func EstimateVelocity(lang string, stars, forks, days int, goal string) Estimate {
	board := Boards[0]
	for _, b := range Boards {
		if b.Slug == lang {
			board = b
			break
		}
	}
	if days < 3 {
		days = 3
	}
	if days > 30 {
		days = 30
	}
	needed := 290
	switch goal {
	case "trending_weekly":
		needed = (board.WeeklyMin + board.WeeklyMax) / 2
	case "cold_start":
		needed = max(60, 120-stars)
	case "authority":
		needed = max(115, 1050-stars)
	case "grant":
		needed = max(290, 5050-stars)
	default:
		capDays := min(days, 5)
		needed = ((board.DailyMin + board.DailyMax) / 2) * capDays
	}
	healthy := stars < 30 || (float64(forks)/float64(stars))*100.0 >= 6.0
	targetForks := int(math.Ceil(float64(stars+needed) * float64(board.ForkPct) / 100.0))
	matched := max(5, min(500, max(0, targetForks-forks)))
	pace := max(1, needed/days)
	return Estimate{
		Board:            board.Label,
		StarsNeeded:      needed,
		MatchedForks:     matched,
		DailyPace:        pace,
		ForkRatioHealthy: healthy,
		CalculatorURL:    "https://gitstar.dev/tools/trending-calculator?lang=" + board.Slug,
	}
}
