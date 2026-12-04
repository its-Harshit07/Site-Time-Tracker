(function () {
  "use strict";

  // Sends a heartbeat (host only — never any page content, keys, or values)
  // every 2s, but only while the tab is visible and the user was active within
  // the last 60s. No per-event data, no timestamps of individual keys.
  var ACTIVE_WINDOW_MS = 60000;
  var FLUSH_INTERVAL_MS = 2000;
  var lastActivity = Date.now();
  var lastFlush = Date.now();

  function heartbeat() {
    var now = Date.now();
    var secs = Math.floor((now - lastFlush) / 1000);
    lastFlush = now;
    if (secs < 1) return;
    if (document.visibilityState !== "visible") return;
    if (now - lastActivity > ACTIVE_WINDOW_MS) return; // idle: stop counting
    try {
      chrome.runtime.sendMessage({ type: "active", host: location.hostname });
    } catch (e) { /* tab closing */ }
  }

  ["mousemove", "keydown", "click", "scroll", "touchstart", "input", "wheel"]
    .forEach(function (ev) {
      document.addEventListener(ev, function () { lastActivity = Date.now(); }, { passive: true });
    });

  var timer = setInterval(heartbeat, FLUSH_INTERVAL_MS);
  window.addEventListener("pagehide", function () { clearInterval(timer); heartbeat(); });
})();
