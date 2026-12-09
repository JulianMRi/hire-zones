Continue "Hire Zones" (static site: index.html, app.js, data/*.json; repository JulianMRi/hire-zones, live on GitHub Pages). Read CLAUDE.md first, then docs/JOBS-RESEARCH-PLAN.md and docs/GAP-REPORT.md.

State on 2026-12-09:
- Site data on 2026-12-09: 2,985 firms, 6,140 offices, 1,258 cities, 132 countries; 443 roles at listed firms, 401 at other employers (17 dead links removed after a link check).
- Link check: `node tools/check-links.mjs --write` opens every role link (4 at a time, 1.5 s per site, GovernmentJobs skipped), writes data/raw/_link-check.json and adds 404/410 links to data/raw/dead-links.json, which the build leaves out. Refusals (403/429) and time-outs are only reported: open them in a browser and add dead ones to dead-links.json by hand. Last run 2026-12-09: 579 ok, 24 refused, 11 unreachable, 180 skipped.
- Scope widened on 2026-12-09 to nine `field` values (urban_design, planning, spatial_analysis, mobility, housing_regeneration, climate_environment, landscape_public_space, heritage, research_policy). Rule in CLAUDE.md, titles in data/raw/_JOBS-BRIEF.md. app.js and the build do not show or read `field` yet.
- Gap analysis done (docs/GAP-REPORT.md, brief data/raw/_GAP-BRIEF.md): 769 verified missing firms and employers in data/raw/gap-firms-*.json, 745 sampled roles in gap-roles-*.json, 88 reference lists in gap-refs-*.json, all lists and channels in gap-sources.json, 453 boundary cases in gap-boundary-*.json, baseline in gap-baseline.json.
- Headline: on boards already swept, Hire Zones holds 70 % of US roles and 48 % of European roles outside France; across all sampled channels 41 % (US) and 25 % (Europe). Firms: about half in the US, a fifth to two thirds in Western Europe, much less in the Nordics, South and East Europe; US public employers 6–10 %.

Decide first (user):
1. GovernmentJobs.com robots.txt allows only named search engines; 176 roles in data/jobs.json come from it. Keep, drop, or ask NEOGOV for permission. Also Planetizen (bot check now, 5 roles) and APA Florida JobMart (names ClaudeBot, 3 roles).
2. Boundary rules (GAP-REPORT, last section): permit processing (129 FR instructeurs ADS today), environmental review, engineering groups' planning divisions, municipal GIS, property consultancies, surveyors writing local plans.
3. Whether to request keys: Bundesagentur für Arbeit Jobsuche, USAJOBS Search API, publicjobs.ie, NAV feed token.

Next steps, in order of roles added:
1. Emploi Territorial: sweep the whole urbanism family D1 (341 live today, 44 held). Add Choisir le service public (central government, ~200–600 roles).
2. Add the ready gap firms (DACH 88, GB/IE 67, South Europe 51, Nordics 55, rest of world 32, CEE 27, US public 14) as deep-gap-<region>.json with evidence_url; find offices for gap-firms-frbenl, gap-firms-us and gap-firms-spatial first. Merge the 8 firms listed in two files.
3. Sweep careers pages and ATS feeds of the added US engineering and planning firms (Horrocks, Michael Baker, Colliers E&D, Pape-Dawson and others: 45 roles at 13 of 30 sampled firms).
4. Weekly refresh script (GitHub Action) for PlanningJobs, APA, FSU, BNSP, VRP, IPI, Platsbanken JobTech API, NAV, Jobindex, with the nine-field title list.
5. New boards: CIP RSS, PIBC, APPI, NZPI (Hire Zones has no CA/AU/NZ roles), jobs.ch, karriere.at, competitionline /de/jobs, CNU, AMPO RSS.
6. Site: show `field` on firms and roles, with a filter (separate task, branch and PR).

Older open items: 297 unreadable careers pages; DE/AT/FI public portals blocked; thin routes in PT, ES, IT, IE; refresh every 2 weeks.

Before a build, run node tools/check-links.mjs --write. Build: node tools/build-data.mjs "" <date> (reads only deep-*.json for new firms). Preview: python3 -m http.server 8000. Publish: commit and push to main.
Rules: only facts seen on a firm's own website or the job page itself; never invent roles, offices, cities or dates; respect robots.txt; answer result first and short, in English.
