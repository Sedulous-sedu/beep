# Notes
- City alias lookup used the original casing, so "Bangalore" missed the Bengaluru mapping. It now folds case before alias lookup.
- Experience parsing took the last number in a range. "0-2 yrs" and "1-3 years" now yield 0 and 1.
- Dedupe compared raw strings. It now keys on trimmed, case-folded company and title and the canonical city.
- Discarded later duplicate rows from the feed. The first listing keeps its original URL and metadata.
- Built a mobile-first frontend (`index.html`, `styles.css`, `app.js`) that cleans `data/jobs.json`, sorts newest-first, and filters by city and search query.
- Avoided a JS framework/build step in favor of zero-build static files that deploy directly to Vercel/GitHub Pages.
