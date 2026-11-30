# Updating Prices

Price data lives in `data.json`. Past price changes were committed as "Update prices" PRs.

## Steps

1. Edit the entry in `data.json`.
2. Keep the JSON valid (no trailing commas, matching quotes) — a broken file means the list won't load.
3. Commit to a branch and open a PR into `main`, then merge.
4. Wait for the GitHub Pages deploy, then confirm on the live site.

## Conventions

- **Wholesale** = price per pack/box
- **Retail** = price per piece
- No price known → show as `—`
- Unsure about a price (e.g. unclear handwriting on the source list) → mark with `?` so it gets double-checked

## Validate JSON before committing

```bash
python -m json.tool data.json > /dev/null && echo "valid"
```
