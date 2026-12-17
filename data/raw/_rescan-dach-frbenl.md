# Re-scan DE, AT, CH, FR, BE, NL, LU, 2026-12-17

## Counts
- Roles checked: 212 (148 in firms.json `roles`, 64 in jobs.json), 203 distinct links.
- Open: 163. Closed: 25. Unknown: 24.
- Closed (25): 4 links return 404 (De Zwarte Hond internship, Movares senior urban designer, two Gemeente Almere ads on BNSP); 3 VRP ads and 7 Emploi Territorial ads show an application deadline before 2026-12-17; 12 firm-site roles are gone from the firm's own careers page (title no longer listed; AURAN geomatician, CB5 internship, NieuwBlauw internship, Pouderoyen Tonnaer 2 ads, Rijnboutt urban designer, Zeyen+Baumann, plankreis, RHA 2, and others). One overlaps with the 404 list. `closed-dach-frbenl.json` lists only the 14 links with a hard signal (404 or deadline passed). The 12 own-site roles are not listed there because many point at a general careers page; the newest careers file replaces them in the build.
- Unknown (24): 6 Emploi Territorial ads reset the connection (Bondy, CA Pau Béarn Pyrénées, CC Haut Limousin, Chalon-sur-Saône, Moirans, Bagnolet); Ackers Morese, AURG PDFs, Bureau Buiten, Buro Lubbers did not answer; 7 firms whose careers page loads only through JavaScript (Goudappel, Hempel + Tacke, KAW, Royal HaskoningDHV, Witteveen+Bos) or is a stale news item (Marti Partner), plus Altereo, whose feed listed only water/hydraulics roles today and was not judged.
- Careers pages: 431 firms with `careersChecked` and a careers URL; 420 loaded, 394 written to the careers file (136 roles in it, 20 of them new). Left out: 11 unreadable, 7 unknown firms above, 2 pages with no text, 17 ATS-based pages I did not parse (Recruitee, Homerun, Greenhouse, Teamtailor, Join, SmartRecruiters, Softgarden, Flatchr, Onlyfy, Workday).
- New roles from careers pages: 20. New board postings: 7 (VRP 2, BNSP 5).

## Method and limits
- Plain HTTP fetch, 4 at once, 1.5 s per host, robots.txt honoured (one site refused by robots.txt, skipped). No logins.
- A firm-site role counts as open when its title appears on the firm's careers page, or its own link loads with the title. This is weak for generic titles ("Praktikum").
- New roles on careers pages were found by reading title lines, not by structured feeds, so small firms with unusual wording may be missed. Entries with no listed roles mean "no urbanism ad found on the page today".
- City: taken from the page, or from the firm's only office in the region. Left empty (null) where the page names none and the firm has several offices (AS+P two roles, RHA one role).
- Roles are internships where the ad says so. Internship flags (`internships`) and open-application flags are carried over from the earlier raw files; contacts kept only if a URL or shared mailbox.

## Boards
- VRP (vrp.be): read. BNSP: read via its RSS feed. Emploi Territorial: only the 47 held ads were opened (deadline read from each ad); the connection was reset on search and on 6 ads, so no new ET sweep was done. FSU Stellenbörse: unreachable from here. BauNetz Stellenmarkt: JavaScript only. Architectenweb: loaded, the 3 held roles are open, no new sweep. competitionline, jobs.ch, karriere.at, Interamt, swiss-architects: not re-read.
- Not added because the deadline had passed: VRP Adviseur Omgeving (Pelt, 2026-12-01), Stafmedewerker mobiliteit en verkeerskunde (WVI, 2026-11-30), Teamlead Omgeving (De Panne, 2026-12-14), Diensthoofd omgeving en wonen (Tervuren, 2026-11-26); BNSP PeetersenDaan internship (2026-11-30).

## Boundary, not in the data
- Permit and environment roles: VRP "Adviseur Omgeving" and "Diensthoofd omgeving en wonen" (permit handling); Pouderoyen Tonnaer "Projectleider leefomgeving en milieu".
- Landscape architect ads without a public-space mention: Karres en Brands, Sant en Co, Strootman, mahl gebhard konzepte, E&P Landschaftsplanung, REDscape, BOOM, Studio Vulkan.
- steg Hamburg "Projektentwickler/in Wohnungsbau und Themenimmobilien" (real-estate development at a urban-renewal firm).
- Felixx "allround ontwerper" (Dutch-speaking, landscape/urban, no detail), Audat.var internship in applied economics, DTNP "ruimtelijk-economisch adviseur" (page says check below, nothing listed), Studio for New Realities "senior stedenbouwkundige" on BNSP (no deadline or city found).
- Architecture-only ads were ignored.

## Odd
- CB5's Recruitee link redirects to a different Antea Group ad, but CB5's own page still lists the senior urban designer, so it is kept.
- Several firms (BHP Raumplan, plan-lokal, L.I.S.T., mRO, plankreis) state plainly that no ad is open.
- "expired"/"abgelaufen" strings on Recruitee, Wix and similar pages are interface text, not closure signals; I did not use them.
