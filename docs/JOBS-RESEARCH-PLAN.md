# Figure Ground: plan for the jobs research

Goal: a person looking for an urban design or urban planning job should find more relevant openings here than with Google, LinkedIn and the big boards combined, and should see every way into a firm or a city's job market. Europe and the US first.

## 1. Where urbanism jobs actually appear (the channel map)

A job seeker who "did the normal things" has used LinkedIn, Indeed and one national board. The roles they miss sit in these channels, roughly in order of yield:

| # | Channel | Why people miss it | How to read it |
|---|---|---|---|
| 1 | Firm careers pages | Small studios post only on their own site, often as a PDF or a news post | Firm sweep (section 3) |
| 2 | Applicant-tracking systems (ATS) behind those pages | The page is JavaScript, the feed is plain JSON | ATS feeds (section 3.2) |
| 3 | Public employers: municipalities, regions, state agencies, MPOs, transit agencies | They post only on government portals | Public-portal sweep (section 4) |
| 4 | Profession boards | Small audiences, not indexed by aggregators | Board sweep (section 5) |
| 5 | Specialist recruiters | Roles are posted as anonymous ads ("Leading masterplanning practice, London") | Recruiter sweep (section 6) |
| 6 | Graduate schemes, traineeships, fellowships | Fixed yearly windows, easy to miss | Calendar list (section 7) |
| 7 | Hiring signals: competition wins, big commissions, new offices, funding | No ad yet: the hidden market | Signals sweep (section 8) |
| 8 | Speculative applications | Many European studios hire this way | Per-firm "open applications welcome" flag (section 9) |
| 9 | Networks: alumni groups, Young Planners, Urban Design Group, CNU chapters, Europan | Roles shared before they are posted | Routes list (section 10) |
| 10 | International organisations: UN-Habitat, World Bank, EIB, development banks, GIZ, AFD, Devex | Separate portals, separate vocabulary | Board sweep, international list |

## 2. Hard rules (unchanged)
- Only facts seen today on the firm's own page, the ad itself, or the official portal. No invented role, city, date, salary or office. Leave a field empty rather than guess.
- A role counts only if the title or the ad body is urbanism (titles list in `data/raw/_JOBS-BRIEF.md`). Landscape architect only when the ad names public space, urban design or masterplanning.
- Every role: title as written, city, ISO2 country, URL of the ad (or listing page), source, posted date if shown, `seen` date (today). Roles older than 45 days or without date are re-checked on every refresh.

## 3. Firm sweep (channel 1 and 2)

### 3.1 What is left
| Region | Firms | Status |
|---|---|---|
| FR, BE, LU, NL | 392 | Running at handoff (file `jobs-careers-frbenl.json`, NL first). Finish the firms missing from it. |
| US | 522 | Not started. Split West (166) and East/Central (356). |
| IT, ES, PT, GR, PL, CZ, HU, RO, Balkans, TR, UA | 192 + ~190 added on 07.12. | Not started. |
| Firms added on 07.12. in new regions (Middle East, Africa, Asia, LatAm) | ~430 | Optional, low role yield. |
| Re-check of firms with `careers_checked: false` but a `careers_url` | ~600 | Use headless browser (3.3). |

### 3.2 Techniques, in order of cost
1. Known careers URL, then common paths in the site language, then nav links. Sitemap.xml often lists `/jobs/...` or `/vacatures/...` pages directly.
2. **JSON-LD `JobPosting`**: many career pages embed Google-for-Jobs markup (`<script type="application/ld+json">` with `"@type":"JobPosting"`). It carries title, location, datePosted and validThrough in plain text, even on JavaScript pages. Parse it first.
3. **ATS feeds** (plain JSON/XML): Personio `/xml`, Greenhouse `boards-api`, Lever `api.lever.co/v0/postings/<co>`, Workable widget API, Recruitee `/api/offers/`, SmartRecruiters, Ashby, Teamtailor `/jobs.rss`, BambooHR `/careers/list`, JOIN, Homerun, Softgarden, Jobylon, ReachMee, Varbi, HR-manager, Webcruiter, Deltek/Vantagepoint Hire (`*.hrsmart.com`, US AEC firms), Workday (`/wday/cxs/<tenant>/<site>/jobs` POST endpoint), iCIMS, Paylocity, ADP. Detect the ATS from links and script tags in the careers page.
4. **Headless browser** (Playwright via npm in a temp folder) for the rest: render, wait, read text. Only for firms whose page is JS and has no feed. Rate-limit; never bypass bot checks or CAPTCHAs.
5. Ads posted as PDFs or news posts: grep the site's news/blog listing for role words.
- Bulk work runs as Bash/python scripts, max 4 parallel requests, 1–2 s per host (SiteGround and Cloudflare ban bursts; verify suspected dead sites from a second network with a web-fetch agent before dropping).

### 3.3 Also record per firm
- `elsewhere`: every page where the firm's openings are listed (ATS board, profession board employer page, LinkedIn company jobs tab if public, Welcome to the Jungle, Stepstone, Indeed company page).
- `open_applications`: true if the careers page explicitly invites speculative applications, plus the address or form URL if shown (section 9).
- `internships`: true if the page describes an internship/stage/Praktikum programme even with no current ad.

## 4. Public employers (channel 3)
Read official portals with their search pages or feeds; record roles with `employer_type: public`.

| Country | Portals |
|---|---|
| UK | LGJobs, Jobs Go Public, Civil Service Jobs (planning), Planning Advisory Service, GLA / TfL careers, Homes England |
| IE | publicjobs.ie, local authority vacancies (LGMA), An Bord Pleanála / An Coimisiún Pleanála |
| NL | Werken voor Nederland (Rijksoverheid), werkenvoornederland.nl, gemeente portals (Amsterdam, Rotterdam, Utrecht, Den Haag), Provincies, waterschappen, Rijkswaterstaat |
| BE | Vlaanderen (vacatures.vlaanderen.be), Brussels talent.brussels, perspective.brussels, Wallonie, Antwerpen, Gent |
| FR | emploi-territorial.fr, Place de l'emploi public, agences d'urbanisme (FNAU network list), EPA/aménageurs (Grand Paris Aménagement, SPL), CAUE |
| DE | Interamt, service.bund.de, Stadt portals (Berlin, Hamburg, München…), Referendariat Städtebau (Oberprüfungsamt) |
| AT / CH | Stadt Wien jobs, Bund jobs; Swiss cantons and cities (Zürich, Basel, Genève), jobs.admin.ch |
| Nordics | Jobindex (DK kommuner), Offentligajobb / Platsbanken (SE), Finn / Jobbnorge (NO), Kuntarekry (FI) |
| South / East | Concorsi pubblici (Gazzetta Ufficiale, inPA), BOE oposiciones / empleo público (ES), BEP (PT), Polish BIP / urząd miasta, Czech IPR Praha |
| US | USAJOBS (series 0020 Community Planning), GovernmentJobs/NEOGOV, CalOpps, CalCareers, NYC Jobs, LA City / County, state DOTs, MPOs (AMPO list), transit agencies (MTA, LA Metro, WMATA), redevelopment authorities, Main Street programs |

## 5. Profession boards (channel 4)
- International: Dezeen Jobs, Archinect, World-Architects, Bustler, Devex, UN Careers / UN-Habitat, World Bank, EIB, ADB, IDB, GIZ, AFD, ISOCARP, IFLA.
- UK/IE: RTPI Jobs, Planning Jobs (Planning Resource), UDG jobs, Landscape Institute jobs, RIBA Appointments, IPI jobs (Ireland).
- NL/BE: BNSP vacaturebank, Architectenweb vacatures, NVTL, Stadszaken, VRP (BE).
- FR: Club Ville Aménagement, FNAU, APEC (urbaniste), Le Moniteur emploi, Urbanistes des territoires.
- DE/AT/CH: competitionline jobs (robots allow /de/jobs only), BauNetz Stellenmarkt, SRL Stellenmarkt, DASL, bdla, espazium (CH), FSU (CH), Architektenkammer boards.
- Nordics: Arkitektforeningen, Sveriges Arkitekter jobs, Arkitektnytt (NO), SAFA (FI).
- South/East: Archiportale lavoro, InfoJobs urbanista, Colegio de Arquitectos boards, Ordem dos Arquitectos, SARP/IUR (PL).
- US: APA Jobs Online and state chapter boards, Planetizen, CNU, ASLA JobLink, ULI, NACTO, Young Planners groups, Idealist, university planning job boards (MIT DUSP, Harvard GSD, Penn, UCLA, Berkeley post public listings).
- Respect each site's robots.txt and terms; prefer RSS/JSON feeds; never log in.

## 6. Specialist recruiters (channel 5)
List per country with URL and the kind of roles they handle; read their public job lists and record the ad as a role with `employer: "Anonymous (via <recruiter>)"` only when the ad is clearly urbanism and the city is stated. Examples to verify: UK Bespoke Careers, Allen & York, Penguin Recruitment, Calibre Search, Hays Planning, Sammons, Brightwater (IE); NL Yacht, Tergooi, Hays; DE Hays Architektur, Bauwens; US Bespoke Careers, Kimley-Horn style AEC recruiters, DesignGroup Staffing, Kaplan. Mark them as `recruiter` routes.

## 7. Schemes and calendars (channel 6)
Graduate schemes, traineeships and fellowships with their yearly window: UK Pathways to Planning, Civil Service Fast Stream, RTPI Future Planners, NL Rijkstraineeship, Gemeentelijke traineeships (Amsterdam, Rotterdam), BE Vlaamse overheid traineeship, FR concours d'ingénieur territorial, DE Referendariat Städtebau, US Presidential Management Fellows, Coro, Enterprise Rose Fellowship, AmeriCorps VISTA planning roles, city urban design fellowships (NYC DCP, LA), Europan (competition entry route for under-40s). Store `opens` / `closes` months where the page states them.

## 8. Hiring signals (channel 7, the hidden market)
Firms hire after they win. Record per firm a `signals` list with date and URL:
- Competition results: Europan, competitionline results, Concours (FR), Prijsvraag (NL), RIBA competitions, archdaily/dezeen competition winners, CNU Charter Awards, APA awards.
- Big commissions: public tender awards (TED/EU tenders award notices for "urban planning services" CPV 71400000, UK Find a Tender / Contracts Finder awards, US city council award agendas).
- New offices opened (firm news), mergers, funding.
Show on the firm page as "Recently won …" so a seeker can apply speculatively with a reason.

## 9. Speculative applications (channel 8)
Per firm: `open_applications` flag, the address or form if the firm's own page gives one, and the firm's stated language. Show a short "How to apply speculatively" note per country (portfolio size, language, CV norms) from country notes.

## 10. Routes per country (the "More ways in" list)
Merge sections 4–9 into `routes-<region>.json` with kinds: public_sector_portal, specialist_board, recruiter, graduate_scheme, traineeship, competition_results, network, alert_feed, university_portal. Aim: 8–20 verified routes for each of GB, IE, NL, BE, FR, DE, AT, CH, DK, SE, NO, FI, ES, IT, PT, PL, US.

## 11. Agent layout (fits the limits)
- The session allows 200 web searches across all agents. So: agents fetch known URLs directly (lists in this plan), and only route discovery may search. Give each agent a search allowance (e.g. 25).
- Max 5 agents at once, each capped at ~120 tool calls, each writing its file every ~25 items.
- Wave 1: (a) finish FR/BE/LU/NL sweep, (b) US West sweep, (c) US East sweep, (d) routes Europe (sections 4–7, 10), (e) routes US.
- Wave 2: (a) S/E Europe sweep, (b) public-portal role sweep Europe, (c) profession boards Europe, (d) signals sweep (section 8), (e) headless re-check of unread careers pages.

## 12. Site changes to support it
- Role `seen` date and a "fresh" marker (≤ 14 days); hide roles past `validThrough`.
- Firm page: "Recently won", "Open applications welcome", "Internship programme".
- Country page: "More ways in" grouped by kind, scheme calendar.
- Directory "Open roles" tab: filter by source (firm site / board / public), employer type, level, posted within N days.
- Optional later: saved searches and alerts using the artifact database (needs `artifact-capabilities` skill).

## 13. Refresh
Roles go stale within weeks. Re-run the firm sweep and board sweep every 2 weeks (a scheduled task can do it), drop roles not seen again, keep a `first_seen` / `last_seen` pair.
