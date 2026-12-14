# BakarCipher — Text Hash Generator

Module 1 of the CyberShield Toolkit. This Flask web app generates and compares cryptographic digests for text you type or paste, with clipboard and file export options.

## Features

- Generate MD5, SHA-1, SHA-224, SHA-256, SHA-384, and SHA-512 digests. Live input uses a 150 ms debounce, and a button lets you generate hashes on demand.
- Select UTF-8, UTF-16, or ASCII and see live character, word, and line counts.
- Copy an individual digest or all results, or download a TXT or JSON report.
- Compare digests after trimming whitespace and ignoring case. Double-click a result card to load its digest into the comparison panel.
- Switch between dark and light themes. The browser remembers your preference.

## Tech stack and architecture

| Component | Implementation |
| --- | --- |
| Web server and API | Python, Flask, and Flask-CORS |
| Hashing and comparison | Python standard library modules `hashlib` and `hmac` |
| Browser interface | Jinja HTML template, CSS, and vanilla JavaScript using Fetch, Clipboard, and localStorage |

`app.py` serves `templates/index.html` at `/` and provides three JSON endpoints. `static/js/script.js` calls those endpoints and updates the page, while `static/css/style.css` handles layout and themes. `utils/hash_generator.py` encodes input, computes the digests, and compares strings using `hmac.compare_digest` after normalization and a length check.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/hash` | Generate six digests and return encoding, character, and word metadata. |
| `POST /api/compare` | Return whether the supplied digest strings match. |
| `POST /api/export` | Generate report content for the browser to download as TXT or JSON. |

## Installation and running

From the project root, with Python 3 available, create a virtual environment.

```sh
python -m venv .venv
```

Activate it on Windows PowerShell.

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS or Linux, use `source .venv/bin/activate`. Then install the dependencies and start Flask on loopback.

```sh
python -m pip install -r requirements.txt
python -m flask --app app run --host 127.0.0.1 --port 5000
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in a browser.

## Configuration, database, and demo access

Local setup requires no environment variables, API keys, or database. Flask-CORS is enabled in `app.py`. The direct `python app.py` entry point also binds to loopback on port 5000 with debug mode disabled.

Everyone uses the same interface. The app has no authentication, user roles, or demo account setup. To demo it, open the local page and use sample text such as `abc`.

## Testing

The project has no bundled automated test suite. With the app running, try this smoke test.

1. Enter `abc` with UTF-8 selected. Confirm that six digests appear and that MD5 is `900150983cd24fb0d6963f7d28e17f72`.
2. Double-click the MD5 card to populate the generated hash field. Paste the expected MD5 into the other field and click **Verify**. Change one digit and verify again to check the mismatch state.
3. Try individual copy, **Copy All**, and both download formats. Verify that each download contains the six digests.
4. Change the theme and reload the page to confirm that the browser retains the selection.

## Limitations

- Hashing runs on the Flask server. JSON exports include the full input, and TXT exports and **Copy All** include a preview. Use non-sensitive sample text for demos and shared exports.
- ASCII input containing non-ASCII characters falls back to UTF-8 while the result still reports the requested encoding.
- MD5 and SHA-1 are included for legacy compatibility. They are unsuitable for security-sensitive integrity checks.
- The Flask development server is intended for local use. The project has no production deployment configuration.

## Developer

**Crafted by BakarCipher**

LinkedIn: [BakarCipher](https://www.linkedin.com/in/bakarcipher/)

© BakarCipher. All rights reserved.
