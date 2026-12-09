# Job Feed Search API

Backend submission for Beep's engineering task. The API searches 325 fictional job records using the same Python feed logic as the original tests.

## Run locally

```sh
python -m pip install -r requirements.txt pytest
python -m pytest -q
python -m flask --app app run
```

```sh
curl "http://127.0.0.1:5000/jobs?city=Pune&q=analyst"
```

## GET /jobs

| Parameter | Default | Behavior |
| --- | --- | --- |
| `city` | All cities | Exact city match after trimming, case normalization, and alias resolution |
| `q` | All titles | Case-insensitive substring of the job title |
| `fresher_only` | `true` | Show jobs accepting zero or one year of experience. Pass `false` to include all experience levels |

Returns a JSON array ordered by `posted_on` from newest to oldest. Date ties retain input order. A query with zero matches returns `200 []`. An invalid `fresher_only` returns `400` with a JSON error.

Duplicates are identified by company, title, and normalized city. The first copy supplies the original metadata and URL. The API loads the bundled JSON once at startup and scans it on each request.
