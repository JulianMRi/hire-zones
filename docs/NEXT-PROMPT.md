Continue "Hire Zones" (static site: index.html, app.js, data/*.json; repository JulianMRi/hire-zones, live on GitHub Pages). Read CLAUDE.md first, then docs/JOBS-RESEARCH-PLAN.md and docs/GAP-REPORT.md.

State on 2026-12-22:
- Site data on 2026-12-22: 2,985 firms; 471 roles at listed firms, 493 at other employers; 425 firms marked for open applications (some flags from loose wording such as 'always looking for talent'), 321 with internships.
- Scan 2026-12-22 of DE, DK, CH (PRs #9-#11): reports in data/raw/_scan-*-2026-12-22.md. Bundesagentur für Arbeit works at /pc/v6/jobs (not v4). Do not use Jobnet.dk: its search answers 401 to a plain request. Gaps: Swiss cantons and cities, jobs.admin.ch, Danish municipalities other than Aarhus; jobs.ch and job-room.ch are blocked by robots.txt. KCAP's two Zurich internships are still published but date from 2021 and 2024.
- The build now shows a role once when a firm's own site and a job board both carry it (own link wins).
- Re-scan 2026-12-17 (PRs #5-#8): reports in data/raw/_rescan-*.md, closed roles merged into data/raw/dead-links.json. Gaps: Emploi Territorial and FSU unreachable, NAV rate-limited, competitionline/jobs.ch/karriere.at/Planetizen/USAJOBS/NYC not re-read, no boards re-read outside US/Europe, 64 US links need a browser. Anonymous recruiter ads (client not named) are left out.
- Classic portals: Indeed, LinkedIn, StepStone and Glassdoor forbid automated collection; not used. Allowed: Bundesagentur für Arbeit Jobsuche API (public key), Adzuna, Jooble, USAJOBS (free keys the user must create).
- Open-application sweep 2026-12-09 (US and Europe, firms with careersChecked false): 1,042 firms crawled (robots.txt respected, 4 requests at once, 1.6 s per host), results in data/raw/jobs-careers-<region>-open.json (us, ukie, frbenl, dach, nordic, south, ceeu). 113 careers or hiring pages read (often a contact or studio page with a jobs section), 98 firms invite open applications, 52 describe internships, 16 say no to open applications, 11 urbanism roles added. 843 firms have no careers page or hiring note on their website (careers_checked false, `note` says so); 69 sites did not answer. Two firms called Landform: the US one is written as "Landform US" so the build matches id landform-us.
- Link check: `node tools/check-links.mjs --write` opens every role link (4 at a time, 1.5 s per site, GovernmentJobs skipped), writes data/raw/_link-check.json and adds 404/410 links to data/raw/dead-links.json, which the build leaves out. Refusals (403/429) and time-outs are only reported: open them in a browser and add dead ones to dead-links.json by hand. Last run 2026-12-09: 586 ok, 19 refused, 8 unreachable, 180 skipped.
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
7. Open-application sweep for the rest of the world (about 830 firms with careersChecked false outside the US and Europe: AU, CA, IN, BR, JP, KR, CN, ZA, MX, NZ ...). Same method: tools/sweep-careers.mjs collects pages and snippets, a person reads them and writes the -open.json file (each entry has a one-line `evidence`). JavaScript careers pages (Workday, ADP, UltiPro, Welcome to the Jungle, Factorial) in the US/Europe sweep are still unread: careers_url is set, careers_checked false.

Older open items: 297 unreadable careers pages; DE/AT/FI public portals blocked; thin routes in PT, ES, IT, IE; refresh every 2 weeks.

Before a build, run node tools/check-links.mjs --write. Build: node tools/build-data.mjs "" <date> (reads only deep-*.json for new firms). Preview: python3 -m http.server 8000. Publish: commit and push to main.
Rules: only facts seen on a firm's own website or the job page itself; never invent roles, offices, cities or dates; respect robots.txt; answer result first and short, in English.
