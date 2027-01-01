# Changelog

## 1.1.19 (2027-01-01)

- Limited-time-free listings with multiple license tiers now prefer the **Professional** license when claiming. The pick order is now: limited-time-free Professional > limited-time-free (other) > permanently-free Professional > permanently-free (other). License matching also checks the license `name` field, not just the slug.

## 1.1.18 (2026-12-29)

- Scope and rate settings now persist in a dedicated `fabMegSettings:v1` storage key, so changes in the toolbar popup or in-page panel survive reloads and browser restarts instead of being overwritten by progress-state saves.
- Split the per-scan counters: **Saved** shows only new successful adds during the current scan (already-owned items are excluded), **Scanned** shows the current scan's total items, and **Failed** remains the pending-failure count.
- Removed the orphaned library-total machinery: since 1.1.13 "Saved" shows the current scan's new adds, but the extension still paginated `/i/library/search` (up to ~2,000 requests per refresh) on every fab.com page load and scraped `/library` for a number nothing displayed. The counter, the DOM scrape and the related state fields are gone; stale fields from older versions are dropped on load.
- Hardened CSRF handling: a `403` on a request that uses the token now drops the cached token, re-fetches it and retries once before falling back to rate-limit backoff; the `/i/csrf` fallback only caches successful, non-HTML responses; a malformed `fab_csrftoken` cookie value no longer throws.
- `run()` now fetches the CSRF token and waits for the history load inside its try/finally, so an unexpected error can no longer leave the importer stuck in "Running" with Start unresponsive.
- Transient detail/recheck failures (network, 429, 5xx) are retried and no longer recorded as "not free" skips, which used to postpone rechecks by 24 hours; detail failures without a hint offer now count as failures and stay unknown for the next scan.
- Keep-alive audio now retries playback on the first pointer/key interaction with the page (covers starting from the toolbar popup, where the Fab tab has no user activation yet) and shows a localized note when the browser blocks it.
- The daily check no longer consumes its 24-hour slot when the content script reports busy; it retries at the next alarm.
- Added hover tooltips explaining what every displayed figure counts and where it comes from: the Saved/Scanned/Failed cards, the progress bar, the scope and rate controls, and the status/ETA line, in all 13 locales.
- Reset also clears rate-limit backoff state; idle tabs merge the processed-asset record written by other tabs; storage write failures are logged instead of being swallowed; the popup hint clears after a successful command; status messages format numbers with the active locale; the unused `added` string was removed; `window.__fabMeg` no longer exposes start/stop/reset/retry controls to page scripts (read-only state remains).

## 1.1.17 (2026-12-15)

- Added a daily limited-time free check (on by default, toggle in the toolbar popup). A `chrome.alarms` event in a new MV3 service worker fires every 24 hours, reuses an open Fab tab or opens one in the background, and asks the content script to run the check. Chrome must be running; the check starts only after the initial full scan has completed.
- Each daily check runs the incremental head scan and additionally rechecks up to 200 previously skipped non-free listings (oldest skipped first, 24h TTL), so listings that later become free are claimed. Recheck results are recorded in the same local history and respect the rate limit and Pause/Reset.
- Added 13-locale strings for the daily-check toggle and status, and documented the background worker in both READMEs.

## 1.1.16 (2026-12-15)

- The extension version (e.g. `v1.1.16`) is now shown after the title in both the in-page panel header and the toolbar popup header, read live from the manifest.

## 1.1.15 (2026-12-15)

- Added a local record of processed assets (`fabMegHistory:v1`): saved, already-owned and non-free-skipped items are skipped on later runs without re-querying ownership, detail or add endpoints; non-free skips are rechecked after 24 hours.
- Made rescans incremental: after a completed run, Start checks from the top for new listings and stops at the first page where every item is already known, instead of walking the whole catalogue again. The oldest-first backfill pass runs only until it has been completed once.
- Pausing or hitting the per-run cap mid-page no longer advances the cursor past unprocessed items; the next run resumes on the same page and skips the items already recorded.
- Reset now also clears the processed-asset record, and its confirmation text was updated in all 13 locales.
- Completion status now reports newly saved items or that no new listings were found on incremental checks.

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
