# Contributing

Thanks for helping improve the extension.

## Reporting bugs

Open an issue with:

- Chrome version and OS
- Fab page language and scope used
- Panel counters (added / owned / failed) and the last message line
- Console errors from the Fab tab (if any)
- Steps to reproduce

Do not paste cookies, session IDs or tokens.

## Changing strings

`build-locales.py` is the single source of truth. Add or edit the `EN` baseline and the per-locale overrides, then regenerate:

```bash
python3 build-locales.py
```

This writes:

- `_locales/<locale>/messages.json` — manifest name/description
- `i18n.js` — the full runtime dictionary used by the panel and popup

Do not hand-edit `i18n.js` or the generated JSON files; they will be overwritten. Keep placeholders as `{0}`, `{1}` — the runtime helper substitutes them positionally.

When adding a language, also add its BCP-47 mapping in `build-locales.py` (the `BCP47` object inside the emitted template) and a `norm()` rule if the locale needs special handling.

## Code style

- Vanilla JS, no build step, no dependencies.
- `content.js` owns network I/O and state; `panel.js` only renders; `popup.js` only reads storage and forwards commands.
- Keep all network calls on `https://www.fab.com`.
- Do not increase the default add rate above 85/min — Fab locks accounts that exceed its limit twice.

## Checks before a PR

```bash
node --check content.js
node --check panel.js
node --check popup.js
node --check i18n.js
python3 -c "import json,glob; [json.load(open(f)) for f in glob.glob('_locales/*/messages.json')]"
```

Then load the folder unpacked in Chrome, reload the extension and smoke-test on fab.com in at least one non-English locale.

## License

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
