package trendingcalc

import "testing"

func TestEstimateVelocity(t *testing.T) {
	est := EstimateVelocity("go", 100, 2, 7, "trending_daily")
	if est.Board != "Go" || est.ForkRatioHealthy {
		t.Fatalf("unexpected estimate: %+v", est)
	}
	grant := EstimateVelocity("python", 3800, 350, 30, "grant")
	if grant.StarsNeeded != 1250 || !grant.ForkRatioHealthy {
		t.Fatalf("unexpected grant estimate: %+v", grant)
	}
}
