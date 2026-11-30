# Architecture

Static, framework-free PWA. Everything is served as plain files.

## Files and responsibilities

| File | Role |
| --- | --- |
| `index.html` | Markup and the service-worker registration snippet |
| `style.css` | All styles |
| `script.js` | Loads data, renders the list, search, categories, voice search, admin/edit tools |
| `data.json` | The product and price data |
| `manifest.json` | PWA metadata (name, icons, theme) |
| `service-worker.js` | Caching and offline support |

## Page layout (`index.html`)

- `header` — store title (`#ttl`), subtitle (`#sub`), admin controls (`#adm`)
- `.bar` — search input (`#q`), mic button (`#mic`), category chips (`#chips`)
- `#tools` — hidden by default; used by edit/admin tools
- `main#list` — product list (`aria-live="polite"`, shows "Loading prices…" until data loads)
- `footer` — legend for `—` and `?`, wholesale vs. retail note
- `dialog#dg` and `#toast` — modal dialog and status toast

Accessibility: search input and mic button have `aria-label`s; the list is an `aria-live` region.

## PWA setup

- `manifest.json` linked from `<head>`; theme color `#0e6b49`
- iOS meta tags set (`apple-mobile-web-app-capable`, title "Iza's Store", `apple-touch-icon`)
- Maskable icons (192/512) provided for Android adaptive icons

## Service worker and updates

Registered from `index.html` with a **relative path** (`service-worker.js`, scope `./`) so it works under the GitHub Pages sub-path `/iza-s_store/`.

Update flow:

1. Registered with `updateViaCache: 'none'` so the browser always re-checks the worker file.
2. `r.update()` runs when the tab becomes visible again, and every hour.
3. When a new worker takes control, the page reloads to use the new version.
4. The reload is **deferred (retries every 3s)** while the user is mid-edit — if edit mode is on, there are unsaved changes, an operation is busy, or the dialog is open. This prevents losing work.

> Note: the first-ever install does not trigger a reload; only upgrades from an already-controlled page do.

## Data flow

`data.json` → loaded by `script.js` → rendered into `#list` → filtered by search text and the selected category chip.
