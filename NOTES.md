# Notes
- City alias lookup used the original casing, so "Bangalore" missed the Bengaluru mapping. It now folds case before alias lookup.
- Experience parsing took the last number in a range. "0-2 yrs" and "1-3 years" now yield 0 and 1.
- Dedupe compared raw strings. It now keys on trimmed, case-folded company and title and the canonical city.
- Discarded later duplicate rows from the feed. The first listing keeps its original URL and metadata.
- Added backend search and a Flask endpoint with freshers by default and newest-first results.
- The 325-row dataset stays in memory and each request scans it. The API returns all matches in one response.
