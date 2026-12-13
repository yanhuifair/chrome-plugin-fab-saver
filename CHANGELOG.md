# Changelog

## 1.1.14 (2026-12-13)

- Renamed the English start/resume buttons to "Start save" / "Resume save" (other locale translations unchanged).

## 1.1.13 (2026-12-13)

- The Saved counter now shows successfully imported assets from the current run (previously the total number of assets in the Fab library), matching the Failed counter and progress bar, which are also scoped to the current run.

## 1.1.12 (2026-12-13)

- Corrected the repository links in both READMEs to github.com/yanhuifair/chrome-plugin-fab-saver (lowercase).

## 1.1.11 (2026-12-13)

- Updated the repository links in both READMEs to github.com/yanhuifair/chrome-plugin-Fab-saver and referred to the project as Fab Saver in the README intros.

## 1.1.10 (2026-12-13)

- Updated the repository links in both READMEs to github.com/yanhuifair/chrome-plugin-Fab.

## 1.1.9 (2026-12-13)

- Renamed the extension and panel title to "Fab Saver" across all 13 locales and both READMEs.
- Reset now keeps the selected scope and rate settings instead of reverting them to defaults.

## 1.1.8 (2026-12-13)

- Fixed Saved dropping to 0 after loading a new version: a zero/empty library-total result no longer overwrites the saved value, and a previously zeroed state self-heals and re-counts.
- The progress bar now shows successfully imported assets / total free assets (previously it counted already-owned items too).

## 1.1.7 (2026-12-13)

- Saved now reads the library total directly from the number displayed on fab.com/library when that page is open (the extension already injects there), so it matches what the site shows. Falls back to the API-based count elsewhere.

## 1.1.6 (2026-12-13)

- Hardened the library-total lookup behind the Saved counter: a `count` field that merely echoes the page size is no longer mistaken for the library total, so Saved won't show a tiny number like 24. The total is also refreshed on each run start (subject to the 10-minute cache).

## 1.1.5 (2026-12-13)

- Changed the Saved counter color to `#84e076` in both panel and popup.

## 1.1.4 (2026-12-13)

- Fixed the "N/min" speed readout showing an unrealistically low value during the first minute of a run: speed is now derived from the actual intervals between recent adds rather than a fixed 60-second window, so it is accurate from the second add onward. The remaining-time estimate uses the same speed and is corrected as well.

## 1.1.3 (2026-12-13)

- Removed the `hintNote` line from the popup; the sign-in / script-not-found error hints remain.

## 1.1.2 (2026-12-13)

- Removed the running-count number from both the in-page panel and toolbar popup headers.
- Made the panel and popup behave consistently: Saved greying now uses the library total, "Done" takes priority over "Error" in the status line, and the primary button shows "Start" instead of "Resume" after a completed run.
- Set the Saved counter color to `rgb(149, 224, 118)` in both panel and popup.

## 1.1.1 (2026-12-13)

- Fixed the status message staying on "Checking sign-in…" forever: the temporary notice is now cleared once CSRF is read, and all requests have a 30s timeout so a hung request can no longer pin the UI there.
- Added background keep-alive: an inaudible looping audio keeps the tab marked as playing, so Chrome no longer throttles the importer's timers. Switching to other tabs/windows now keeps the import running at full speed.
- Added automatic retry for failed adds: network errors, timeouts, 429s and 5xx responses are retried up to 3 times with exponential backoff; retries respect the rate limit and are interruptible. Offer lookups that fail due to network/server errors are retried too.
- Limited-Time Free support: free detection now accepts `priceTier.price === 0`, `discountedPrice === 0`, or a 100% discount in addition to `price === 0`, so temporarily-free listings in the `is_free=1` result set are no longer skipped. The completion note reports how many limited-time free items were claimed.
- Scoped progress: cursors and the done flag are now stored per scope (`megascans` / `allfree`) with migration from the old flat format, so switching scopes starts each range from its own position.
- Added a "Show panel on fab.com" toggle in the toolbar popup to hide/show the in-page floating panel; an `×` button in the panel header hides it too. The setting is stored as `fabMegShowPanel` and applied live via `storage.onChanged`.
- Added a "Keep tab active in background" toggle to turn the silent keep-alive audio on/off (default on, stored as `fabMegKeepAlive`); changes apply live during a run.
- Removed the Added counter: successful adds now count toward Owned. Renamed the Owned card to "Saved" and changed it to show the total number of assets in the Fab library (from `/i/library/search`, cached ~10 min, plus this session's adds); the progress bar still reflects the current range.
- Added a "Retry failed (N)" button to the panel and popup: failed items are persisted and can all be retried on demand; successful retries move to Saved.
- Updated all 13 locales' `hintNote` and both READMEs to document background operation, auto-retry, limited-time free and the panel toggle.

## 1.1.0 (2026-12-13)

- Added 13-locale i18n that follows the Fab site language (`<html lang>`), not the browser UI language; popup inherits it via `storage.fabMegLocale`.
- Free-only guarantee tightened: `licenses[].price` must be explicitly `0` (or `"0"`); missing/null prices are treated as non-free and skipped without an `add-to-library` request.
- Added a `skipped` counter and a completion note showing how many non-free items were skipped.
- Panel and popup restyled to Fab's Epic Design System tokens; removed the redundant Stop button; zero values are muted; 3-line status messages; completion state reopens as "Start import".
- Extension icons switched to Fab's official favicon on a dark rounded chip.
- Added README (EN/ZH), CONTRIBUTING, SECURITY and MIT LICENSE.
- Added a panel screenshot to both READMEs and switched the extension icon to Fab's official favicon.

## 1.0.0

- Initial MV3 extension: bulk scan, ownership pre-check, offer lookup, add-to-library, 429/403 backoff, resumable cursors, in-page panel and toolbar popup.
