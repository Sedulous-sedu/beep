from pathlib import Path

from flask import Flask, jsonify, request

from jobfeed.feed import load, search

app = Flask(__name__)
JOBS = load(Path(__file__).resolve().parent / "data" / "jobs.json")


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
