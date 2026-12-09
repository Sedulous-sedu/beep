from app import app
from jobfeed.feed import search


def test_search_normalizes_filters_and_keeps_first_duplicate():
    jobs = [
        {"company": " A", "title": "Data Analyst", "city": "Bangalore",
         "experience": "1-3 years", "posted_on": "2026-11-01"},
        {"company": "a", "title": "DATA ANALYST", "city": "Bengaluru",
         "experience": "Fresher", "posted_on": "2026-11-30"},
        {"company": "B", "title": "Analyst", "city": "Bengaluru",
         "experience": "0-2 yrs", "posted_on": "2026-11-02"},
        {"company": "C", "title": "Lead Analyst", "city": "Bengaluru",
         "experience": "5+ years", "posted_on": "2026-11-03"},
        {"company": "D", "title": "Analyst", "city": "Pune",
         "experience": "Fresher", "posted_on": "2026-11-04"},
    ]

    results = search(jobs, city=" BANGALORE ", role_contains="aNaLySt")
    assert [job["company"] for job in results] == ["B", " A"]
    assert all(job["city"] == "Bengaluru" for job in results)
    assert jobs[0]["city"] == "Bangalore"
    assert search(jobs, fresher_only=False)[1]["company"] == "C"


def test_jobs_endpoint_filters_the_bundled_data():
    client = app.test_client()
    response = client.get("/jobs?city=Pune&q=analyst")
    assert response.status_code == 200
    jobs = response.get_json()
    assert jobs
    assert all(job["city"] == "Pune" and "analyst" in job["title"].lower() for job in jobs)
    dates = [job["posted_on"] for job in jobs]
    assert dates == sorted(dates, reverse=True)
    assert len(client.get("/jobs?fresher_only=false").get_json()) > len(
        client.get("/jobs").get_json()
    )


def test_jobs_endpoint_handles_empty_results_and_invalid_boolean():
    client = app.test_client()
    empty = client.get("/jobs?city=Atlantis")
    assert (empty.status_code, empty.get_json()) == (200, [])
    invalid = client.get("/jobs?fresher_only=maybe")
    assert invalid.status_code == 400
    assert "error" in invalid.get_json()
