(function () {
  "use strict";

  const KEY = "siteTimeTracker";

  function formatTime(sec) {
    if (sec < 60) return sec + "s";
    const m = Math.floor(sec / 60);
    if (m < 60) return m + "m";
    return Math.floor(m / 60) + "h " + (m % 60) + "m";
  }

  // Build a div with a text node — safe for storage-derived values.
  function div(cls, text) {
    const e = document.createElement("div");
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function siteCard(site, sec) {
    const card = div("stat-card");
    card.appendChild(div("site-icon", site.charAt(0).toUpperCase()));
    const info = div("site-info");
    info.appendChild(div("site-name", site));
    card.appendChild(info);
    card.appendChild(div("time-badge", formatTime(sec)));
    return card;
  }

  function emptyState() {
    const box = div("empty-state");
    box.appendChild(div(null, "No browsing data yet"));
    const small = document.createElement("small");
    small.textContent = "Open websites and browse to see time tracked here";
    box.appendChild(small);
    return box;
  }

  function renderToday() {
    const box = document.getElementById("stats-container");
    box.innerHTML = "";
    document.getElementById("total-time").textContent = "Total: 0m today";

    chrome.storage.local.get(KEY, (result) => {
      const data = (result[KEY] && result[KEY][new Date().toLocaleDateString("en-CA")]) || {};
      const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
      if (!entries.length) {
        box.appendChild(emptyState());
        return;
      }
      let total = 0;
      entries.forEach(([site, sec]) => {
        total += sec;
        box.appendChild(siteCard(site, sec));
      });
      document.getElementById("total-time").textContent = "Total: " + formatTime(total) + " today";
    });
  }

  function renderWeek(maybeData) {
    const box = document.getElementById("stats-container");
    box.innerHTML = "";
    const finish = (realData) => {
      const grid = div("week-grid");
      const now = new Date();

      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const ds = d.toLocaleDateString("en-CA");
        const dayData = realData[ds] || {};
        const total = Object.values(dayData).reduce((a, b) => a + b, 0);
        const top = Object.entries(dayData).sort((a, b) => b[1] - a[1])[0];

        const card = div("week-day" + (total > 0 ? " clickable" : ""));
        card.appendChild(div("week-day-name", d.toLocaleDateString("en-US", { weekday: "short" })));
        card.appendChild(div("week-day-date", ds));
        card.appendChild(div("week-total", formatTime(total)));
        card.appendChild(div("week-minutes", top ? top[0] : "—"));
        if (total > 0) card.addEventListener("click", () => renderDayDetail(ds, realData));
        grid.appendChild(card);
      }
      box.appendChild(grid);
    };

    if (maybeData) finish(maybeData);
    else chrome.storage.local.get(KEY, (result) => finish(result[KEY] || {}));
  }

  function renderDayDetail(dateStr, cachedData) {
    const box = document.getElementById("stats-container");
    box.innerHTML = "";
    const dayData = ((cachedData || {})[dateStr]) || {};
    const entries = Object.entries(dayData).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((a, [, s]) => a + s, 0);

    const d = new Date(dateStr + "T00:00:00");
    const header = div("day-detail-header");
    const back = document.createElement("button");
    back.id = "back-to-week";
    back.className = "back-btn";
    back.textContent = "← All Days";
    back.addEventListener("click", () => {
      chrome.storage.local.get(KEY, (result) => renderWeek(result[KEY] || {}));
    });
    header.appendChild(back);
    header.appendChild(div("day-title", d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })));
    box.appendChild(header);

    box.appendChild(div("day-total", "Total: " + formatTime(total)));

    if (!entries.length) {
      box.appendChild(emptyState());
    } else {
      entries.forEach(([site, sec]) => box.appendChild(siteCard(site, sec)));
    }
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (btn.dataset.range === "today") {
        renderToday();
      } else {
        chrome.storage.local.get(KEY, (result) => renderWeek(result[KEY] || {}));
      }
    });
  });

  document.getElementById("clear-btn").addEventListener("click", () => {
    if (confirm("Clear all browsing time data?")) {
      chrome.storage.local.remove(KEY, renderToday);
    }
  });

  renderToday();
})();
