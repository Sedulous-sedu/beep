const CITY_ALIASES = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
  "navi mumbai": "Mumbai",
};

function toTitleCase(str) {
  return str
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function normalizeCity(city) {
  const c = String(city || "").trim();
  return CITY_ALIASES[c.toLowerCase()] || toTitleCase(c);
}

function minYears(experience) {
  const e = String(experience || "").toLowerCase();
  if (e.includes("fresher") || e.includes("intern")) {
    return 0;
  }
  const nums = e.match(/\d+/g);
  if (!nums || nums.length === 0) {
    return null;
  }
  return Math.min(...nums.map((n) => Number.parseInt(n, 10)));
}

function isFresher(job) {
  const y = minYears(job.experience);
  return y !== null && y <= 1;
}

function dedupe(jobs) {
  const seen = new Set();
  const out = [];
  for (const j of jobs) {
    const k = [
      String(j.company || "").trim().toLowerCase(),
      String(j.title || "").trim().toLowerCase(),
      normalizeCity(j.city).toLowerCase(),
    ].join("||");
    if (!seen.has(k)) {
      seen.add(k);
      out.push(j);
    }
  }
  return out;
}

function buildFresherFeed(jobs) {
  return dedupe(jobs)
    .filter(isFresher)
    .map((j) => ({
      ...j,
      city: normalizeCity(j.city),
    }))
    .sort((a, b) => String(b.posted_on || "").localeCompare(String(a.posted_on || "")));
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const state = {
  allJobs: [],
  selectedCity: "All",
  query: "",
};

const els = {
  searchInput: document.getElementById("search-input"),
  clearSearch: document.getElementById("clear-search"),
  cityFilters: document.getElementById("city-filters"),
  feedContainer: document.getElementById("feed-container"),
  resultCount: document.getElementById("result-count"),
};

function renderCities() {
  const cities = ["All", ...new Set(state.allJobs.map((j) => j.city)).values()].sort((a, b) => {
    if (a === "All") return -1;
    if (b === "All") return 1;
    return a.localeCompare(b);
  });

  els.cityFilters.replaceChildren();
  for (const city of cities) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "city-chip";
    btn.textContent = city === "All" ? "All cities" : city;
    btn.setAttribute("aria-pressed", String(state.selectedCity === city));
    btn.addEventListener("click", () => {
      state.selectedCity = city;
      renderCities();
      renderFeed();
    });
    els.cityFilters.appendChild(btn);
  }
}

function renderFeed() {
  const q = state.query.trim().toLowerCase();
  const filtered = state.allJobs.filter((job) => {
    const cityMatch = state.selectedCity === "All" || job.city === state.selectedCity;
    if (!cityMatch) return false;
    if (!q) return true;
    return (
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q)
    );
  });

  els.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "role" : "roles"}`;
  els.clearSearch.hidden = state.query.length === 0;

  if (filtered.length === 0) {
    const box = document.createElement("div");
    box.className = "state-box";
    const msg = document.createElement("p");
    const cityLabel = state.selectedCity === "All" ? "any city" : state.selectedCity;
    msg.textContent = q
      ? `No fresher roles matching "${state.query.trim()}" in ${cityLabel}.`
      : `No fresher roles found in ${cityLabel}.`;
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "reset-btn";
    reset.textContent = "Reset filters";
    reset.addEventListener("click", () => {
      state.selectedCity = "All";
      state.query = "";
      els.searchInput.value = "";
      renderCities();
      renderFeed();
    });
    box.append(msg, reset);
    els.feedContainer.replaceChildren(box);
    return;
  }

  const list = document.createElement("ul");
  list.className = "job-list";

  for (const job of filtered) {
    const li = document.createElement("li");
    li.className = "job-item";

    const top = document.createElement("div");
    top.className = "job-top";

    const link = document.createElement("a");
    link.className = "job-title";
    link.href = job.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = job.title;

    const badge = document.createElement("span");
    badge.className = "exp-badge";
    badge.textContent = job.experience;

    top.append(link, badge);

    const meta = document.createElement("div");
    meta.className = "job-meta";

    const left = document.createElement("div");
    left.className = "job-company-city";

    const company = document.createElement("span");
    company.className = "company";
    company.textContent = job.company;

    const city = document.createElement("span");
    city.textContent = job.city;

    left.append(company, city);

    const posted = document.createElement("time");
    posted.className = "posted";
    posted.dateTime = job.posted_on;
    posted.textContent = formatDate(job.posted_on);

    meta.append(left, posted);
    li.append(top, meta);
    list.appendChild(li);
  }

  els.feedContainer.replaceChildren(list);
}

async function init() {
  els.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderFeed();
  });

  els.clearSearch.addEventListener("click", () => {
    state.query = "";
    els.searchInput.value = "";
    els.searchInput.focus();
    renderFeed();
  });

  try {
    const res = await fetch("./data/jobs.json");
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const raw = await res.json();
    state.allJobs = buildFresherFeed(raw);
    renderCities();
    renderFeed();
  } catch (err) {
    els.resultCount.textContent = "Unavailable";
    const box = document.createElement("div");
    box.className = "state-box";
    const msg = document.createElement("p");
    msg.textContent = `Could not load data/jobs.json (${err.message}). Serve this folder over HTTP to view the feed.`;
    box.appendChild(msg);
    els.feedContainer.replaceChildren(box);
  }
}

init();
