# Gap analysis: brief shared by all gap agents (run of 2026-12-09)

Hire Zones (repository folder `/Users/julianritzi/Desktop/08:26 Claude/urbanism-globe`) is a globe and directory of firms and employers that do urbanism, made for job seekers. This run measures what is **missing**: firms, employers, roles and job channels. It does not change `data/firms.json`, `data/jobs.json`, `app.js` or `index.html`. Results go only into the files your task names, in `data/raw/`.

Read first: `CLAUDE.md` (scope table with the nine `field` values, hard rules), `data/raw/_JOBS-BRIEF.md` (role titles, ATS feed URLs), `data/raw/_DEEP-BRIEF.md` (firm record shape and inclusion test). Today is 2026-12-09.

## Fields (tag every firm and role with exactly one)
`urban_design`, `planning`, `spatial_analysis`, `mobility`, `housing_regeneration`, `climate_environment`, `landscape_public_space`, `heritage`, `research_policy`. Definitions in `CLAUDE.md`. For a firm, pick the field of its main urbanism work. Anything on the edge (e.g. a GIS firm whose clients are mostly utilities, a traffic-engineering firm with some network planning, a real-estate developer's "development manager") goes into your `boundary` file with one line on why. Never force it into scope.

## Hard rules
- Only facts seen today on the firm's own website, the job ad itself or the official portal. Never invent a firm, role, office, city, date, size or salary. Leave a field empty (null) rather than guess.
- A **missing firm** counts only once you opened its own website and saw it does urbanism work (record the page as `evidence`).
- Respect robots.txt and site terms. Prefer JSON/RSS feeds and job-system APIs. Never log in, never bypass bot checks or CAPTCHAs, never create accounts or API keys. Max 4 parallel requests overall, 1–2 s between requests to the same host. Bulk work as Bash/Python scripts in your own scratch folder (named in your task); run Python on downloaded files with `python3 -I`.
- Web search is scarce (your allowance is in your task). Fetch known URLs directly; search only to find reference lists or a page you cannot guess.
- Cap: about 120 tool calls. Write your output files after every ~25 items so nothing is lost. Validate that every file parses before you finish.

## Matching against Hire Zones
`python3 -I /private/tmp/claude-501/s/964983356333/scratchpad/gap/match.py "<repo>" in.json out.json` adds `in_hz` and `hz_name` to a list of `{name, website}` (normalises names, legal suffixes, accents and domains). Check borderline non-matches by eye (e.g. "AECOM Technical Services" vs "AECOM"). Do not edit match.py; copy it if you need changes.

## Output files (names given in your task; `<r>` is your region code)

1. `data/raw/gap-refs-<r>.json` — every reference list you read (step B):
```
{"lists": [{"id": "gb-rtpi-consultancies", "name": "RTPI Directory of Planning Consultants", "url": "...", "read": "2026-12-09",
            "country": "GB" (or "XX" for multi-country), "kind": "professional_body" | "ranking" | "tender_awards" | "competition" | "partner_directory" | "public_employers" | "research_intl" | "other",
            "scriptable": true/false (can a script re-read it without a browser?), "complete": true/false (did you read the whole list?),
            "size": number of entries in the list (whole list, even if you only read part), "note": one sentence,
            "entries": [{"name", "website" or null, "country", "in_hz": bool, "hz_name": string or null, "in_scope": true | false | null (null = not checked)}]}],
 "unreadable": [{"name", "url", "why": "login" | "script-only" | "bot check" | "paywall" | "not found" | "robots" , "api_or_feed": "url or note if a keyed API exists, else null"}]}
```
   Keep whole lists, including entries already in Hire Zones (they are needed for coverage and for the overlap estimate). For professional-body lists that mix architecture and urbanism, set `in_scope` per entry only when you checked it; the coordinator estimates the in-scope share from your checked sample.

2. `data/raw/gap-firms-<r>.json` — verified missing firms (step C), the shape of the `deep-*.json` records (see `_DEEP-BRIEF.md`) plus:
   `"field"`, `"evidence"` (URL of the page that proves urbanism work), `"found_in"` (list of reference-list ids that name it), `"staff"` (number only if the firm states it, else null).
   Rank work by size and by how many lists name the firm; verify the biggest first.

3. `data/raw/gap-boundary-<r>.json` — `[{"kind": "firm" | "role", "name" or "title", "employer", "url", "country", "why": one line}]`.

4. Role and channel agents only: `data/raw/gap-roles-<r>.json` in the shape of `jobs-boards-eu.json` plus `"field"`, `"channel"` (which sample channel), `"why_missed"`: `"firm_not_listed" | "careers_not_read" | "channel_not_swept" | "field_not_counted" | "covered"` (`covered` = already in Hire Zones; keep those rows so the coverage share can be computed), and `"old_definition"`: true if the role would have counted under the old rule (urban design, planning, masterplanning, public space). And `data/raw/gap-channels-<r>.json`: `{"<ISO2>": [{"name","url","plan_section": "4"…"10","status": "read" | "readable_not_read" | "blocked","why" (if blocked),"api_or_feed": url/note or null,"urbanism_roles_today": number or null}]}`.

## Final reply
Short: lists read (with sizes), entries matched / not in Hire Zones, firms verified missing (count per country and field), boundary cases, what blocked you. Do not paste data.
