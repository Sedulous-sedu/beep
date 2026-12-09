const state = {
  jobs: [],
  city: "",
  query: "",
};

const els = {
  searchInput: document.getElementById("search-input"),
  cityFilter: document.getElementById("city-filter"),
  resetBtn: document.getElementById("reset-filters"),
  resultCount: document.getElementById("result-count"),
  feedContainer: document.getElementById("feed-container"),
};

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

function populateCities(jobs) {
  const cities = [...new Set(jobs.map((job) => job.city))].sort((a, b) =>
    a.localeCompare(b)
  );
  els.cityFilter.replaceChildren();

  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "All cities";
  els.cityFilter.appendChild(allOption);

  for (const city of cities) {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = city;
    els.cityFilter.appendChild(option);
  }
  els.cityFilter.value = state.city;
}

function resetFilters() {
  state.city = "";
  state.query = "";
  els.cityFilter.value = "";
  els.searchInput.value = "";
  renderFeed();
}

function renderEmptyState() {
  const box = document.createElement("div");
  box.className = "state-box";
  box.setAttribute("role", "status");

  const msg = document.createElement("p");
  const trimmed = state.query.trim();
  const cityLabel = state.city || "all cities";
  msg.textContent = trimmed
    ? `No fresher roles matching "${trimmed}" in ${cityLabel}.`
    : `No fresher roles found in ${cityLabel}.`;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "reset-btn";
  btn.textContent = "Reset filters";
  btn.addEventListener("click", () => {
    resetFilters();
    els.searchInput.focus();
  });

  box.append(msg, btn);
  els.feedContainer.replaceChildren(box);
}

function renderFeed() {
  const q = state.query.trim().toLowerCase();
  const hasActiveFilters = Boolean(state.city || q);
  els.resetBtn.hidden = !hasActiveFilters;

  const filtered = state.jobs.filter((job) => {
    if (state.city && job.city !== state.city) {
      return false;
    }
    return job.title.toLowerCase().includes(q) || job.company.toLowerCase().includes(q);
  });

  els.resultCount.textContent = `${filtered.length} ${
    filtered.length === 1 ? "role" : "roles"
  }`;

  if (filtered.length === 0) {
    renderEmptyState();
    return;
  }

  const list = document.createElement("ul");
  list.className = "job-list";

  for (const job of filtered) {
    const li = document.createElement("li");
    li.className = "job-item";

    const top = document.createElement("div");
    top.className = "job-top";

    const title = document.createElement("h2");
    title.className = "job-title";
    title.textContent = job.title;

    const badge = document.createElement("span");
    badge.className = "exp-badge";
    badge.textContent = job.experience;

    top.append(title, badge);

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
    posted.dateTime = job.posted_on || "";
    posted.textContent = formatDate(job.posted_on);

    meta.append(left, posted);
    li.append(top, meta);
    list.appendChild(li);
  }

  els.feedContainer.replaceChildren(list);
}

function renderError(message) {
  els.resultCount.textContent = "Unavailable";
  const box = document.createElement("div");
  box.className = "state-box";
  box.setAttribute("role", "alert");

  const msg = document.createElement("p");
  msg.textContent = `Could not load job feed (${message}).`;

  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "retry-btn";
  retry.textContent = "Retry";
  retry.addEventListener("click", loadFeed);

  box.append(msg, retry);
  els.feedContainer.replaceChildren(box);
}

async function loadFeed() {
  els.searchInput.disabled = true;
  els.cityFilter.disabled = true;
  els.resultCount.textContent = "Loading roles…";
  const loading = document.createElement("div");
  loading.className = "state-box";
  loading.setAttribute("role", "status");
  loading.textContent = "Loading fresher jobs…";
  els.feedContainer.replaceChildren(loading);

  try {
    const response = await fetch("./feed.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Invalid feed format");
    }
    state.jobs = data;
    populateCities(state.jobs);
    renderFeed();
    els.searchInput.disabled = false;
    els.cityFilter.disabled = false;
  } catch (err) {
    renderError(err instanceof Error ? err.message : "Network error");
  }
}

els.searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderFeed();
});

els.cityFilter.addEventListener("change", (event) => {
  state.city = event.target.value;
  renderFeed();
});

els.resetBtn.addEventListener("click", () => {
  resetFilters();
  els.searchInput.focus();
});

loadFeed();
