from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

from jobfeed.feed import load, search

BASE_DIR = Path(__file__).resolve().parent
SITE_DIR = BASE_DIR / "site"
app = Flask(__name__, static_folder=SITE_DIR, static_url_path="")
JOBS = load(BASE_DIR / "data" / "jobs.json")


@app.get("/")
def index():
    return send_from_directory(SITE_DIR, "index.html")


@app.get("/data/jobs.json")
def jobs_json():
    return send_from_directory(BASE_DIR / "data", "jobs.json")


@app.get("/jobs")
def list_jobs():
    fresher_only = request.args.get("fresher_only", "true").strip().casefold()
    if fresher_only not in {"true", "false"}:
        return jsonify(error="fresher_only must be true or false"), 400

    return jsonify(
        search(
            JOBS,
            city=request.args.get("city"),
            role_contains=request.args.get("q"),
            fresher_only=fresher_only == "true",
        )
    )
