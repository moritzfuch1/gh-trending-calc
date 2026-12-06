import argparse
import json
from . import estimate_velocity, list_boards

def main() -> None:
    parser = argparse.ArgumentParser(prog="gh-trending-calc")
    parser.add_argument("--lang", default="python")
    parser.add_argument("--stars", type=int, default=0)
    parser.add_argument("--forks", type=int, default=0)
    parser.add_argument("--days", type=int, default=7)
    parser.add_argument("--goal", default="trending_daily")
    parser.add_argument("--boards", action="store_true")
    args = parser.parse_args()
    if args.boards:
        print(json.dumps({"source": "https://gitstar.dev/trending", "boards": list_boards()}, indent=2))
        return
    print(json.dumps(estimate_velocity(args.lang, args.stars, args.forks, args.days, args.goal), indent=2))

if __name__ == "__main__":
    main()
