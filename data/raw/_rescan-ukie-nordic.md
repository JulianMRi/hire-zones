# Re-scan UK, IE and Nordics, 2026-12-17 (region tag `ukie-nordic`)

Countries: GB, IE, SE, NO, DK, FI, IS. Only new files in `data/raw/`; no build, no change to `data/*.json`.

## Counts

| | |
|---|---|
| Roles checked (entries in firms.json `roles` and jobs.json, 131 distinct URLs) | 150 (GB 106, IE 18, NO 12, SE 10, DK 4; FI and IS have none) |
| Open | 118 |
| Closed | 31 (30 in `closed-ukie-nordic.json`, plus Lanpro "Principal Planner", see below) |
| Unknown | 1 (SLR Consulting, Workday returned HTTP 429) |
| Careers pages re-read (entries in the careers file) | 231 of 273 firms with `careersChecked` and a careers URL in these countries (272 distinct URLs) |
| Roles listed in the careers file (all current own-site roles of those firms) | 78 |
| New roles from careers pages (not in data before) | 6 (Asplan Viak 2, CSR 2, Origin3 1, Lichfields 1) |
| New board postings | 76 (PlanningJobs 36, Jobindex 15, Platsbanken 13, IPI 5, NAV 5, UDG 2) |

Not re-read (42, left out of the careers file): 14 pages refused or unreachable (5plus Architects, CEBRA robots.txt, Chapman Taylor 403, CSA Environmental, Holder Mathias, KPF 429, LDA Design 520, Lemay 403, Lifschutz Davidson Sandilands, Marrons, Perkins&Will robots.txt, Powell Dobson, SLA, SLR 429 and others) and 28 whose listing is rendered by JavaScript or an ATS I could not read statically (Workday, Recruitee, Jobylon, Teamtailor, Personio, HR-manager, Pinpoint, BambooHR widgets and similar). None of these had roles in the data except SLR (kept as unknown, not as closed).

## How closure was decided
- PlanningJobs: the ad page says "This job has closed - Applications are no longer being accepted" (22 roles). All 22 are also missing from `sitemap-jobs.xml`; all 49 open ones are in it.
- Platsbanken: JobTech API `/ad/<id>` returns 404 (3 roles: Ånge, Ludvika, Trafikverket). The other 4 are listed with deadlines in January 2027.
- NAV (arbeidsplassen.nav.no): page JSON has `status`. Nordland fylkeskommune is STOPPED (expired 2026-12-09). Four more expire today or tomorrow (Ørnes/Avdeling for plan and Holmestrand 17 Dec, Gjøvik x2 18 Dec) and are counted as open.
- Jobindex: "Annoncen er udløbet" (2 roles: Hørsholm, Aarhus Kommune).
- Own site: Carter Jonas ad URL returns 404; Boyer "Senior / Principal Planner" still loads on Teamtailor but is not in the firm's live `jobs.rss` (the 4 graduate planners are).
- Lanpro "Principal Planner" is no longer on the careers page, but its URL is the careers page, which still carries the open Senior Planner (Birmingham, posted 13-12-2026). It is therefore NOT in the closed file (the coordinator would otherwise kill the live role). The careers file already leaves it out.

## Odd things / for the coordinator
- The build replaces a firm's own-site roles with the roles of the newest file. Arup: only its 3 known UK roles are listed (its job site was not enumerated), so Arup may have more roles than shown.
- Gillespies: BambooHR still lists ids 127 and 128 (Senior Landscape Architect) with the label "End of Contract"; counted open, may be stale.
- Alan Baxter: careers page still lists Associate Urban Designer, but the linked PDF dates from March 2025; counted open.
- The Tarson ads on PlanningJobs (6) are recruiter ads with the client not named; employer written "Tarson (recruitment agency, client not named)", type `other`. Drop them if the site should not carry anonymous recruiter ads.
- Cities left empty where the ad gives none: Fehily Timoney (IE, 2), Origin3 (GB), Asplan Viak mobility planner (five cities), Sweco Trafikplanlægger (DK), Carter Jonas Senior Planner (street name only).
- Jobindex search results carry no posting dates, so `posted` is null for all 15; Jobindex was read through its public search page (robots.txt allows it).
- NAV search API (`/stillinger/api/search`, robots.txt allows everything) returned HTTP 429 after about 9 queries, so the NAV sweep is partial (arealplanlegger, byplanlegger, kommuneplanlegger, samfunnsplanlegger/-planleggar, reguleringsplan, byplan, arealplan, "planlegger plan og bygg"). Queries for byutvikling, transportplanlegger, kulturminne, GIS, landskapsarkitekt were refused and are worth a rerun.
- Platsbanken (JobTech API) was queried with 20 terms; FI and IS have no roles in the data and were not swept (no Finnish or Icelandic board is among the sources already used; Finnish and Icelandic careers pages that were readable are in the careers file with empty role lists).
- PlanningJobs: the site says 235 jobs are open; the sitemap lists 75. I used the sitemap plus the regional pages.
- Open-application flags in the careers file are taken from phrases on the static page text (strict phrase match, evidence quoted); contact is a shared mailbox or the careers URL. Internships flag: page mentions internship, placement, work experience, trainee, apprentice and similar. Both are page-text matches and not read page by page.
- IPI "Senior Executive Planner, Longford County Council" is still listed but its closing date was 3 Dec 2026; not added.
- Maidstone "Garden Community Project Manager" is on both PlanningJobs and UDG; added once (PlanningJobs).
- UDG "Heritage & Design Manager, Manchester" closes today (17 Dec).

## Boundary cases (not in the data), one line each

- Cambridgeshire County Council, Archaeological Officer (NSIPs): archaeology, not planning (https://www.planningjobs.com/archaeological-officer-nsips-cambridgeshire-county-pj20867)
- Savills, Associate Economist: economist, not planning (https://www.planningjobs.com/associate-economist-savills-pj20995)
- Pegasus Group, Associate level Landscape Planner - Bristol/Cirencester Office: landscape planner (LVIA/landscape consultancy), ad does not name public space or urban design (https://www.planningjobs.com/associate-level-landscape-planner-bristolcirencester-office-pegasus-group-pj20640)
- Pegasus Group, Associate level Landscape Planner - Edinburgh Office: landscape planner (LVIA/landscape consultancy), ad does not name public space or urban design (https://www.planningjobs.com/associate-level-landscape-planner-edinburgh-office-pegasus-group-pj20641)
- Land Use Consultants, Consultant Landscape Planner: landscape planner at environmental consultancy (https://www.planningjobs.com/consultant-landscape-planner-land-use-consultants-pj20625)
- Tetra Tech, Environmental Planning Consultant: EIA/environmental consultant, not clearly urban or land-use planning (https://www.planningjobs.com/environmental-planning-consultant-tetra-tech-pj20703)
- Lancashire County Council, Monitoring and Enforcement Officer Development Management: condition monitoring and enforcement; boundary of statutory planning (https://www.planningjobs.com/monitoring-and-enforcement-officer-development-management-lancashire-county-pj21101)
- Charnwood Borough Council, S106 Developer Contributions Monitoring Officer: S106 monitoring officer; finance/legal side of planning (https://www.planningjobs.com/s106-developer-contributions-monitoring-officer-charnwood-borough-pj21208)
- SLR Consulting, Senior EIA Consultant: EIA consultant, environmental assessment not planning (https://www.planningjobs.com/senior-eia-consultant-slr-consulting-pj20614)
- Purcell, Senior Heritage Consultant: heritage consultant at conservation architects, not a planning-authority role (https://www.planningjobs.com/senior-heritage-consultant-purcell-pj20620)
- Lanpro Services, Technical Director: landscape architecture technical director, ad does not name public space (https://www.planningjobs.com/technical-director-lanpro-services-pj20909)
- Egis, Technical Director - Planning & Environmental Impact Assessment (EIA): EIA technical director (UK-wide), environmental assessment (https://www.planningjobs.com/technical-director-planning-environmental-impact-assessment-eia-egis-pj20954)
- Model Works, Senior Associate, Landscape and Visual Impact Assessment (LVIA) specialist: LVIA specialist, landscape/visual assessment not planning (https://ipi.ie/become-a-planner/job-listing/senior-associate-landscape-and-visual-impact-assessment-lvia-specialist-model-works/)
- Halmstads kommun, Lokalplanerare: Lokalplanerare, Halmstad: likely premises planner, ad not read in full (https://arbetsformedlingen.se/platsbanken/annonser/31850548)
- Aktiebolaget Borlänge Energi, Stadsmiljöplanerare: Stadsmiljöplanerare at an energy company (https://arbetsformedlingen.se/platsbanken/annonser/31781637)
- Sävsjö kommun, Mark- och exploatering: Mark- och exploatering (land development) (https://arbetsformedlingen.se/platsbanken/annonser/31713720)
- Enköpings kommun, Bygglovschef: Bygglovschef (building permits) (https://arbetsformedlingen.se/platsbanken/annonser/31860829)
- Nynäshamns kommun, Enhetschef till Planering och Utveckling: Enhetschef Planering och Utveckling: unclear subject (https://arbetsformedlingen.se/platsbanken/annonser/31849238)
- Stockholm Vatten AB, Stadsbyggnadsstrateg för enheten strategi och analys: Stadsbyggnadsstrateg at water utility (https://arbetsformedlingen.se/platsbanken/annonser/31851844)
- Karlstads kommun, GIS-ingenjör: GIS-ingenjör Karlstad: generic municipal GIS (https://arbetsformedlingen.se/platsbanken/annonser/31821056)
- Helsingborgs kommun, Två erfarna GIS-ingenjörer som vill jobba med smart samhällsbyggnad.: GIS-ingenjörer Helsingborg: smart samhällsbyggnad, unclear planning link (https://arbetsformedlingen.se/platsbanken/annonser/31843927)
- Upplands-Bro kommun, Landskapsarkitekt: Landskapsarkitekt Upplands-Bro: ad not checked for public space (https://arbetsformedlingen.se/platsbanken/annonser/31808247)
- Uppsala Vatten och Avfall AB, Samordnare till samhällsutveckling: Samordnare samhällsutveckling at water/waste utility (https://arbetsformedlingen.se/platsbanken/annonser/31833090)
- Tibro kommun, Trafikplanerare med chefsuppdrag: Trafikplanerare med chefsuppdrag Tibro: ad not read (https://arbetsformedlingen.se/platsbanken/annonser/31865344)
- Jurek Recruitment & Consulting AB, Trafikstrateg till Tjörns kommun: Trafikstrateg via recruiter (https://arbetsformedlingen.se/platsbanken/annonser/31841684)
- Uppsala kommun, Trafik- och markupplåtelseplanerare - Stadsbyggnadsförvaltningen: Trafik- och markupplåtelseplanerare (permits) (https://arbetsformedlingen.se/platsbanken/annonser/31785392)
- Academic Work Sweden AB, Exploateringsingenjör till Staffanstorps kommun!: Exploateringsingenjör (land development) (https://arbetsformedlingen.se/platsbanken/annonser/31858816)
- Nacka kommun, Projektledare exploatering: Projektledare exploatering (https://arbetsformedlingen.se/platsbanken/annonser/31866063)
- Västerås kommun, Projektledare inom exploatering: Projektledare inom exploatering (https://arbetsformedlingen.se/platsbanken/annonser/31862458)
- Nyköpings kommun, Projektledare Exploateringsenheten: Projektledare Exploateringsenheten (https://arbetsformedlingen.se/platsbanken/annonser/31804542)
- Nittedal kommune, Seniorrådgiver- samfunns- og eiendomsutvikler: Seniorrådgiver samfunns- og eiendomsutvikler: property development, subject unclear (https://arbeidsplassen.nav.no/stillinger/stilling/be0dbfa5-b672-4469-97a1-b7e9a677b15e)
- Ullensvang kommune Kultur, næring og samfunn, 100% stilling som verksemdsleiar ved Samfunnsutvikling: Verksemdsleiar (manager of a unit) Samfunnsutvikling (https://arbeidsplassen.nav.no/stillinger/stilling/e42a5334-5a42-4a9d-be4b-4a4791510e6b)
- Innsikt, data og analyse i Ruter AS, Vil du bruke analyser til å forme framtidens transportsystem?: transport analysis role (data/analysis), ad not read in full (https://arbeidsplassen.nav.no/stillinger/stilling/51ce16b6-175d-4702-a23c-d04ac7eca987)
- Odense Kommune, Proceskoordinatorer til lokalplanlægning i By- og Kulturforvaltningen: Proceskoordinatorer til lokalplanlægning, Odense: process coordination, not planner (https://www.jobindex.dk/vis-job/r14146581)
- Københavns Kommune, Akademiker til enheden Byudvikling og Koordinering i Klima-, Miljø- og Teknikforvaltningen: Akademiker Byudvikling og Koordinering, København: unclear content (https://www.jobindex.dk/vis-job/r14156422)
- Københavns Kommune, Jurist med planretlig erfaring til Området for Byudvikling i Klima-, Miljø- og Teknikforvaltningen, København: Jurist planret, København: legal role (https://www.jobindex.dk/vis-job/r14156429)
- Holstebro Kommune, GIS og geodatakonsulent til Team Stab: GIS og geodatakonsulent Holstebro: generic municipal GIS (https://www.jobindex.dk/vis-job/r14156647)
- Aalborg Universitet, Postdoc in developing spatial models (GIS) for energy planning: Postdoc spatial models for energy planning: energy, not urban (https://www.jobindex.dk/vis-job/r14156973)
- Albertslund Kommune, Direktør for Børn, By og Fælleskaber: Direktør Børn, By og Fælleskaber: director of mixed department (https://www.jobindex.dk/vis-job/h1725451)
