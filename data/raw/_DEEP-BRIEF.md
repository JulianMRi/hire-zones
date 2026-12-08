# Deep research pass: brief shared by all agents

You are compiling data for a public directory website (a globe plus a list) that helps urban designers and urban planners find firms to work for. A first pass found 245 firms worldwide. The user judged that far too thin (for example only 2 firms in Amsterdam). This second pass must go much deeper. Your job: find as many ADDITIONAL firms as you can verify in your territory, sweeping city by city.

## Already listed
`data/firms.json (in this repository)` holds the firms already listed (fields `name`, `website`, `offices`). Read the names first (e.g. with python) and do not research those again. One exception: if you notice that an already-listed firm has an office in your territory that is missing from its `offices`, record it in the "extra" file below.

## Inclusion test (strict)
The firm's OWN website must show master plans / urban design / urban planning projects, or state on a services / about / team page that it does urban design or urban planning (in any language: stedenbouw, Städtebau, Stadtplanung, urbanisme, urbanismo, urbanistica, byplan, stadsbyggnad, 城市设计 ...). Firms that only do buildings, interiors or pure landscape/garden design are out. Record the proving page as `evidence_url`. Never invent a firm, URL, office or job. If you cannot verify, drop the firm.

## Method: breadth first
1. Enumerate candidates from member lists and directories of professional bodies, practice indexes, award and competition result lists, job boards for the profession, and searches like "<urban design term in local language> <city>".
2. For each candidate: ONE fetch of its own site (two at most) to verify the urbanism work and read its office locations. Then record it and move on. Do not polish.
3. Open roles: only if the careers page is plain HTML and one fetch shows them. Otherwise leave [].
4. Write the output file after every ~15 firms so partial work is never lost. Keep going until your sources are exhausted or you have used roughly 160 tool calls. Aim for at least 70 new verified firms; more is better. Small studios count as much as big names.

## Record per firm (JSON object)
{
 "name": string,
 "website": "https://...",
 "careers_url": "https://..." or null,
 "evidence_url": "https://...",
 "hq": {"city": string, "country": ISO-3166 alpha-2},
 "offices": [{"city": string, "country": ISO2, "lat": number, "lng": number}],
     // HQ first, then EVERY other office the firm's site lists, worldwide. No cap up to 30.
     // If the firm has more than 30 offices, list only those where the site shows urban design / planning / landscape staff or a studio.
     // lat/lng = city centre, 2 decimals. City names in English where an English name exists (Cologne, The Hague, Munich).
 "type": "urbanism_studio" | "architecture_urbanism" | "landscape_urbanism" | "planning_consultancy" | "multidisciplinary" | "nonprofit_public",
 "focus": 2-5 tags from exactly: "masterplanning","urban_design","planning_policy","public_space","landscape_urbanism","mobility","housing_neighbourhoods","regeneration_waterfront","new_districts","strategy_research","participation","climate_resilience","heritage","development_planning",
 "size": "1-10" | "11-50" | "51-200" | "201-1000" | "1000+" | null   // only if the site gives a figure or a countable team page; otherwise null
 "languages": [working languages of the head office],
 "summary": one sentence in ENGLISH, max 25 words, your own words, describing their urbanism work,
 "open_roles": [{"title": string, "city": string, "country": ISO2, "url": string}],   // only roles actually seen today whose title is an urbanism role
 "careers_checked": true only if you fetched the careers page and could read its listings
}

## Output
- New firms: a single valid JSON array in the "deep" file named in your task.
- Missing offices of already-listed firms: the "extra" file named in your task, as [{"name": exact name from firms.json, "offices": [{"city","country","lat","lng"}]}] (write [] if none).
- Validate that both parse.
- Use only your own scratch folder (named in your task) for helper scripts. Do not touch other files in the project.
- If you use Browser pane tools, open your own tab and leave other tabs alone. Prefer WebSearch / WebFetch / curl.

## Final reply
Short summary only: number of new firms, count per country and per main city, how many have open roles, notable firms you had to drop and why. Do not paste the dataset.
