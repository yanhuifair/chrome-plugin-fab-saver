# Fab Megascans Importer

[![version](https://img.shields.io/badge/version-1.1.0-blue)](https://github.com/yanhuifair/chrome-plugin-QuixelMegascans)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

A Chrome extension (Manifest V3) that adds **every free listing of a Fab seller** to your Fab library in bulk. Built for **Quixel Megascans (~23,000 assets, free since Nov 2026)**, with an optional all-free-catalogue mode.

[中文说明](README.zh-CN.md)

## Features

- **Free items only.** Search uses `is_free=1`; each listing is re-checked for an explicit `price === 0` offer. Paid or unknown-price items are skipped and never sent an `add-to-library` request.
- **Rate-limit aware.** Fab allows roughly 100 adds/minute per account. The importer paces itself at 85/min by default, honors `Retry-After` on 429/403, backs off, and slows down instead of getting your account locked.
- **Resumable.** Cursor position and counters are saved in `chrome.storage.local`. Reload the page or restart Chrome and it continues from where it stopped. Already-owned items are detected first, so re-running is safe.
- **Follows the site's language.** 13 locales; the panel language comes from Fab's `<html lang>` (not the browser UI language) and updates when you switch Fab's language.
- **Matches Fab's look.** Uses Epic Design System tokens (`--color-*`), Inter, 6px radii and the Fab accent blue. The extension icon is Fab's official favicon on a dark chip.

## Screenshot

![Fab Megascans Importer panel](assets/panel.png)

## Install

This extension is not published on the Chrome Web Store. Load it unpacked:

1. Open `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and select this project folder.
3. Sign in at [fab.com](https://www.fab.com), then reload the Fab tab.
4. A panel appears at the bottom right. Click **Start import**.

Keep the Fab tab in the foreground — Chrome throttles timers in background tabs.

## Usage

| Control | Meaning |
| --- | --- |
| Scope | `Quixel Megascans · 23,000` (default) or `All free Fab · 47,000` |
| Rate | Adds per minute, 20–100 (default 85) |
| Start / Pause | Start, resume from the saved cursor, or pause after the current request |
| ↺ | Clear saved progress and start over (confirmation required) |
| `–` / `+` | Collapse the panel to a 36px pill; drag the header to move it |

The extension toolbar popup shows the same counters and controls.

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

> These are undocumented internal endpoints. Fab can change them at any time. This project is not affiliated with or endorsed by Epic Games or Quixel. Use it at your own risk and respect the Fab terms of service.

## Languages

`en`, `zh_CN`, `zh_TW`, `ja`, `ko`, `fr`, `de`, `es`, `pt_BR`, `ru`, `it`, `pl`, `tr`.

The popup reads the locale detected by the content script from `storage.fabMegLocale`, so it follows the site too.

## Project layout

```text
manifest.json      MV3 manifest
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
