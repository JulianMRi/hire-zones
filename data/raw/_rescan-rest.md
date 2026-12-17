# Re-scan rest of world, 2026-12-17

Scope: every country except US, CA, GB, IE, SE, NO, DK, FI, IS, DE, AT, CH, FR, BE, NL, LU. Roles by `country`, else by firm head office.

## Counts
- Roles checked: 66 entries in `data/firms.json` (about 45 distinct links). `data/jobs.json` has no role outside the excluded countries, so there are no board roles to check here.
- Open: 43. Closed: 7. Unknown: 16.
- Closed (7): Archipelago urban role (page now lists only a business-development role); Arup ES trainee (page says closed); IDOM Urban Planner Barcelona (position filled); Miejska Pracownia Urbanistyczna Poznań (link is a consultation news item, no job ad); Sabbour x3 (page says no opportunities).
- Unknown (16): AECOM x6 (JavaScript shell, empty page), HCP x4 (JavaScript shell), Batlleiroig x2 (robots.txt disallows the path), dhk (Zoho app shell), Omrania (jobs go through an Egis portal behind JavaScript), SOM Hong Kong (429), Surbana Jurong Dhaka Assistant Urban Planner (Workday shell, no markup).
- Open with weak evidence: ECG x4 (ad pages load and carry JobPosting markup, but the list page needs JavaScript, so ECG is not in the careers file); Surbana Jurong x2 and DP Architects (Workday pages still serve JobPosting markup); Arup x6 (no closed notice, closing dates not shown); Broadway Malyan Warsaw (page loads).
- Barker & Associates: six role entries are three ads (three generic "Planner" entries duplicate the three titled ones); counted open.
- Careers pages fetched: 179 firms with a careers URL (robots.txt respected, 4 at once, 1.5 s per host). 29 firms are in the careers file because the page could be read and says what is open (including firms with no current role, so old roles are replaced). The rest are generic, JavaScript-only, applications-by-email-only or cover no urbanism role; I did not list them. 5 were refused by robots.txt (Batlleiroig, TIS, Woods and two role pages), 3 errors (Mecone, Völgyzugoly, Politecnica 502), Tract 403.
- Roles in the careers file: 31. New compared with `data/firms.json`: 8 (Jana Urban Space x2 Associate Director roles; MIC-HUB x3 mobility roles; Systematica Junior Mobility Engineer; Atelier T-plan transport specialist for planning documents; Barreca & La Varra role was already listed).
- New board postings: 0. I did not re-read job boards: no board role in the data lies outside the other three regions, and the known boards for this region (global-boards.json, apac-me.json) were not re-swept in this session.

## Odd
- A request to Workday's JSON search API (for Surbana Jurong and DP Architects) and to AECOM's job pages was blocked by the session's permission layer, so those roles stay "unknown" or "open on weak evidence".
- Barker generic "Planner" entries and the two Nikken PDF links are duplicates in firms.json. Nikken now lists the Shanghai urban-planning role on its global-career page (contact by email, no ad); the careers file points there instead of the PDFs.
- City is empty for roles where the page does not name one (Jana, MIC-HUB, Systematica, Atelier T-plan). Please do not fill from head office.
- MIC-HUB: ads are on one page without dates.

## Boundary (not in the data)
- BFVT Budapest: "pályakezdő közlekedéstervező" (junior traffic planner, transport parts of settlement plans plus road permit design).
- MIC-HUB Senior Transport & Logistics Planner: freight and logistics planning, not network or street planning.
- Eptisa (ES): GIS developer/analyst and GIS project manager roles at an infrastructure engineering firm.
- IPR Praha: Specialista městského inženýrství – energetika (energy specialist).
- Roikos PL-1 "Architect or civil engineer or surveyor" (already in firms.json): not urbanism by title.
- Ro3kvit Capacity Building Manager (2024 ad, old) and URBAN-INCERC Urbanist competitions (2025, concluded): not current.

## Open applications and internships seen
Open applications: Barker & Associates, Hansen Partnership, Jana Urban Space, Planz, Town Planning Group, Studjurban, ATELIER-URBI. Internships: Jana Urban Space, Kauno planas (existing).
