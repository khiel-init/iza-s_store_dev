# Aiza's Store — Price List

A fast, installable price list for **Aiza's Store** showing wholesale and retail prices. Runs fully in the browser as a static Progressive Web App (PWA) — no backend, no build step.

## Features

- **Instant search** — type to filter products
- **Voice search** — tap the mic button to search by speaking
- **Category chips** — jump between product categories
- **Installable (PWA)** — add to the home screen on Android/iOS; works like an app
- **Offline-ready** — service worker caches the app shell
- **Auto-update** — new versions are picked up automatically (see [ARCHITECTURE.md](ARCHITECTURE.md))
- **Admin/edit mode** — in-app tools for maintaining prices

## How to read the prices

| Symbol | Meaning |
| --- | --- |
| `—` | No price listed |
| `?` | Handwriting unclear — please double-check |
| **Wholesale** | Price per pack / box |
| **Retail** | Price per piece |

## Project structure

```
iza-s_store/
├── index.html            # App shell (header, search, chips, list, dialog, toast)
├── style.css             # Styling
├── script.js             # App logic
├── data.json             # Product / price data
├── manifest.json         # PWA manifest
├── service-worker.js     # Offline caching + update handling
├── apple-touch-icon.png  # iOS home-screen icon
├── icon-192.png / icon-512.png
└── icon-maskable-192.png / icon-maskable-512.png
```

## Run locally

Service workers need `http://`, so don't open `index.html` via `file://`. Use any static server:

```bash
# Python
python -m http.server 8000

# or Node
npx serve .
```

Then open http://localhost:8000.

## Deploy

Hosted on **GitHub Pages**. Merging to `main` triggers a deploy. Details in [DEPLOYMENT.md](DEPLOYMENT.md).

## Docs

- [ARCHITECTURE.md](ARCHITECTURE.md) — how the app is put together
- [DEPLOYMENT.md](DEPLOYMENT.md) — publishing and cache/update behavior
- [UPDATING_PRICES.md](UPDATING_PRICES.md) — how to change prices safely
- [CHANGELOG.md](CHANGELOG.md) — version history
