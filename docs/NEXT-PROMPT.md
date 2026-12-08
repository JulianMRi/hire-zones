Continue "Figure Ground" (static site: index.html, app.js, data/*.json; repository JulianMRi/figure-ground, live on GitHub Pages). Read CLAUDE.md first, then docs/JOBS-RESEARCH-PLAN.md.

State on 2026-12-08, 12:00:
- 2,985 firms, 6,140 offices, 1,258 cities, 132 countries.
- 451 roles at listed firms, 413 at other employers (data/jobs.json). 1,110 careers pages read, 2,221 firms swept.
- 188 firms flagged "open applications welcome", 156 with an internship programme, 194 firms with hiring signals (323 signals), routes in 19 countries, apply notes (one firm's stated requirements) for 11 countries.

Done this session (all raw files in data/raw/):
- jobs-careers-uswest (166), jobs-careers-useast (358), jobs-careers-seeu (383), jobs-careers-zheadless (149 JS-only pages now read with Playwright; only read firms are in it).
- jobs-boards-eu (154 postings: GB PlanningJobs, FR Emploi Territorial, NL BNSP/Architectenweb, NO NAV, SE Platsbanken, BE VRP, CH FSU, IE IPI, DK Jobindex).
- routes-eu (161 routes, 16 countries + EU), apply-notes-eu, routes-us (53, search_url added).
- signals-1 (TED award notices, UK Contracts Finder, firm news). Tender signals were filtered to titles with planning/public-space words (192 of 351 dropped); the unfiltered file is not kept in the project.
- Build: roles carry seen / first_seen / until; ads past valid_through or posted >120 days before the build are dropped. Firm fields openApplications, openApplicationsContact, internships, signals. Routes carry search_url, opens, closes. Countries carry apply_note.
- Site: "New" tag (posted within 14 days, or first seen after 2026-12-08 and within 14 days), "apply by" date, "Ways in without an ad" block per firm, route search links and scheme dates, Open roles filter by firm site / job platform / new.

Still open:
1. 297 careers pages remain unreadable (listing behind a click or widget: Gensler, Arcadis, Savills, WSP, Dewberry, Otak, Perkins Eastman, Stantec bot check; 18 sites refuse headless connections). Workday feeds show a CAPTCHA.
2. Germany, Austria and Finland have almost no board postings: Interamt, service.bund.de, Kuntarekry, Jobbnorge, werkenvoornederland, vacatures.vlaanderen, jobs.admin.ch and Stadt Wien load by script or block.
3. Routes: PT has only 5; ES, IT and IE are thin. No dated graduate schemes beyond Europan 19 (opens Mar 2027, closes Jul 2027) and Coro (closes 2027-01-12).
4. Optional top-ups: deep-me2 / deep-africa2 / deep-asia3.
5. Refresh every 2 weeks (plan section 13): re-run the careers and board sweeps; the build keeps first_seen from the previous data/firms.json and data/jobs.json, so rebuild into data/ (not a fresh folder).

Build: node tools/build-data.mjs "" <date>   (pass a node_modules path with world-atlas + i18n-iso-countries instead of "" only if the map files need regenerating).
Preview: python3 -m http.server 8000 in the repository folder.
Publish: commit and push to main; GitHub Pages serves it.
Since 12:00 the same day: stat tiles open directory tabs (Firms / Cities / Countries / Open roles, with level, hours and employer filters); globe dots are grouped on the sphere per zoom step so they stay still while turning; city labels spaced.
Next planned: a weekly refresh script (GitHub Action) that re-reads job boards and job-system feeds without Claude, flags changed careers pages, and sends only those to a small Claude model.
Rules: only facts seen on a firm's own website or the job page itself; never invent roles, offices, cities or dates; answer result first and short, in English.
