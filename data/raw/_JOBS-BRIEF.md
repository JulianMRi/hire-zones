# Jobs pass: brief shared by all job agents

The site "Figure Ground" is a globe + directory of firms that do urban design / urban planning, made for job seekers. A person using it has already done the obvious (a Google search, LinkedIn, the big boards). Our value is finding the roles they would miss, and showing them where else a firm publishes openings.

## Hard rules
- Only facts you saw today on a real page. Never invent a role, URL, date, employer or office. If unsure, leave it out.
- A role counts only if its subject is cities, towns, regions or land use and it falls in one of these fields (since 2026-12-09; tag each role with `field`). Interns, trainees and graduates in any of them count too.
  - `urban_design`: urban designer, masterplanner, Städtebauer/in, stedenbouwkundige, urbaniste, urbanista, public space designer
  - `planning`: urban / town / regional / strategic / statutory / policy planner, planning officer, planning consultant, development planner, Stadtplaner/in, Raumplaner/in, planoloog, chargé(e) d'études urbanisme, byplanlægger, planarkitekt, fysisk planerare, kaavoittaja
  - `spatial_analysis`: GIS analyst or specialist in planning, spatial / geospatial analyst, urban data analyst or scientist, urban analytics, location intelligence for cities, land-use or urban remote sensing, 3D city / digital-twin modeller, planning research or demographic analyst, analyste SIG urbanisme, GIS-specialist ruimtelijke ordening, Geoinformatiker/in Stadtplanung
  - `mobility`: transport and mobility planner, transport modeller, active-travel planner, transit planner, Verkehrsplaner/in, verkeerskundige, traffic planner when the work is network or street planning
  - `housing_regeneration`: housing and community development planner, regeneration / neighbourhood manager, Quartiersmanager/in, real-estate development planner at a public or non-profit body
  - `climate_environment`: climate adaptation / resilience planner for cities, environmental or green-infrastructure planner, urban heat or flood-risk planner
  - `landscape_public_space`: landscape architect ONLY when the ad names public space, urban design or masterplanning
  - `heritage`: conservation or heritage planner, townscape officer, Denkmalpfleger/in in a planning department
  - `research_policy`: urban researcher or policy analyst at a think tank, university lab, NGO or international organisation
- Not: pure building architect, interior, BIM modeller, civil or road design without planning, GIS for utilities / telecoms / oil / mining / defence, generic data science, real-estate brokerage, land surveying and cadastre, admin, sales. Boundary cases go into a separate `boundary` list with one line on why.
- Every role needs: title (as written), city, country (ISO2), url (the ad itself, or the listing page if ads have no own URL), source, and posted date if the page shows one.
- Today is 2026-12-07.

## Techniques that find more (use them)
- Work in bulk with Bash + curl + python scripts in your own scratch folder: fetch many careers pages in one script (sleep 1-2 s between requests to the same host; max 4 in parallel overall, or hosts like SiteGround will ban you), save HTML, grep for role words, then read the hits.
- Careers pages often embed an applicant-tracking system. Detect it and read its public feed, which is plain JSON/XML even when the page is JavaScript:
  - Personio: https://<company>.jobs.personio.de/xml (or .com)
  - Greenhouse: https://boards-api.greenhouse.io/v1/boards/<token>/jobs
  - Lever: https://api.lever.co/v0/postings/<company>?mode=json
  - Workable: https://apply.workable.com/api/v1/widget/accounts/<company>
  - Recruitee: https://<company>.recruitee.com/api/offers/
  - SmartRecruiters: https://api.smartrecruiters.com/v1/companies/<company>/postings
  - Ashby: https://api.ashbyhq.com/posting-api/job-board/<company>
  - JOIN: https://join.com/companies/<company>
  - Teamtailor: https://<company>.teamtailor.com/jobs
  - BambooHR: https://<company>.bamboohr.com/careers/list
  - Workday, iCIMS, Taleo, SuccessFactors, Jobvite, Homerun, Breezy, JazzHR, Paylocity, ADP: follow the link from the careers page; many have a JSON endpoint visible in the page source.
- Look for job ads published as PDFs or on a "news" page instead of "careers".
- A firm's ads are often also posted elsewhere. Record those pages as `elsewhere` when you SEE the firm's openings (or its jobs tab) there: its ATS board, its LinkedIn company jobs page (only if publicly visible), Dezeen Jobs / Archinect / World-Architects / competitionline / BauNetz / BNSP / RTPI / Planning Jobs / UDG / APA / Planetizen employer pages, the firm's Stepstone or Indeed company page, university career portals.

## Output files (valid JSON, write after every ~25 firms, validate before finishing)
Your task names your files.

1. careers file (firm sweeps):
[{"name": exact name from the input list,
  "careers_url": the page that actually lists jobs (ATS board allowed) or null,
  "careers_checked": true only if you could read the listings (an empty list counts as read),
  "roles": [{"title","city","country","url","source": "firm site" | "<ATS name>" | "<platform name>","posted": "YYYY-MM-DD" or null}],
  "elsewhere": [{"name": platform name, "url": page where this firm's openings are listed}]}]
  Include every firm in your input list, even with roles [] (then we know it was checked). If a firm's site is dead, add "dead": true.

2. boards file (board sweeps): postings for urbanism roles found on job platforms
[{"employer": as written, "firm_name": exact name from data/firms.json if the employer is listed there else null,
  "employer_website": "https://..." (own site, if you found it) or null,
  "employer_type": "firm" | "public" | "developer" | "nonprofit" | "university" | "other",
  "title","city","country","url","source","posted"}]
  Match employers to data/firms.json by name and website domain (read the file with python).

3. routes file (board sweeps): extra ways into the profession, per country
{"<ISO2>": [{"kind": "public_sector_portal" | "specialist_board" | "recruiter" | "graduate_scheme" | "traineeship" | "competition_results" | "network" | "alert_feed" | "university_portal",
             "name","url","note": one English sentence, max 25 words, what a job seeker gets there}]}
  Only pages you opened today that are live and relevant to urban design / planning.

## Final reply
Short: counts (firms checked, careers readable, roles found, firms with roles, elsewhere links; or postings, matched/unmatched, routes per country), what blocked you, and notable finds. Do not paste data.
