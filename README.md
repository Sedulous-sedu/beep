# Beep Fresher Job Feed

Frontend track for Beep’s engineering task. Browse fictional fresher roles, filter by city, and search by job title or company. Results appear newest first.

## Run locally

```sh
python -m scripts.build_feed
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). Try selecting **Pune** and searching for **analyst**. The bundled data returns one role, **Data Analyst at Acme Labs**.

## Data and tests

The build script applies the repaired Python feed rules to `data/jobs.json` and writes `site/feed.json`. Regenerate and commit that file when the source data or feed rules change. The browser filters this snapshot, so the deployed page needs only the files in `site/`.

```sh
python -m pip install -r requirements.txt pytest
python -m pytest -q
```

The existing Flask route can also serve the frontend locally with `python -m flask --app app run`. The test suite still exercises the original feed and API.

See [NOTES.md](NOTES.md) for the bug fixes and scope decisions.
