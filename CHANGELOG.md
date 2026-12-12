# Changelog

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
