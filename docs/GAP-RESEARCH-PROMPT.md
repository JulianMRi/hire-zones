# Prompt: deep gap analysis of urbanism firms and roles

Paste everything below the line into a new Claude Code session opened in this repository.

---

Continue "Hire Zones" (repository JulianMRi/hire-zones). Read `CLAUDE.md`, `docs/NEXT-PROMPT.md`, `docs/JOBS-RESEARCH-PLAN.md` and `data/raw/_JOBS-BRIEF.md` first.

This is a long research run. The deliverable is a **gap analysis**: which firms, employers, roles and job channels in the urbanism field are missing from Hire Zones, how large each gap is, and how to close it. Cover the whole world, but give the **US and Europe about 80 % of the effort** and go deep there. Take as long as the work needs.

## 1. The field is wider than urban design and planning

Until now we counted urban design, urban planning, masterplanning and public space. From this run on, urbanism also includes the roles below, as long as their subject is cities, towns, regions or land use. Tag every firm and role you find with one `field` value.

| `field` | Included (examples, any language) |
|---|---|
| `urban_design` | urban designer, masterplanner, Städtebauer, stedenbouwkundige, urbaniste, public space designer |
| `planning` | urban, town, regional, strategic, statutory and policy planner, planning officer, planning consultant, development planner, Raumplaner, planoloog, chargé d'études urbanisme |
| `spatial_analysis` | GIS analyst or specialist in planning, spatial or geospatial analyst, urban data analyst or scientist, urban analytics, location intelligence for cities, land-use or urban remote sensing, 3D city or digital-twin modeller, planning research or demographic analyst, analyste SIG urbanisme, GIS-specialist ruimtelijke ordening, Geoinformatiker Stadtplanung |
| `mobility` | transport and mobility planner, transport modeller, active-travel planner, transit planner, traffic planner when the work is network or street planning |
| `housing_regeneration` | housing and community development planner, regeneration and neighbourhood manager, real-estate development planner at a public or non-profit body |
| `climate_environment` | climate adaptation and resilience planner for cities, environmental or green-infrastructure planner, urban heat or flood-risk planner |
| `landscape_public_space` | landscape architect only when the ad names public space, urban design or masterplanning |
| `heritage` | conservation or heritage planner, townscape officer |
| `research_policy` | urban researcher or policy analyst at a think tank, university lab, NGO or international organisation |

Not included: pure building architecture, interiors, BIM modelling, civil or road design without planning, GIS for utilities, telecoms, oil, mining or defence, generic data science, real-estate brokerage, land surveying and cadastre.

When a role sits on the boundary, keep it in a separate `boundary` list with one line on why, so we can decide the rule together.

Before collecting, update the scope rule in `CLAUDE.md` and the title list in `data/raw/_JOBS-BRIEF.md` to this table, and say so in the report. Do not change `app.js` in this run. Showing the new fields on the site is a separate task.

## 2. Hard rules (unchanged)

- Only facts seen on the firm's own website, the job ad itself or the official portal. Never invent a firm, role, office, city, date or salary. Leave a field empty rather than guess.
- A "missing firm" counts only once you have opened its own website and seen that it does urbanism work as defined above (note the evidence URL).
- Respect robots.txt and site terms. Prefer JSON or RSS feeds and job-system APIs. Never log in, never bypass bot checks or CAPTCHAs, never create accounts or API keys, rate-limit requests (max 4 parallel, 1–2 s per host).
- Do not change `data/firms.json`, `data/jobs.json` or the site in this run. Results go into new files in `data/raw/` and `docs/`.

## 3. Method

### Step A: baseline (no web access)

From `data/firms.json` and `data/jobs.json`, count per country and per field: firms, offices, firms with a careers page read, roles by source (firm site, job system, board, public portal). Map today's firms and roles to the new `field` values from their `focus` and role titles. This is the "what we have" column of every table in the report.

### Step B: reference lists (what exists)

For each country, build independent lists of firms and employers that do urbanism work, from sources that do not depend on our own method. Record for each list its source URL and date. Examples to check (verify each exists and is readable before relying on it):

- Professional bodies: RTPI consultancy directory, UDG practice directory, APA consultant listings, AICP, CNU, BNSP bureaus (NL), SRL and Architektenkammer directories (DE), FSU (CH), FNAU agencies list and OPQU qualified urbanistes (FR), VRP (BE), Sveriges Arkitekter, Arkitektforeningen, SAFA, colegios and ordens in ES, IT, PT, SARP and TUP (PL).
- Rankings and surveys: ENR Top 500 Design Firms, Building Design WA100, Planning magazine consultancy survey (UK), AJ100.
- Public awards: TED award notices for CPV 71400000 (urban planning services), 71410000, 71335000 and 71354000 (mapping), UK Find a Tender and Contracts Finder awards, US city and MPO consultant awards.
- Competition results: Europan, competitionline, concours (FR), prijsvragen (NL), RIBA competitions.
- Spatial analysis and urban tech: Esri partner directories filtered to government and planning, OGC members, urban-tech and smart-city association member lists, mobility-data firms named in public tenders.
- Public employers: all municipalities above 50,000 people, regional and metropolitan bodies, MPOs (AMPO list), transit agencies, state DOTs, national planning agencies, development agencies (EPA in FR, Homes England, Rijkswaterstaat).
- Research and international: university urban labs, think tanks, UN-Habitat, World Bank, EIB, development banks.

### Step C: firm gap

Match every reference list against our firms by name and domain (normalise names, legal suffixes and accents). For each country and field:

- coverage = share of reference firms already in Hire Zones;
- where two independent lists overlap, estimate the total number of firms with the Lincoln-Petersen estimate (N ≈ n1 × n2 / overlap) and show it as a range, not a single number;
- list the missing firms, ranked by size (offices, staff if the firm states it) and by how many lists name them. Verify the top ones on their own websites (aim for at least the top 50 per large country: US, GB, DE, FR, NL, ES, IT, and the top 20 for other European countries).

### Step D: role gap

Measure how many open roles we miss and where they come from:

1. Take a fixed sample of channels per country: the main profession board, the main public portal, one general board with a public feed, and the careers pages of 30 random reference firms not yet in Hire Zones.
2. Collect every urbanism role (all `field` values) open there today.
3. Compare with `data/jobs.json` and the roles in `data/firms.json`: share already covered, share missing, and why (firm not listed, careers page not read, channel not swept, field not counted until now).
4. Show separately how many roles the wider field adds (spatial analysis, mobility and the other new fields) compared with the old definition.

### Step E: channel gap

For each country, which job channels from `docs/JOBS-RESEARCH-PLAN.md` sections 4–10 we read, which we could read but have not, and which are blocked (script-only, bot check, login). For blocked ones, say whether a public feed or API exists that needs a key the user would have to request.

## 4. How to run it

- Work in waves of at most 5 parallel subagents, each with a narrow brief, its own output file and a cap of about 120 tool calls. Each writes its file every 25 items.
- Suggested waves: (1) baseline plus US reference lists, GB plus IE, DACH, FR plus BE plus NL; (2) Nordics, South Europe, Central and East Europe, spatial analysis and urban tech worldwide, public employers US; (3) role samples US and Europe; (4) rest of the world, lighter.
- Web search is limited (about 200 searches per session across all agents). Fetch known URLs directly. Use search mainly to find reference lists.
- Bulk fetching runs as Bash or Python scripts in the scratchpad.

## 5. Output

1. `docs/GAP-REPORT.md`, result first:
   - one paragraph with the headline numbers (estimated coverage of firms and of open roles, US and Europe separately);
   - table per country: firms we have, reference firms, coverage, estimated total, roles we have, roles found in the sample, coverage;
   - table per field: the same, so the size of the new fields is visible;
   - the 10 biggest gaps, ranked by how many roles closing each would add, each with the concrete next step and its cost (script, manual, blocked);
   - the boundary cases that need a decision.
2. `data/raw/gap-firms-<region>.json`: verified missing firms in the shape of the existing `deep-*.json` files, plus `field`, `evidence` and `found_in` (which reference lists named it).
3. `data/raw/gap-roles-<region>.json`: roles found in the samples, in the shape of the existing jobs files, plus `field` and `why_missed`.
4. `data/raw/gap-sources.json`: every reference list and channel used, with URL, date, size and whether it can be re-read by a script.
5. Update `docs/NEXT-PROMPT.md` with the state and the proposed next steps. Commit and push with a short message (for example "Gap analysis: US and Europe, firms and roles").

At the end, tell the user in a few lines: the coverage numbers, the three biggest gaps, and which of the new firm and role files are ready to add with the next build.
