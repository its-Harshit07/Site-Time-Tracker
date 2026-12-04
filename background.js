(function () {
  "use strict";

  const KEY = "siteTimeTracker";
  const ACTIVE_KEY = "siteTimeTracker_active";
  const TIMEOUT_SEC = 60; // matches content.js idle window; bigger gap = not counted
  const RETAIN_DAYS = 30;

  function today() {
    return new Date().toLocaleDateString("en-CA");
  }

  function getData() {
    return new Promise((res) => chrome.storage.local.get(KEY, (r) => res(r[KEY] || {})));
  }

  function getActive() {
    return new Promise((res) =>
      chrome.storage.session.get(ACTIVE_KEY, (r) => res(r[ACTIVE_KEY] || {})));
  }

  function setActive(a) {
    return new Promise((res) => chrome.storage.session.set({ [ACTIVE_KEY]: a }, res));
  }

  chrome.runtime.onMessage.addListener((msg, sender) => {
    // Pages can't reach us (no externally_connectable, no web_accessible_resources);
    // still verify this sender is one of our own content scripts.
    if (!msg || msg.type !== "active") return;
    if (sender.id !== chrome.runtime.id || !sender.tab) return;
    const host = String(msg.host || "").slice(0, 253);
    if (!host || host === "unknown") return;

    (async () => {
      const now = Date.now();
      const active = await getActive();
      if (active.lastSeenAt) {
        const gap = Math.floor((now - active.lastSeenAt) / 1000);
        if (gap <= TIMEOUT_SEC) {
          const data = await getData();
          const t = today();
          if (!data[t]) data[t] = {};
          data[t][host] = (data[t][host] || 0) + gap;
          await chrome.storage.local.set({ [KEY]: data });
        }
      }
      active.lastSeenAt = now;
      active.currentHost = host;
      await setActive(active);
    })().catch(() => {});
  });

  // Fresh install/update or browser start: drop session state (so the
  // overnight gap is never credited) and prune records older than 30 days.
  async function resetAndPrune() {
    await chrome.storage.session.remove([ACTIVE_KEY]);
    const data = await getData();
    const cutoff = new Date(Date.now() - RETAIN_DAYS * 86400000).toLocaleDateString("en-CA");
    let changed = false;
    for (const day of Object.keys(data)) {
      if (day < cutoff) { delete data[day]; changed = true; }
    }
    if (changed) await chrome.storage.local.set({ [KEY]: data });
  }
  chrome.runtime.onInstalled.addListener(resetAndPrune);
  chrome.runtime.onStartup.addListener(resetAndPrune);
})();
