# Deployment

## Hosting

GitHub Pages, served under `/iza-s_store/`. All paths in the app are **relative** (e.g. `manifest.json`, `service-worker.js`, `style.css`) — keep them that way or the app breaks on the sub-path.

## Workflow

1. Create a branch (e.g. `V7`) and commit changes.
2. Open a pull request into `main`.
3. Merge — the `github-pages` deployment runs automatically.
4. Check the **Actions** tab for the deploy status.

## After deploying

Installed users get the new version automatically (see "Service worker and updates" in [ARCHITECTURE.md](ARCHITECTURE.md)). If a device still shows old content:

- Close and reopen the app (the update check runs when the app becomes visible)
- Or clear site data / reinstall the PWA

## Checklist before merging

- [ ] Icon paths in `manifest.json` and `service-worker.js` match real files
- [ ] New files are added to the service worker's cache list (if it uses one)
- [ ] Tested via a local server, not `file://`
- [ ] Checked on mobile (search, voice, install prompt)
