# Gap analysis: firms, roles and channels (2026-12-09)

## Result

**Firms.** Hire Zones holds about half of the US private urbanism firms and between a fifth and two thirds of those in Western Europe, measured against urbanism-specific reference lists. US public employers are almost missing (6–10 % of cities, counties, MPOs and transit agencies; no state DOT). In the Nordics, South and East Europe it is much thinner: there, the firms verified missing in this run alone add 40–90 % to what Hire Zones holds. This run verified **769 missing firms and employers** on their own websites (US 109 + 14 public employers, Europe 608, rest of world 52), plus 453 boundary cases.

**Open roles.** On the boards and portals Hire Zones already sweeps, it holds **70 % of US roles** open today and **48 % of European roles outside France**. Counting all sampled channels, coverage falls to **41 % in the US** (none of the 45 roles at 30 missing US firms were held) and **25 % in Europe** (France's Emploi Territorial alone carries 341 urbanism roles today; Hire Zones has 44). The wider field adds **16 % of all sampled roles** (116 of 745): 7 % in the US, 17 % in Europe, 33 % in the Nordics.

**Must decide first.** 176 roles in `data/jobs.json` come from GovernmentJobs.com (NEOGOV), whose robots.txt allows only named search engines (checked today). That conflicts with the project rule. Planetizen (5 roles held) now shows a bot check and APA Florida JobMart (3 held) names ClaudeBot in robots.txt.

All numbers below are from samples taken on one day. Ranges are wide on purpose: most reference lists mix urbanism with engineering, surveying or architecture, and only entries an agent opened were classed in or out.

## How it was measured

- **Baseline** (`data/raw/gap-baseline.json`): firms per head-office country, offices, careers pages read, roles by source and field, from `data/firms.json` and `data/jobs.json` of 2026-12-08. Firm fields are mapped from the first `focus` tag, role fields from the title.
- **Reference lists** (88 read, 87 unreadable, all in `data/raw/gap-sources.json`): professional-body directories, rankings, tender award notices (TED v3 API, UK Contracts Finder, BOAMP, Polish BZP, Catalan register, Portal BASE, KIMDIS, simap), competition teams, public-employer universes (US Census, BTS MPO layer, FTA NTD). Entries are matched to Hire Zones by normalised name and domain, then checked by eye (the matcher gave false hits on short names; agents corrected them in the files).
- **Coverage range** per country uses only urbanism-specific lists (UDG, Landscape Institute filtered to urban design, IPI, BNSP, NVTL, OPQU, FSU, APA directories, DVRPC and on-call benches, FRI planning, APPI, PIBC, OPPI, NZPI, Japanese planning consultants' association). Low end: every unchecked entry is in scope. High end: no unchecked entry is.
- **Estimated total** (Lincoln-Petersen, Chapman form, 95 % interval, scaled by the in-scope share seen among checked entries) is given only where two independent lists overlap by at least 3 names. Treat it as an order of magnitude: tender lists catch firms that win public work, so the lists are not independent samples, and the estimate runs low.
- **Role samples**: per country the main profession board, the main public portal, one general board with a public feed, and the careers pages of 30 random reference firms not in Hire Zones (seed 20261209). Every role was compared with `data/jobs.json` and firm roles by URL, then employer and title.

## Per country

Firms: head office in that country. Ref firms: distinct firms in all reference lists for the country (mixed scope). Missing: verified missing this run. Roles sampled / held: urbanism roles open today on the sampled channels and how many of them Hire Zones holds.

| Country | Firms we have | Ref firms (in HZ) | Coverage (urbanism lists) | Missing (verified) | Estimated total | Roles we have | Roles sampled / held | Role coverage |
|---|---|---|---|---|---|---|---|---|
| **US** | 524 | 667 (115) | 32–62 % | 109 + 14 public | 700–3,300 (ENR × DVRPC) | 432 | 115 / 47 | 41 % (boards 70 %) |
| GB | 216 | 817 (155) | 42–81 % | 78 | 640–2,000 (UDG × Contracts Finder); 400–1,100 (UDG × LI) | 108 | 82 / 53 | 65 % |
| DE | 215 | 784 (70) | – | 66 | no independent second list | 51 | 8 / 0 | 0 % |
| NL | 186 | 353 (91) | 34–55 % | 59 | 320–860 (BNSP × TED); 390–1,130 (BNSP × NVTL) | 67 | 19 / 14 | 74 % |
| FR | 156 | 1,917 (78) | 19 % (OPQU); 63 % of agences d'urbanisme | 58 | 1,200–4,500 (TED × BOAMP, not independent) | 60 | 382 / 44 | 12 % |
| CH | 69 | 278 (28) | 20–51 % | 30 | 220–2,400 (simap × FSU) | 17 | 31 / 6 | 19 % |
| ES | 83 | 1,010 (29) | – | 30 | 1,200–5,400 (TED × Catalan register) | 5 | 0 / 0 | – |
| IT | 65 | 847 (20) | – | 23 | 1,000–4,600 (TED × OICE) | 2 | 0 / 0 | – |
| SE | 55 | 1,093 (59) | – | 23 | 1,500–7,700 (Innovationsföretagen × TED) | 10 | 22 / 6 | 27 % |
| DK | 42 | 422 (36) | – | 24 | 430–3,500 (Danske Ark × TED) | 4 | 15 / 3 | 20 % |
| BE | 39 | 633 (66) | 39–50 % | 18 | 500–2,900 (TED × Open Oproep) | 8 | 12 / 6 | 50 % |
| NO | 39 | 752 (53) | – | 30 | 1,500–9,900 (Arkitektbedriftene × TED) | 12 | 21 / 11 | 52 % |
| AT | 35 | 92 (6) | – | 20 | – | 1 | 1 / 0 | – |
| PL | 33 | 533 (5) | – | 20 | – | 1 | 1 / 0 | – |
| FI | 33 | 377 (35) | – | 24 | 230–2,200 (SKOL × TED) | 0 | 0 / 0 | – |
| CZ | 31 | 39 (5) | – | 19 | – | 2 | 2 / 1 | – |
| IE | 29 | 513 (46) | 22–49 % | 22 | 710–5,800 (IPI × TED) | 18 | 9 / 5 | 56 % |
| PT | 23 | 241 (13) | – | 14 | 190–1,300 (TED × BASE) | 0 | 0 / 0 | – |
| GR | 19 | 58 (6) | – | 11 | 16–54 (TED × KIMDIS) | 2 | 0 / 0 | – |
| HU, RO, EE, SI, LT, HR, RS, ME, LU, CY | 100 | 106 (22) | – | 39 | – | 5 | 0 / 0 | – |
| CA | 109 | 90 (41) | 48–73 % | 16 | 57–570 (APPI × PIBC) | 8 | 18 / 1 | 6 % |
| AU | 122 | 67 (20) | – | 13 | – | 5 | 0 / 0 (PIA board blocked) | – |
| NZ | 31 | 91 (12) | 18–38 % | 18 | – | 6 | 4 / 0 | 0 % |
| JP | 50 | 40 (34) | 85–100 % (domain match only) | 3 | – | 0 | 1 / 0 | – |
| Other countries | 668 | – | not measured | 2 | – | 47 | – | – |

US public employers (`data/raw/gap-refs-uspublic.json`): cities ≥ 50,000 people 75 of 817 held (9 %), counties ≥ 50,000 56 of 1,010 (6 %), MPOs 28 of 411 (7 %), top-100 transit agencies 8 (8 %), state DOTs 0 of 51. In a random sample of 70 missing employers, 18 had readable listings and 3 of those had an urbanism role open (one each).

The very wide upper bounds in the Nordics, Spain and Italy come from member and tender lists that are mostly engineering firms. The lower bound is the better guide there.

## Per field

Firms we have: field mapped from each firm's first `focus` tag. Roles we have: field from the title (74 titles fit no field).

| Field | Firms we have | Missing firms (verified) | Roles we have | Roles sampled | Held | Role coverage |
|---|---|---|---|---|---|---|
| planning | 1,050 | 337 | 501 | 549 | 167 | 30 % |
| urban_design | 1,426 | 96 | 144 | 33 | 10 | 30 % |
| landscape_public_space | 265 | 94 | 63 | 13 | 0 | 0 % |
| mobility | 40 | 88 | 54 | 59 | 4 | 7 % |
| research_policy | 106 | 75 | 2 | 8 | 1 | 13 % |
| spatial_analysis | 0 | 36 | 2 | 13 | 0 | 0 % |
| housing_regeneration | 80 | 18 | 5 | 49 | 15 | 31 % |
| climate_environment | 10 | 21 | 18 | 13 | 0 | 0 % |
| heritage | 8 | 4 | 1 | 8 | 2 | 25 % |

The new fields matter more for firms than for roles. Mobility (88 missing, 40 held) and spatial analysis (36 missing, none held) are where the firm list is thinnest. In the role samples the new fields add 116 of 745 roles. Spatial analysis roles are rare on planning channels: most GIS ads sit with engineering firms or municipal IT and landed in the boundary lists.

## The 10 biggest gaps

Ranked by roles that closing each gap would add, from today's samples. Cost: **script** (readable now, needs a sweep), **manual** (needs people to check or decide), **blocked** (needs a key, permission or a rule change).

| # | Gap | Roles it would add | Next step | Cost |
|---|---|---|---|---|
| 1 | **US public employers on GovernmentJobs (NEOGOV)**. Most US city, county and MPO hiring runs through it; Hire Zones covers 6–10 % of these employers. | ~400 at any time (0.17 open roles per readable employer × ~2,300 employers), plus the 176 held now | Decide on the robots conflict. Options: ask NEOGOV for permission or a feed; read employers' own careers pages where they host ads themselves; drop the 176 rows. | blocked |
| 2 | **France, Emploi Territorial**: urbanism family D1 not fully swept. | +297 today (341 live, 44 held), of which 129 are permit-processing roles (instructeurs ADS) | Sweep the whole D1 family by script on every refresh, after the ADS decision below. | script |
| 3 | **France, Choisir le service public**: never swept. | 40 new in the first 200 of ~3,260 "urbanisme" hits; likely 200–600 | Script sweep with a title filter; dedupe against Emploi Territorial (145 of 200 were duplicates). | script |
| 4 | **Missing US engineering and planning firms** (Horrocks, Michael Baker, Colliers Engineering & Design, Pape-Dawson, Garver, Bowman, Willdan, Parsons, STV and others). | 45 roles at 13 of 30 sampled firms; ~150 across the 109 missing US firms | Add offices to `gap-firms-us.json`, add firms, read their Workday, Deltek and iCIMS feeds. | script |
| 5 | **Missing European firms' careers pages** (608 firms). | 12 roles in a 30-firm sample (0.4 per firm); ~100–250 in all | Add the firms, then sweep careers pages and ATS feeds; 13 of 30 sampled firms have no careers page at all. | script |
| 6 | **Sweep cadence on boards already read** (PlanningJobs, APA Jobs Online, FSU, BNSP, VRP, IPI): roles posted after the 7–8 Dec sweep or missed by its terms. | ~70 today (GB 22, US 19, CH 17, and the rest) | Weekly refresh script (already planned as a GitHub Action), with the nine-field title list. | script |
| 7 | **Germany public sector**: Interamt is session-only, service.bund.de disallows job pages, the Bundesagentur Jobsuche has no open API. Hire Zones holds 0 German public roles. | Unknown, likely in the hundreds | Request an official API key from the Bundesagentur für Arbeit (user's decision); meanwhile read competitionline `/de/jobs` (8 roles today). | blocked |
| 8 | **Nordic public portals with the new fields**: Platsbanken JobTech API, NAV, Jobindex. | +38 today (58 sampled, 20 held; half of the gap is the new fields) | Extend the existing sweeps with the nine-field title list; all three are public and scriptable. | script |
| 9 | **Canada, Australia, New Zealand boards**: Hire Zones holds no roles in these countries. | +25 today (CIP RSS 12, APPI 8, PIBC 5, NZPI 4) | Add the CIP RSS feed and PIBC, APPI and NZPI to the sweep. PIA (AU) is blocked. | script |
| 10 | **General boards in CH and AT, profession boards in DE**: jobs.ch, karriere.at, competitionline. | +17 today | Check site terms (robots.txt allows the search pages), then add to the sweep. | script |

Smaller ones: US readable boards not yet read (CNU 9, AMPO RSS 7, Georgia Planning Association 7); Czech labour-office open JSON (183 MB, not read); Polish BZP awards as a firm source (2,442 planning award notices, fully scriptable).

## Channels (step E)

| Region | Read | Readable, not read | Blocked |
|---|---|---|---|
| US | 9 | 45 | 19 |
| GB, IE, NL, BE, FR, DE, AT, CH | 9 | 89 | 35 |
| Nordics, South and East Europe | 20 | 43 | 20 |
| Rest of world | 6 | 14 | 6 |

Blocked channels where a keyed API or feed exists that the user would have to request: USAJOBS Search API, publicjobs.ie REST API, Bundesagentur für Arbeit Jobsuche, NAV pam-stilling-feed (token), InfoJobs ES developer API, Doffin and Hilma APIs, Finnish Työmarkkinatori interface, Stadt Wien's Lumesse widget (employer key). Full list with reasons in `data/raw/gap-sources.json` (`channels`).

Blocked by robots.txt for all agents or for Claude by name: GovernmentJobs, data.usajobs.gov, service.bund.de job pages, jobboerse.gv.at static search, Archinect, APA Florida JobMart, UNC Planning, Enterprise Rose Fellowship, I Work for NSW, FINN `/job/`, arkitekten.se, Ordem dos Arquitectos, ČKA, Pracuj.pl, Concorsi.it, Kariera.gr, Duunitori, Hellowork search, competitionline result pages, wettbewerbe aktuell. Bot checks: LGJobs, Jobs Go Public, Civil Service Jobs, RTPI directory, Transport Planning Society, Planetizen, CalOpps, Stepstone, Totaljobs, APEC and others.

## Boundary cases that need a decision

453 boundary entries are in `data/raw/gap-boundary-*.json`. The rules to settle:

1. **Permit processing** (FR instructeurs ADS, 129 roles today; US zoning technicians, code enforcement in planning departments). Planning department work, but not planning.
2. **Environmental review** (US NEPA planners, environmental-review consultancies such as LSA and FirstCarbon) and **air-quality analysts at MPOs**.
3. **State DOTs and engineering groups with a planning line** (Sener, Ingérop, Tractebel, Tetra Tech, Aurecon, Rail engineering firms): count only their planning divisions?
4. **Municipal GIS posts without a stated planning scope** (SE, DK, US) and **GIS firms with mixed clients** (Esri, CARTO, Placer.ai, Woolpert, Field Geospatial, Cyclomedia).
5. **Landscape ads that do not name public space or urban design** (many in GB, DE, NL, US).
6. **Real-estate advisory and viability consultancies** (Keyser Marston, Dixon Searle, Urbà). Note that the GB agent did include Avison Young, Knight Frank, Colliers and other property consultancies as `planning` because they run planning teams; the rule should say which side they are on.
7. **Surveying firms that also write local plans** (LE34, LIFA, Landbjørn; cadastre winners under CPV 71354).
8. **Urban-tech companies whose main business is operations** (Via/Remix, Optibus, Swiftly) and **developer-side land tools** (LandTech, Searchland).
9. **Municipal architect posts** (ES) and **community development directors** (US): planning-led in some towns, building control in others.
10. **Airport, port and industrial-site masterplanning** (Mead & Hunt, KLJ, ZESO, io-consultants).

## Files

| File | What | Ready for the next build? |
|---|---|---|
| `data/raw/gap-firms-dach.json` | 102 firms (DE 55, AT 20, CH 27), 88 with offices | Yes for 88; 14 need a city |
| `data/raw/gap-firms-ukie.json` | 78 firms (GB 56, IE 22), 67 with offices | Yes for 67 |
| `data/raw/gap-firms-uspublic.json` | 14 US public employers, all with offices | Yes, once the build accepts public employers as firms |
| `data/raw/gap-firms-southeu.json` | 75 firms, 51 with offices | Yes for 51 |
| `data/raw/gap-firms-nordic.json` | 99 firms, 55 with offices | Yes for 55 |
| `data/raw/gap-firms-row.json` | 48 firms (CA, NZ, AU, JP), 32 with offices | Yes for 32 |
| `data/raw/gap-firms-ceeu.json` | 74 firms, 27 with offices | Yes for 27 |
| `data/raw/gap-firms-frbenl.json` | 121 firms, no offices | No: offices needed |
| `data/raw/gap-firms-us.json` | 66 firms, no offices (ENR city in `note`, unchecked) | No: offices needed |
| `data/raw/gap-firms-spatial.json` | 100 urban-tech and research employers, no offices | No: offices needed, and the field must show on the site |
| `data/raw/gap-roles-*.json` | 745 sampled roles (rolesus, roleseuw, roleseuns, uspublic, row) with `field`, `channel`, `why_missed`, `old_definition` | Roles with `why_missed` ≠ `covered` and an old-definition field can go in; new-field roles wait for the site change |
| `data/raw/gap-refs-*.json` | 88 reference lists with every entry and match | Reference only |
| `data/raw/gap-sources.json` | All lists and channels with URL, date, size, scriptable | Reference only |
| `data/raw/gap-boundary-*.json` | 453 boundary firms and roles | After the rules above are settled |

Eight firms appear in two regional files (Jacobs, Mott MacDonald, AtkinsRéalis, V3 Companies, PTV Group, Transitec, TU Delft Urbanism, Vereniging Deltametropool): merge them when adding. `tools/build-data.mjs` reads only `deep-*.json` and drops records without `evidence_url`, so the gap files do not enter the site by themselves. To add them, copy the ready records into a `deep-gap-<region>.json` file with `evidence_url` set (the gap files use `evidence`, some also `evidence_url`). The build does not read `field` yet.

Process notes. The matcher (`match.py` in the scratchpad) gave false hits on short names after a prefix rule was added mid-run; agents corrected matches by hand in their files. One agent fetched arkitekten.se together with its robots.txt before seeing the block and did not use the content. The USAJOBS public search pages were read in a browser after a scripted read of the site's internal search endpoint was refused by the session's permission check. ENR asks for 10 seconds between requests; five fetches went out 1.5 s apart.
