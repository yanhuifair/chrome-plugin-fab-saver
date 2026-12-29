# Security Policy

## Supported versions

Only the latest tagged version receives fixes.

| Version | Supported |
| --- | --- |
| 1.1.x | Yes |
| < 1.1 | No |

## Reporting a vulnerability

Please use GitHub's **private vulnerability reporting** on this repository (Security → Report a vulnerability). Do not open a public issue for security problems.

Include: Chrome version, steps to reproduce, affected component (`content.js`, `panel.js`, `popup.js`, `background.js`, locale files) and a minimal proof of concept. Do not include your real Fab cookies, session IDs or tokens.

## Scope and data handling

- The extension runs in your own logged-in fab.com session and only sends requests to `https://www.fab.com`.
- It reads only the `fab_csrftoken` cookie value and sends it back to Fab as an `x-csrftoken` header, exactly as the Fab website does. No password, session ID or other credential is read.
- Progress (cursors, counters), scope/rate settings and detected locale are stored locally in `chrome.storage.local`. There is no analytics, telemetry, external host or remote configuration.
- The extension does not download assets. It only creates library entitlements.
- It uses undocumented Fab endpoints. Behaviour and availability are outside this project's control; use it at your own risk and in accordance with Fab's terms.

## Trademark notice

Fab, Quixel and Epic Games are trademarks of their respective owners. The bundled icon is Fab's official favicon, included only to identify the service the extension operates on.
