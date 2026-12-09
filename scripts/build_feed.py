"""Generate the static JSON feed for site/ from data/jobs.json."""
import json
from pathlib import Path

from jobfeed.feed import fresher_feed, load

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_INPUT = ROOT_DIR / "data" / "jobs.json"
DEFAULT_OUTPUT = ROOT_DIR / "site" / "feed.json"


def build_feed(input_path=DEFAULT_INPUT, output_path=DEFAULT_OUTPUT):
    """Load raw jobs, clean/filter via fresher_feed(), sort newest first, and write JSON."""
    jobs = load(input_path)
    cleaned = sorted(
        fresher_feed(jobs),
        key=lambda job: job.get("posted_on") or "",
        reverse=True,
    )
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(cleaned, f, indent=2, ensure_ascii=False)
        f.write("\n")
    return cleaned


if __name__ == "__main__":
    result = build_feed()
    print(f"Wrote {len(result)} fresher jobs to {DEFAULT_OUTPUT.relative_to(ROOT_DIR)}")
