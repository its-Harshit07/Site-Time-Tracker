# Site Time Tracker

A lightweight browser extension that tracks how much time you actively spend on each website — for today and the past 7 days.

## What it does

- Counts time only while you are **actually using** a page (mouse, keyboard, scroll, click, touch within the last 60 seconds and the tab is visible).
- Open-and-forget tabs, sleep, and idle time do **not** count.
- Dashboard in the extension popup:
  - **Today** — top sites with their active minutes.
  - **Past 7 days** — one card per day; click a day to see its site-by-site breakdown.
- Data is kept **only on your machine** (`chrome.storage.local`). Nothing is sent anywhere, ever. Records older than 30 days are pruned automatically.

## Privacy

See [privacy.md](privacy.md). No network requests, no analytics, no sync, no incognito use.

## Install (unpacked / developer mode)

### Edge
1. Download this repo as a ZIP (green **Code → Download ZIP** button).
2. Unzip it.
3. Open `edge://extensions`, enable **Developer mode** (top right).
4. **Load unpacked** → select the unzipped folder.

### Opera
1. `opera://extensions` → enable developer mode if available → **Load unpacked** → select the folder.

### Firefox
1. `about:debugging` → **This Firefox** → **Load Temporary Add-on…**
2. Select `manifest.json` inside the unzipped folder.
3. Note: Firefox treats it as a temporary add-on (unloads on browser close) unless the file is packaged and signed. For permanent use see [Add-ons.mozilla.com/developer](https://addons.mozilla.org/developer/).

## Use

1. Browse normally — click, type, scroll on the site you want to count.
2. Open the extension popup (icon in your toolbar).
3. After 30+ seconds of real interaction you will see the site appear under **Today** with its active time.

## Development

No build step, no dependencies, no framework — 5 plain files plus icons. Open the folder in any editor and edit.

| File | Role |
|---|---|
| `manifest.json` | MV3 manifest: permissions, content script, service worker, popup |
| `content.js` | Injected into every page. Watches input events and sends a heartbeat only when the user is active |
| `background.js` | Service worker. Receives heartbeats, credits elapsed time per hostname, prunes old data |
| `popup.html` / `popup.js` / `popup.css` | The dashboard popup |
| `icons/icon16…512.png` | Extension icons (16–512px; 300px and 512px also serve as store listing images) |
