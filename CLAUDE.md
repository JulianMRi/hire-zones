# Hire Zones: working rules

Static site (`index.html`, `app.js`, `data/*.json`), hosted on GitHub Pages from the `main` branch. Every push to `main` goes live. Several people work on this repository, each with their own Claude.

Read `docs/NEXT-PROMPT.md` (current state and open tasks) and `docs/JOBS-RESEARCH-PLAN.md` (how the research is done) before research work.

## Hard rules for data

- Only facts seen on the firm's own website, the job ad itself or the official portal. Never invent a firm, role, office, city, date or salary. Leave a field empty rather than guess.
- Urbanism only: work whose subject is cities, towns, regions or land use. Since 2026-12-09 this covers nine fields; tag every firm and role with one `field`:

  | `field` | Included (examples, any language) |
  |---|---|
  | `urban_design` | urban designer, masterplanner, Städtebauer, stedenbouwkundige, urbaniste, public space designer |
  | `planning` | urban, town, regional, strategic, statutory and policy planner, planning officer, planning consultant, development planner, Raumplaner, planoloog, chargé d'études urbanisme |
  | `spatial_analysis` | GIS analyst in planning, spatial or geospatial analyst, urban data analyst or scientist, urban analytics, location intelligence for cities, land-use or urban remote sensing, 3D city or digital-twin modeller, planning research or demographic analyst |
  | `mobility` | transport and mobility planner, transport modeller, active-travel planner, transit planner, traffic planner when the work is network or street planning |
  | `housing_regeneration` | housing and community development planner, regeneration and neighbourhood manager, real-estate development planner at a public or non-profit body |
  | `climate_environment` | climate adaptation and resilience planner for cities, environmental or green-infrastructure planner, urban heat or flood-risk planner |
  | `landscape_public_space` | landscape architect only when the ad names public space, urban design or masterplanning |
  | `heritage` | conservation or heritage planner, townscape officer |
  | `research_policy` | urban researcher or policy analyst at a think tank, university lab, NGO or international organisation |

  Not included: pure building architecture, interiors, BIM modelling, civil or road design without planning, GIS for utilities, telecoms, oil, mining or defence, generic data science, real-estate brokerage, land surveying and cadastre. Roles on the boundary go into a separate `boundary` list with one line on why, until the rule is settled. The site (`app.js`) does not show the new fields yet.
- No personal data: the site and this repository are public. No names of people (founders, partners, recruiters), no personal email addresses or phone numbers. Contact addresses only as shared mailboxes (`careers@`, `jobs@`, `info@`); otherwise link the careers page. The build replaces any other address with the careers page.
- Respect robots.txt and site terms. Prefer JSON or RSS feeds and job-system APIs. Never log in, never bypass bot checks or CAPTCHAs, rate-limit requests.

## Workflow

1. Pull first: `git pull`.
2. Research results go into a new or existing file in `data/raw/` (follow the shape of the existing files of the same kind).
3. Check the role links: `node tools/check-links.mjs --write` (adds 404/410 links to `data/raw/dead-links.json`, which the build leaves out). Then rebuild: `node tools/build-data.mjs "" <today's date, YYYY-MM-DD>`. The build keeps `first_seen` from the current `data/firms.json` and `data/jobs.json`, so always rebuild into `data/`, never a fresh folder.
4. Check the site locally (`python3 -m http.server 8000`) and look at the browser console for errors.
5. Commit with a short message saying what changed (for example "Careers sweep Canada: 41 firms, 12 positions") and push. For larger changes to `app.js` or `index.html`, use a branch and a pull request so the other person can look first.
6. Update `docs/NEXT-PROMPT.md` when the state or the open tasks change.

## Visitor requests

Issues labelled `request` come from the site's form. They are suggestions only: never add them automatically (no script or scheduled job may turn an issue into data). Verify against the firm's own website, add to `data/raw/`, rebuild, then close the issue with a one-line note.
