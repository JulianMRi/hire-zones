# Re-scan US and Canada, 2026-12-17

Scope: roles with country US or CA in `data/firms.json` (`roles[]`) and `data/jobs.json`; careers pages of US/CA firms with `careersChecked` and a `careers` URL; boards used in `jobs-boards-us.json`. Requests: max 4 at once, 1.5 s per host, robots.txt read per host (my own parser: a `Disallow` for the path means skipped, counted as unknown).

## Counts

| | unique ad URLs | role entries |
|---|---|---|
| Role links in scope | 415 | 427 (12 entries share a URL with another role) |
| Skipped (governmentjobs.com, robots.txt) | 180 | 180 |
| Checked | 235 | 247 |
| open | 129 | 133 |
| closed | 42 | 42 |
| unknown | 64 | 72 |

"open" = HTTP 200 and the title is on the page, or the ad is listed on the firm's careers page or feed. "unknown" = host disallows us in robots.txt (Perkins&Will/Nelson\Nygaard/Gresham Smith UltiPro, Halff UKG, Paycom, Paycor, SaaSHR, LinkedIn), 403/429 (Planetizen, MIG, Workday tenants), or a JavaScript page whose HTML has no title (iCIMS, ADP, Dayforce, some PDFs).

Closed, by evidence: HTTP 404 (27: APA ads and two Kimley-Horn), HTTP 410 (1), USAJOBS "This job announcement has closed" (5), AMPO "This listing has expired" (3), NYC City Jobs "This vacancy has now expired" (4), Pinpoint ad URL redirects to the job board root (2). `closed-us.json` holds 38 of the 42: the other 4 belong to firms whose careers page I re-read (Alta, Metropolitan Council, Retail Design Collaborative), where the new careers file replaces the role list.

| New data | count |
|---|---|
| Careers pages read (US/CA firms with a careers URL: 416) | 286 entries in `jobs-careers-zz-2026-12-17-us.json` |
| Roles listed in that file | 110, of which 9 are new (Alta 2, BERK 1, MORPC 2, Olsson 1, PlanRVA 1, Stoss 2) |
| Firms with open applications / internships flagged | 105 / 101 (earlier `openApplications`/`internships` kept, plus new hits of the text patterns; contact = shared mailbox on the page, else the careers page URL) |
| New board postings (`jobs-boards-us-2026-12-17.json`) | 31 (APA 22, Georgia Planning Association 3, AMPO 4, CNU 1, SmartRecruiters SF 1; Planetizen skipped) |
| New roles in total | 40 |

## Careers pages not re-read (129 of 416)

- 57: thin/JS page
- 53: offices outside US/CA
- 8: page not read (robots None)
- 1: job board, not a firm page
- 5: JS ATS
- 3: page not read (unreachable None)
- 2: page not read (http 403)

Firms with offices outside US/CA were left out on purpose: the build replaces a firm's own-site roles with the newest file, and I only covered US/CA. Examples: AECOM, Arup, HOK, KPF, Perkins&Will, SOM, SWA (found "Mid-Level Landscape Designer/Planner", Los Angeles, on its Breezy board; not written to the data), Sasaki. Their closed role links are in `closed-us.json`.

## Odd things / notes for the coordinator

- Alta Planning + Design and CPH both link to the shared Trilon Group Pinpoint board (800 postings). I kept only postings whose text names "Alta Planning" (3 roles) and left CPH out. The 4 Alta `Civic Analytics Task Manager` postings (Seattle, Portland, Minneapolis, Atlanta) are boundary: spatial/data analytics, not clearly urbanism.
- Fehr & Peers roles are "Transportation Engineer or Planner" hybrids. Kept as in the existing data.
- 57 careers pages are almost empty HTML (JavaScript), 5 sit on JS-only ATSs (ADP, Workday, iCIMS, UltiPro, Paylocity, Dayforce). Not read.
- 2 PDFs of HHF Planners and several McKenna/Lake|Flato PDFs load fine and are linked from the careers page; a PDF cannot show "closed", so they stay open.
- Smith Gee Studio "Senior Urban Designer": ad dated 6 Nov 2025 on its page, still listed; city Nashville taken from the CNU listing of the same ad.
- Laberge Group careers page also links 2022/2026 WordPress posts "Planner", "Senior Planner", "Community Development Specialist"; I could not tell whether they are current, so they are not in the data.
- Spalding DeDecker "Planner (Senior or Associate)": APA lists the location as "Detroit, MS"; I wrote the city only.
- Board sources not re-read: Planetizen (bot check, 403), APA Florida JobMart (robots.txt names ClaudeBot), NYC City Jobs search (robots.txt `Disallow: /jobs?*`; individual ad links were checked), USAJOBS and Idealist (no API key / JavaScript). SmartRecruiters San Francisco read through its public postings API.
- `posted` on APA rows is computed from "N days ago" on 2026-12-17; Georgia, AMPO and CNU rows have no date on the list, so `null`.
- Careers-page role extraction: ATS feeds (Lever, Greenhouse, BambooHR, Pinpoint, Breezy, Workday search was not needed) parsed as JSON; other pages by anchor text. Roles that are plain text without a link on a page would be missed; existing roles for those firms were kept unless the ad URL itself was dead.

## Boundary (not in the data)

- City of Arcata | Deputy Director Community Development | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Johnston | Community Development Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Belgrade, MT | Director of Community Development | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Mountain View | Assistant Community Development Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Chico, CA | Community Development Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Foster City | Community Development Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Riverside | Community Development Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Carroll County Economic Development Corporation | Executive Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Environmental Science Associates | Senior Environmental Planner Lead-(SEPA/NEPA) | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Environmental Science Associates | Senior Environmental Planner-Permitting Lead | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Brawley | Development Services Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Lebanon Planning Department | GIS Coordinator | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Prince William County, Virginia | Director of Development Services | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Hawes Hill & Associates | Senior Director of Community & Economic Development | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Ventura | Assistant Community Development Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Fargo Moorhead Metropolitan Council of Governments | Executive Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Central Alabama Regional Planning and Development Commission | Executive Director | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Austin | Assistant Director, Austin Housing | APA Jobs Online: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Winder | Community Development Manager | Georgia Planning Association Jobs: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Henry County Government | Deputy Director, Development Services | Georgia Planning Association Jobs: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- North Central Texas Council of Governments | Executive Director | AMPO Job Board: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Sacramento Housing and Redevelopment Agency | SHRA | Executive Director | AMPO Job Board: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Fargo - Moorhead Metropolitan Council of Governments | Executive Director | AMPO Job Board: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- Grand Valley Metropolitan Council | Executive Director | AMPO Job Board: community-development / department-head or environmental-review role, or GIS coordinator; urbanism content unclear.
- City of Newport News is in the data (Assistant Director of Planning).
- SFO Airport Economic Planner (airport economics) and SFO/SFPUC Student Design Trainee: not urbanism.
