# Figure Ground: working rules

Static site (`index.html`, `app.js`, `data/*.json`), hosted on GitHub Pages from the `main` branch. Every push to `main` goes live. Several people work on this repository, each with their own Claude.

Read `docs/NEXT-PROMPT.md` (current state and open tasks) and `docs/JOBS-RESEARCH-PLAN.md` (how the research is done) before research work.

## Hard rules for data

- Only facts seen on the firm's own website, the job ad itself or the official portal. Never invent a firm, role, office, city, date or salary. Leave a field empty rather than guess.
- Urbanism only: urban design, urban planning, masterplanning, public space. No pure architecture roles. Landscape roles only if the ad names public space, urban design or masterplanning.
- Respect robots.txt and site terms. Prefer JSON or RSS feeds and job-system APIs. Never log in, never bypass bot checks or CAPTCHAs, rate-limit requests.

## Workflow

1. Pull first: `git pull`.
2. Research results go into a new or existing file in `data/raw/` (follow the shape of the existing files of the same kind).
3. Rebuild: `node tools/build-data.mjs "" <today's date, YYYY-MM-DD>`. The build keeps `first_seen` from the current `data/firms.json` and `data/jobs.json`, so always rebuild into `data/`, never a fresh folder.
4. Check the site locally (`python3 -m http.server 8000`) and look at the browser console for errors.
5. Commit with a short message saying what changed (for example "Careers sweep Canada: 41 firms, 12 positions") and push. For larger changes to `app.js` or `index.html`, use a branch and a pull request so the other person can look first.
6. Update `docs/NEXT-PROMPT.md` when the state or the open tasks change.

## Visitor requests

Issues labelled `request` come from the site's form. They are suggestions only: never add them automatically (no script or scheduled job may turn an issue into data). Verify against the firm's own website, add to `data/raw/`, rebuild, then close the issue with a one-line note.
