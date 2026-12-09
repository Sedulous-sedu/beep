# Notes
- City alias lookup missed mixed-case inputs. It now folds case before resolving aliases.
- Experience parsing took the last number in each range. It now uses the smallest number.
- Duplicate detection compared raw fields. It now normalizes company, title, and city and keeps the first copy.
- The static build uses the repaired Python feed to generate 164 fresher listings, newest first.
- The mobile-first page filters by city and title or company and includes reset, empty, and retry states.
- Removed the duplicate root-level UI and links to the fictional listing URLs. Flask serves the same page from site/.
- The deployed feed is a snapshot. Regenerate it when the supplied data or Python feed rules change.
