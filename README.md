# Figure Ground

A globe and directory of firms that do urban design and planning, with the open positions found on their own careers pages, on official portals and on profession job boards. Made for people looking for work in urbanism.

Live site: https://julianmri.github.io/figure-ground/

## What is in here

| Path | What it is |
| --- | --- |
| `index.html`, `app.js` | The whole website. No build step, no framework. |
| `data/*.json` | The data the site loads (firms, cities, countries, positions, boards, map). Generated, do not edit by hand. |
| `data/raw/*.json` | The research files: one file per sweep (firm lists per region, careers sweeps, job boards, routes, hiring signals). Edit or add here. |
| `tools/build-data.mjs` | Merges `data/raw/` into `data/`. |
| `docs/` | The research plan and the current state with open tasks. |
| `CLAUDE.md` | Rules and workflow for anyone working on this with Claude. |

## Update the data

```bash
node tools/build-data.mjs "" 2026-12-08
```

Use today's date. Then commit and push: the site updates by itself within a minute or two.

## See the site locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Requests from visitors

The "Add a firm or role" form on the site opens a pre-filled GitHub issue labelled `request`. Check each one against the firm's own website before adding it to `data/raw/`.
