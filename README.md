# Fab Saver

[![version](https://img.shields.io/badge/version-1.1.19-blue)](https://github.com/yanhuifair/chrome-plugin-fab-saver)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

![Fab Saver panel on a Fab seller page](assets/panel.jpg)

**Fab Saver** is a Chrome extension (Manifest V3) that adds **every free listing of a Fab seller** to your Fab library in bulk. Built for **Quixel Megascans (~23,000 assets, free since Nov 2026)**, with an optional all-free-catalogue mode.

[中文说明](README.zh-CN.md)

## Features

- **Free items only — including Limited-Time Free.** Search uses `is_free=1`, whose result set already includes Limited-Time Free listings (any license with a current effective price of 0). Each listing is re-checked on its detail page, accepting `price === 0`, `priceTier.price === 0`, `discountedPrice === 0`, or a 100% discount — so a temporarily-free item is claimed just like a permanently free one. Paid or unknown-price items are skipped and never sent an `add-to-library` request. The completion note reports how many Limited-Time Free items were added.
- **Rate-limit aware.** Fab allows roughly 100 adds/minute per account. The importer paces itself at 85/min by default, honors `Retry-After` on 429/403, backs off, and slows down instead of getting your account locked.
- **Auto-retries failures.** A failed add (network error, timeout, 429, or 5xx) is retried up to 3 times with exponential backoff, so transient glitches don't become permanent losses. Retrying respects the rate limit and can be interrupted with Pause/Reset.
- **Incremental + remembers imports.** Saved, already-owned and non-free-skipped assets are recorded locally (`fabMegHistory`), so later runs skip them without re-querying. After a completed run, **Start save** checks from the top for new listings and stops at the first page whose items are all already known — no full re-scan. Non-free skips are rechecked after 24 hours in case they become free; **↺** clears the record for a full rescan.
- **Daily limited-time check (on by default).** A background alarm runs once every 24 hours: it performs the same incremental head scan and rechecks up to 200 older items previously skipped as paid (oldest skipped first), catching listings that became free later. It reuses an open Fab tab or opens one in the background; Chrome must be running. It only starts after the initial full scan has completed, so installing it never triggers a surprise multi-hour import.
- **Manual retry + per-scan counters.** Failed items are kept in a list; a **Retry failed (N)** button in both the panel and popup retries them all on demand. **Saved** shows new items successfully added during the current scan (already-owned items are excluded), **Scanned** shows the current scan's total items, **Failed** shows pending failures, and the progress bar tracks the current scan's added count against the current scope's target. Scope and rate settings persist automatically.
- **Resumable.** Cursor position, pass state, counters and the processed-asset record are saved in `chrome.storage.local`. Reload the page or restart Chrome and it continues from where it stopped; pausing or hitting the per-run cap mid-page resumes on the same page with already-handled items skipped.
- **Runs in the background.** An inaudible audio keep-alive (on by default, toggleable in the toolbar popup) prevents Chrome from throttling the tab's timers, so you can switch to other tabs and the import keeps running at full speed. Closing Chrome stops the import; reopening the Fab tab resumes it.
- **Follows the site's language.** 13 locales; the panel language comes from Fab's `<html lang>` (not the browser UI language) and updates when you switch Fab's language.
- **Matches Fab's look.** Uses Epic Design System tokens (`--color-*`), Inter, 6px radii and the Fab accent blue. The extension icon is Fab's official favicon on a dark chip.

## Install

This extension is not published on the Chrome Web Store. Load it unpacked:

1. Open `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and select this project folder.
3. Sign in at [fab.com](https://www.fab.com), then reload the Fab tab.
4. A panel appears at the bottom right. Click **Start save**.

After you click **Start save**, feel free to switch to other tabs or windows. A silent audio keep-alive (inaudible) keeps the Fab tab marked as playing, so Chrome won't throttle the importer's timers and the import continues at full speed in the background. Just keep the Fab tab open and stay signed in.

## Usage

| Control | Meaning |
| --- | --- |
| Scope | `Quixel Megascans · 23,000` (default) or `All free Fab · 47,000` |
| Rate | Adds per minute, 20–100 (default 85) |
| Start / Pause | Start, resume from the saved cursor, check for new listings after a completed run, or pause after the current request |
| ↺ | Clear scan progress and import history, then start over (confirmation required) |
| Retry failed (N) | Re-attempt all failed items; disabled when there are none or while running |
| `–` / `+` | Collapse the panel to a 36px pill; drag the header to move it |
| `×` | Hide the in-page panel |
| Show panel on fab.com | Toggle in the toolbar popup; uncheck to hide the in-page panel (the popup stays available to bring it back) |
| Keep tab active in background | Toggle in the toolbar popup; turns the silent keep-alive audio on/off (on by default) |
| Daily limited-time check | Toggle in the toolbar popup; checks once a day for new/later-free listings (on by default) |

The extension toolbar popup shows the same counters and controls. If you hide the in-page panel, use the "Show panel on fab.com" toggle in the toolbar popup to restore it.

A full Megascans run takes about **4–4.5 hours** at 85/min. Nothing is downloaded — assets only go into your Fab library; download them later in Fab, Bridge or Unreal Engine.

## How it works

Everything runs in the logged-in fab.com page context. Only `https://www.fab.com` is contacted; no password or token is read or transmitted anywhere else.

| Request | Purpose |
| --- | --- |
| `GET /i/listings/search?is_free=1&sellers=<publisherId>&count=24&sort_by=…&cursor=…` | Walk the free catalogue (newest-first, then oldest-first to work around cursor pagination gaps) |
| `GET /i/users/me/listings-states?listing_ids=<up to 24>` | Skip listings you already own |
| `GET /i/listings/<uid>` | Read `licenses[].offerId`, accept only `price === 0` |
| `POST /i/listings/<uid>/add-to-library` (`offer_id` form field) | 204 = added |

CSRF comes from the `fab_csrftoken` cookie (`chrome.cookies` → `document.cookie` → `/i/csrf` fallback). `400/409/422` means already owned; `500` on an individual listing is skipped.

Processed items are also stored locally under `fabMegHistory:v1` (separate from the small UI state so the popup stays light). Only items absent from that record trigger ownership, detail or add requests, which is what makes repeated runs incremental.

The daily check is scheduled by `background.js` via `chrome.alarms` (every 24 hours, `fabMegDailyCheck` to disable). It prompts the content script to scan the head of the current scope and recheck up to 200 expired skipped items. It needs Chrome to be running and a signed-in Fab session; if no Fab tab is open, the worker creates one in the background.

Several Fab tabs may be open at once: an idle tab merges the processed-asset record written by a running tab, so a scan started later skips what the first run already handled. For clean counters, run the import in a single tab.

> These are undocumented internal endpoints. Fab can change them at any time. This project is not affiliated with or endorsed by Epic Games or Quixel. Use it at your own risk and respect the Fab terms of service.

## Languages

`en`, `zh_CN`, `zh_TW`, `ja`, `ko`, `fr`, `de`, `es`, `pt_BR`, `ru`, `it`, `pl`, `tr`.

The popup reads the locale detected by the content script from `storage.fabMegLocale`, so it follows the site too.

## Project layout

```text
manifest.json      MV3 manifest
background.js      daily alarm: wakes a Fab tab and triggers the check
content.js         scan / ownership check / add loop / rate limiting / persistence
panel.js           in-page panel UI (rendering only)
popup.html/js      toolbar popup
i18n.js            generated runtime dictionary (do not edit by hand)
build-locales.py   single source of truth for all strings; regenerates _locales/ and i18n.js
_locales/          manifest name/description translations
icons/             Fab favicon based icons
```

## Development

Edit strings in `build-locales.py`, then regenerate:

```bash
python3 build-locales.py
node --check content.js && node --check panel.js && node --check popup.js && node --check i18n.js
```

After changing `manifest.json` or any script, click **Reload** on the extension in `chrome://extensions` and refresh the Fab tab.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## Support

If this saved you a few hours, you can buy the author a coffee:

<a href="assets/tip.jpg" target="_blank"><img src="assets/tip.jpg" alt="WeChat tip QR code" width="220"></a>

## License

MIT — see [LICENSE](LICENSE).

Fab, Quixel and Epic Games are trademarks of their respective owners. The bundled icon is Fab's official favicon and remains the property of its owner; it is included solely to identify the service this extension works with.
