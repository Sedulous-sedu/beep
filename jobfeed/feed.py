"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import json
import re

CITY_ALIASES = {"bangalore": "Bengaluru", "gurgaon": "Gurugram", "delhi": "New Delhi", "navi mumbai": "Mumbai"}

def load(path="data/jobs.json"):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def normalize_city(city):
    c = city.strip()
    return CITY_ALIASES.get(c.casefold(), c.title())

def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = experience.lower()
    if "fresher" in e or "intern" in e:
        return 0
    return min(map(int, re.findall(r"\d+", e)), default=None)

def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job["experience"])
    return y is not None and y <= 1

def dedupe(jobs):
    """Remove the same post listed twice (same company + title + city)."""
    seen, out = set(), []
    for j in jobs:
        k = (
            j["company"].strip().casefold(),
            j["title"].strip().casefold(),
            normalize_city(j["city"]).casefold(),
        )
        if k not in seen:
            seen.add(k)
            out.append(j)
    return out

def fresher_feed(jobs):
    return [dict(j, city=normalize_city(j["city"])) for j in dedupe(jobs) if is_fresher(j)]


def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Return matching jobs newest first, keeping input order on date ties."""
    city_filter = normalize_city(city) if city is not None else ""
    role_filter = role_contains.strip().casefold() if role_contains is not None else ""
    feed = (
        fresher_feed(jobs)
        if fresher_only
        else [dict(job, city=normalize_city(job["city"])) for job in dedupe(jobs)]
    )
    matches = (
        job
        for job in feed
        if (not city_filter or job["city"] == city_filter)
        and role_filter in job["title"].casefold()
    )
    return sorted(matches, key=lambda job: job.get("posted_on") or "", reverse=True)
