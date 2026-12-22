// Merges the researched raw files into the data the site loads.
// Run: node tools/build-data.mjs <node_modules with world-atlas + i18n-iso-countries> <checked date> [out dir]
// Reads  data/raw/*.json
//   first pass:  europe-nw, europe-cs, north-america, apac-me, latam-africa
//   deep pass:   deep-<region>.json (new firms), deep-<region>-extra.json (missing offices of listed firms)
//   offices-update.json (complete office lists and roles for multi-office firms)
//   countries.json, global-boards.json
// Writes firms.json, countries.json, boards.json, job-sites.json, iso.json, world-50m.json, land-110m.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = process.argv[2];
const CHECKED = process.argv[3] || new Date().toISOString().slice(0, 10);
const raw = path.join(root, 'data', 'raw');
const out = process.argv[4] ? path.resolve(process.argv[4]) : path.join(root, 'data');
fs.mkdirSync(out, { recursive: true });

const TYPES = ['urbanism_studio', 'architecture_urbanism', 'landscape_urbanism', 'planning_consultancy', 'multidisciplinary', 'nonprofit_public'];
const FOCUS = ['masterplanning', 'urban_design', 'planning_policy', 'public_space', 'landscape_urbanism', 'mobility', 'housing_neighbourhoods', 'regeneration_waterfront', 'new_districts', 'strategy_research', 'participation', 'climate_resilience', 'heritage', 'development_planning'];
const SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+'];

// A few firm sites are only reachable without https, so the scheme is kept as researched.
const isUrl = (u) => typeof u === 'string' && /^https?:\/\/[^\s]+$/.test(u.trim());
const clean = (u) => (typeof u === 'string' ? u.trim() : u);
const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/\+/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const SHARED_HOST = /^(linkedin|facebook|instagram|sites\.google|wixsite|wordpress|blogspot|squarespace|webflow|notion|issuu|behance|cargo)\b|\.(wixsite|wordpress|blogspot|squarespace|webflow)\.(com|io)$/;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };

// One spelling per city, so offices of different firms land on the same marker.
const CITY_ALIAS = {
  'new york city': 'New York', 'nyc': 'New York', 'brooklyn': 'New York', 'manhattan': 'New York', 'new york, ny': 'New York',
  'washington': 'Washington, DC', 'washington dc': 'Washington, DC', 'washington d.c.': 'Washington, DC', 'washington, d.c.': 'Washington, DC',
  'montreal': 'Montréal', 'quebec': 'Québec City', 'quebec city': 'Québec City', 'québec': 'Québec City',
  'zürich': 'Zurich', 'münchen': 'Munich', 'köln': 'Cologne', 'wien': 'Vienna', 'genève': 'Geneva', 'geneve': 'Geneva', 'milano': 'Milan', 'roma': 'Rome', 'lisboa': 'Lisbon',
  'torino': 'Turin', 'firenze': 'Florence', 'venezia': 'Venice', 'napoli': 'Naples', 'genova': 'Genoa', 'sevilla': 'Seville', 'praha': 'Prague', 'warszawa': 'Warsaw',
  'kraków': 'Krakow', 'cracow': 'Krakow', 'bucurești': 'Bucharest', 'beograd': 'Belgrade', 'athina': 'Athens', 'kiev': 'Kyiv',
  'frankfurt am main': 'Frankfurt', 'frankfurt/main': 'Frankfurt', 'hannover': 'Hanover', 'nürnberg': 'Nuremberg', 'braunschweig': 'Brunswick', 'luzern': 'Lucerne', 'basle': 'Basel',
  'den haag': 'The Hague', "'s-gravenhage": 'The Hague', "'s-hertogenbosch": 'Den Bosch', 's-hertogenbosch': 'Den Bosch', 'hertogenbosch': 'Den Bosch',
  'bruxelles': 'Brussels', 'brussel': 'Brussels', 'antwerpen': 'Antwerp', 'gent': 'Ghent', 'liege': 'Liège', 'luxembourg city': 'Luxembourg',
  'københavn': 'Copenhagen', 'göteborg': 'Gothenburg', 'malmo': 'Malmö', 'helsingfors': 'Helsinki', 'århus': 'Aarhus',
  'bangalore': 'Bengaluru', 'bombay': 'Mumbai', 'delhi': 'New Delhi', 'gurgaon': 'Gurugram', 'calcutta': 'Kolkata', 'madras': 'Chennai',
  'saigon': 'Ho Chi Minh City', 'ho chi minh': 'Ho Chi Minh City', 'hcmc': 'Ho Chi Minh City',
  'medellin': 'Medellín', 'bogota': 'Bogotá', 'queretaro': 'Querétaro', 'sao paulo': 'São Paulo', 'ciudad de méxico': 'Mexico City', 'ciudad de mexico': 'Mexico City', 'cdmx': 'Mexico City',
  'hong kong sar': 'Hong Kong', 'kowloon': 'Hong Kong', 'giza': 'Cairo', 'tel aviv-yafo': 'Tel Aviv', 'tel aviv-jaffa': 'Tel Aviv',
  'newcastle': 'Newcastle upon Tyne', 'saint louis': 'St. Louis', 'st louis': 'St. Louis', 'saint paul': 'St. Paul', 'st paul': 'St. Paul',
  'cambridge, ma': 'Cambridge', 'portland, or': 'Portland', 'portland, oregon': 'Portland',
};
// Some aliases hold in one country only: Newcastle in Australia is not Newcastle upon Tyne.
const ALIAS_ONLY = { 'newcastle': 'GB', 'cambridge, ma': 'US', 'portland, or': 'US', 'portland, oregon': 'US', 'saint paul': 'US', 'st paul': 'US', 'washington': 'US', 'delhi': 'IN', 'quebec': 'CA', 'québec': 'CA' };
const cityName = (c, cc) => { const t = String(c).trim().replace(/\s+/g, ' '), k = t.toLowerCase(); return (CITY_ALIAS[k] && (!cc || !ALIAS_ONLY[k] || ALIAS_ONLY[k] === cc)) ? CITY_ALIAS[k] : t; };

const SHARED_MAILBOX = /^(info|careers?|jobs?|hr|[a-z]*hr|recruit[a-z]*|recrutement|bewerbung[a-z]*|office|mail|contact|kontakt|hello|studio|admin|people|talent|personal|work|join|joinus|apply|application|emploi|employment[a-z]*|vacatures?|sollicitatie|jobb|empleo|staff|team|general|enquiries|post|bureau|reception|candidatures?|rh|karriere|career|hiring|resumes?|cv|workwithus|humanresources|toborzas|internships?|jobinfo|grow|hireme|marketing)@/i;
const problems = [];
const notes = [];
const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { problems.push(`${path.basename(p)}: cannot be parsed (${e.message.slice(0, 60)})`); return null; } };

function officesOf(name, list) {
  const offices = [], seen = new Set();
  for (const o of Array.isArray(list) ? list : []) {
    if (!o || !o.city || !o.country) continue;
    const lat = Number(o.lat), lng = Number(o.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) { problems.push(`${name}: bad coordinates for ${o.city}`); continue; }
    const cc = String(o.country).toUpperCase().slice(0, 2);
    const city = cityName(o.city, cc), key = slug(city) + '|' + cc;
    if (!slug(city) || seen.has(key)) continue;
    seen.add(key);
    offices.push({ city, country: cc, lat: +lat.toFixed(2), lng: +lng.toFixed(2) });
  }
  return offices;
}
// A role keeps where it was seen: the firm's own site (or its applicant-tracking system), or a job platform.
const OWN_SOURCE = /^(firm site|own site|careers page|personio|greenhouse|lever|workable|recruitee|smartrecruiters|ashby|join|teamtailor|bamboohr|workday|icims|taleo|successfactors|jobvite|homerun|breezy|jazzhr|paylocity|adp|paycom|deltek|vantagepoint|softgarden|rexx|d\.vinci|concludis|umantis|reachmee|varbi|jobylon|emply|hr-manager|webcruiter|welcome to the jungle)/i;
const isoDate = (d) => (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.trim()) ? d.trim() : null);
// seen: the day a sweep saw the role (the raw file's date). first_seen survives rebuilds via the previous output.
const PREV_FIRST = new Map();
for (const f of (() => { try { return JSON.parse(fs.readFileSync(path.join(out, 'firms.json'), 'utf8')); } catch { return []; } })())
  for (const r of f.roles || []) PREV_FIRST.set(r.url + '|' + r.title.toLowerCase(), r.first_seen || r.seen || null);
for (const j of (() => { try { return JSON.parse(fs.readFileSync(path.join(out, 'jobs.json'), 'utf8')); } catch { return []; } })())
  PREV_FIRST.set(j.url + '|' + j.title.toLowerCase(), j.first_seen || j.seen || null);
const fileDate = (file) => fs.statSync(path.join(raw, file)).mtime.toISOString().slice(0, 10);
const daysBefore = (d, n) => new Date(Date.parse(d) - n * 864e5).toISOString().slice(0, 10);
const STALE_POSTED = daysBefore(CHECKED, 120);   // an ad posted earlier than this is no longer shown
let expired = 0;
const roleOf = (x, seen) => {
  const src = String(x.source || '').trim();
  const r = { title: String(x.title || '').trim(), city: String(x.city || '').trim(), country: x.country ? String(x.country).toUpperCase().slice(0, 2) : null, url: clean(x.url) };
  if (src && !OWN_SOURCE.test(src)) r.via = src;
  const posted = isoDate(x.posted); if (posted) r.posted = posted;
  const until = isoDate(x.valid_through); if (until) r.until = until;
  const s = isoDate(x.seen) || seen || null;
  if (s) { r.seen = s; r.first_seen = PREV_FIRST.get(r.url + '|' + r.title.toLowerCase()) || s; if (r.first_seen > s) r.first_seen = s; }
  return r;
};
// Links that tools/check-links.mjs found dead (404 or 410), or that a person reported dead, are left out.
const DEAD = new Set(((() => { try { return JSON.parse(fs.readFileSync(path.join(raw, 'dead-links.json'), 'utf8')); } catch { return []; } })()).map((d) => d.url));
let deadDropped = 0;
const live = (r) => {
  if (DEAD.has(r.url)) { deadDropped++; return false; }
  const gone = (r.until && r.until < CHECKED) || (r.posted && r.posted < STALE_POSTED); if (gone) expired++; return !gone;
};
const rolesOf = (list, seen) => (Array.isArray(list) ? list : []).map((x) => roleOf(x, seen)).filter((x) => x.title && isUrl(x.url) && live(x));
function addOffices(f, more) {
  const have = new Set(f.offices.map((o) => slug(o.city) + '|' + o.country));
  let n = 0;
  for (const o of more) { const k = slug(o.city) + '|' + o.country; if (!have.has(k)) { have.add(k); f.offices.push(o); n++; } }
  return n;
}
function addRoles(f, more) {
  const have = new Set(f.roles.map((r) => r.url + '|' + r.title.toLowerCase() + '|' + r.city.toLowerCase()));
  for (const r of more) { const k = r.url + '|' + r.title.toLowerCase() + '|' + r.city.toLowerCase(); if (!have.has(k)) { have.add(k); f.roles.push(r); } }
}

/* ---------------------------------------------------------------- firms */
const firms = [];
const byId = new Map(), byHost = new Map();
const files = fs.readdirSync(raw).filter((f) => f.endsWith('.json'));
const firstPass = ['europe-nw', 'europe-cs', 'north-america', 'apac-me', 'latam-africa'].map((f) => f + '.json').filter((f) => files.includes(f));
const deep = files.filter((f) => /^deep-.+\.json$/.test(f) && !f.endsWith('-extra.json')).sort();
const extras = files.filter((f) => /^deep-.+-extra\.json$/.test(f)).sort();

for (const file of [...firstPass, ...deep]) {
  const list = readJson(path.join(raw, file));
  if (!Array.isArray(list)) continue;
  let added = 0, merged = 0;
  for (const r of list) {
    const name = String((r && r.name) || '').trim();
    if (!name) continue;
    const website = clean(r.website), evidence = clean(r.evidence_url);
    if (!isUrl(website)) { problems.push(`${name}: no valid website, dropped`); continue; }
    if (!isUrl(evidence)) { problems.push(`${name}: no evidence link, dropped`); continue; }
    const offices = officesOf(name, r.offices);
    if (!offices.length) { problems.push(`${name}: no office with coordinates, dropped`); continue; }
    let id = slug(name);
    const h = SHARED_HOST.test(host(website)) ? '' : host(website);
    // The same website is the same firm. The same name is the same firm only if the two share a country:
    // there is an Urbicus in Versailles and another in Brisbane.
    let dup = (h && byHost.get(h)) || null;
    if (!dup && byId.has(id)) {
      const other = byId.get(id);
      if (other.offices.some((o) => offices.some((x) => x.country === o.country))) dup = other;
      else { id = id + '-' + offices[0].country.toLowerCase(); if (byId.has(id)) dup = byId.get(id); else notes.push(`${name}: second firm of that name (${offices[0].city}), kept apart from the one in ${other.offices[0].city}`); }
    }
    if (dup) {   // same firm found twice: keep the first record, take over any office or role it lacks
      const n = addOffices(dup, offices); addRoles(dup, rolesOf(r.open_roles));
      merged++; if (n) notes.push(`${name}: already listed as ${dup.name}; ${n} more office(s) taken over from ${file}`);
      continue;
    }
    const type = TYPES.includes(r.type) ? r.type : null;
    if (!type) problems.push(`${name}: unknown type "${r.type}"`);
    const f = {
      id, name, website,
      careers: isUrl(clean(r.careers_url)) ? clean(r.careers_url) : null,
      evidence, offices,
      type: type || 'architecture_urbanism',
      focus: (Array.isArray(r.focus) ? r.focus : []).filter((t) => FOCUS.includes(t)),
      size: SIZES.includes(r.size) ? r.size : null,
      languages: (Array.isArray(r.languages) ? r.languages : []).map((l) => String(l).trim()).filter(Boolean),
      summary: String(r.summary || '').trim(),
      roles: rolesOf(r.open_roles),
      elsewhere: [],
      careersChecked: r.careers_checked === true,
      checked: CHECKED,
    };
    firms.push(f); byId.set(id, f); if (h) byHost.set(h, f);
    added++;
  }
  notes.push(`${file}: ${added} firms${merged ? `, ${merged} already listed` : ''}`);
}

// Missing offices of listed firms, reported by the deep-pass agents
for (const file of extras) {
  const list = readJson(path.join(raw, file));
  if (!Array.isArray(list)) continue;
  for (const r of list) {
    const f = byId.get(slug(String((r && r.name) || '')));
    if (!f) { if (r && r.name) problems.push(`${file}: no listed firm called "${r.name}"`); continue; }
    addOffices(f, officesOf(f.name, r.offices));
  }
}

// Complete office lists for multi-office firms
if (files.includes('offices-update.json')) {
  const list = readJson(path.join(raw, 'offices-update.json'));
  for (const r of Array.isArray(list) ? list : []) {
    const f = byId.get(r.id) || byId.get(slug(String(r.name || '')));
    if (!f) { problems.push(`offices-update: no listed firm "${r.id || r.name}"`); continue; }
    const offices = officesOf(f.name, r.offices);
    if (offices.length) {
      const hqKey = slug(f.offices[0].city) + '|' + f.offices[0].country;
      const i = offices.findIndex((o) => slug(o.city) + '|' + o.country === hqKey);
      const before = f.offices;
      if (i > 0) offices.unshift(offices.splice(i, 1)[0]);
      else if (i < 0) offices.unshift(before[0]);
      f.offices = offices;
      addOffices(f, before);   // never lose an office that an earlier pass saw on the firm's site
    }
    addRoles(f, rolesOf(r.open_roles));
    if (r.roles_checked === true) f.careersChecked = true;
  }
}

/* ------------------------------------------------------------- jobs pass */
// Firm sweeps: today's state of each careers page replaces the roles earlier passes saw there.
const jobFiles = (re) => files.filter((f) => re.test(f)).sort();
const firmByName = (name) => byId.get(slug(String(name || ''))) || firms.find((f) => f.name.toLowerCase() === String(name || '').trim().toLowerCase()) || null;
const addElsewhere = (f, list) => {
  const have = new Set([f.website, f.careers, ...f.elsewhere.map((e) => e.url)].filter(Boolean));
  for (const e of Array.isArray(list) ? list : []) {
    const url = clean(e && e.url), name = String((e && e.name) || '').trim();
    if (name && isUrl(url) && !have.has(url)) { have.add(url); f.elsewhere.push({ name, url }); }
  }
};
let swept = 0, sweptRead = 0;
for (const file of jobFiles(/^jobs-careers-.+\.json$/)) {
  const seen = fileDate(file);
  for (const r of readJson(path.join(raw, file)) || []) {
    const f = firmByName(r && r.name);
    if (!f) { if (r && r.name) problems.push(`${file}: no listed firm called "${r.name}"`); continue; }
    swept++;
    if (r.dead === true) problems.push(`${f.name}: website reported dead by ${file}`);
    if (isUrl(clean(r.careers_url))) f.careers = clean(r.careers_url);
    if (r.careers_checked === true) { sweptRead++; f.careersChecked = true; f.roles = f.roles.filter((x) => x.via); }
    addRoles(f, rolesOf(r.roles, seen));
    addElsewhere(f, r.elsewhere);
    if (r.open_applications === true) {
      f.openApplications = true;
      const c = String(r.open_applications_contact || '').trim();
      // No personal data on a public site: an address is kept only when it is a shared mailbox (careers@, info@ ...).
      // A named person's address is replaced by the careers page.
      if (isUrl(c)) f.openApplicationsContact = c;
      else if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(c)) {
        if (SHARED_MAILBOX.test(c)) f.openApplicationsContact = c;
        else { problems.push(`${f.name}: open-application address looks personal, careers page used instead`); if (f.careers) f.openApplicationsContact = f.careers; }
      }
    }
    if (r.internships === true) f.internships = true;
  }
}
// Board sweeps: a posting by a listed firm becomes one of its roles; any other employer goes to the list of other employers.
const otherJobs = [];
const knownHosts = new Map(firms.map((f) => [host(f.website), f]));
for (const file of jobFiles(/^jobs-boards-.+\.json$/)) {
  const seen = fileDate(file);
  for (const p of readJson(path.join(raw, file)) || []) {
    const r = roleOf(p || {}, seen);
    if (!r.title || !isUrl(r.url) || !live(r)) continue;
    if (!r.via && p.source) r.via = String(p.source).trim();
    const f = (p.firm_name && firmByName(p.firm_name)) || (isUrl(clean(p.employer_website)) && knownHosts.get(host(clean(p.employer_website)))) || null;
    if (f) { addRoles(f, [r]); continue; }
    const employer = String(p.employer || '').trim();
    if (!employer || !r.country) continue;
    otherJobs.push({ employer, website: isUrl(clean(p.employer_website)) ? clean(p.employer_website) : null, kind: ['firm', 'public', 'developer', 'nonprofit', 'university', 'other'].includes(p.employer_type) ? p.employer_type : 'other', ...r });
  }
}
// Hiring signals: competition wins, commissions, new offices (signals-*.json: [{name, signals:[{date,kind,title,url}]}])
let nSignals = 0;
for (const file of jobFiles(/^signals-.+\.json$/)) {
  for (const r of readJson(path.join(raw, file)) || []) {
    const f = firmByName(r && r.name);
    if (!f) { if (r && r.name) problems.push(`${file}: no listed firm called "${r.name}"`); continue; }
    f.signals = f.signals || [];
    const have = new Set(f.signals.map((x) => x.url + '|' + x.title));
    for (const x of Array.isArray(r.signals) ? r.signals : []) {
      const url = clean(x && x.url), title = String((x && x.title) || '').trim(), date = isoDate(x && x.date);
      if (!title || !isUrl(url) || !date || date < daysBefore(CHECKED, 540) || have.has(url + '|' + title)) continue;
      have.add(url + '|' + title);
      f.signals.push({ date, kind: ['competition', 'commission', 'office', 'merger', 'funding'].includes(x.kind) ? x.kind : 'commission', title, url });
      nSignals++;
    }
    f.signals.sort((a, b) => b.date.localeCompare(a.date));
    if (!f.signals.length) delete f.signals;
  }
}
notes.push(`signals: ${nSignals}; roles dropped as expired or posted before ${STALE_POSTED}: ${expired}; dropped as dead links: ${deadDropped}`);
notes.push(`jobs: ${swept} firms swept, ${sweptRead} careers pages read, ${otherJobs.length} roles at other employers`);

/* --------------------------------------------------- cities and roles */
// One coordinate and one spelling per city.
const cityPos = new Map();
for (const f of firms) for (const o of f.offices) {
  const k = slug(o.city) + '|' + o.country;
  const c = cityPos.get(k);
  if (!c) cityPos.set(k, { lat: o.lat, lng: o.lng, names: new Map([[o.city, 1]]) });
  else c.names.set(o.city, (c.names.get(o.city) || 0) + 1);
}
for (const f of firms) {
  for (const o of f.offices) {
    const c = cityPos.get(slug(o.city) + '|' + o.country);
    if (Math.abs(c.lat - o.lat) > 0.6 || Math.abs(c.lng - o.lng) > 0.6) problems.push(`${f.name}: ${o.city} coordinates differ from another entry (${o.lat},${o.lng} vs ${c.lat},${c.lng})`);
    o.lat = c.lat; o.lng = c.lng;
    o.city = [...c.names.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  }
  f.offices[0].hq = true;
  // The same role on the firm's own site and on a job board is one role: keep the firm's own link.
  {
    const key = (r) => r.title.toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^\p{L}]/gu, '') + '|' + slug(cityName(r.city, r.country));
    const own = new Set(f.roles.filter((r) => !r.via).map(key));
    f.roles = f.roles.filter((r) => !r.via || !own.has(key(r)));
  }
  // Tie each role to the office it is for. A posting may name several cities.
  for (const r of f.roles) {
    const parts = r.city.split(/[\/,;|()]|\band\b|\bor\b|\bund\b|\bof\b/i).map((p) => slug(cityName(p))).filter(Boolean);
    const at = f.offices.filter((o) => parts.includes(slug(o.city)) && (!r.country || parts.length > 1 || o.country === r.country));
    r.at = at.map((o) => slug(o.city) + '-' + o.country.toLowerCase());
    if (!r.country) r.country = at.length ? at[0].country : (f.offices.length === 1 ? f.offices[0].country : null);
  }
}
firms.sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(path.join(out, 'firms.json'), '[\n' + firms.map((f) => JSON.stringify(f)).join(',\n') + '\n]\n');

// Roles at employers outside the directory, tied to a listed city where the name matches.
{
  const seenJob = new Set();
  const jobs = [];
  for (const j of otherJobs) {
    const k = j.url + '|' + j.title.toLowerCase();
    if (seenJob.has(k)) continue; seenJob.add(k);
    const part = j.city.split(/[\/,;|()]/)[0];
    const c = cityPos.get(slug(cityName(part, j.country)) + '|' + j.country);
    if (c) j.at = slug([...c.names.entries()].sort((a, b) => b[1] - a[1])[0][0]) + '-' + j.country.toLowerCase();
    jobs.push(j);
  }
  jobs.sort((a, b) => a.country.localeCompare(b.country) || a.employer.localeCompare(b.employer));
  fs.writeFileSync(path.join(out, 'jobs.json'), '[\n' + jobs.map((j) => JSON.stringify(j)).join(',\n') + '\n]\n');
  notes.push(`jobs.json: ${jobs.length} roles at other employers, ${jobs.filter((j) => j.at).length} tied to a listed city`);
}

/* ------------------------------------------------ country notes, boards */
let countries = [];
if (files.includes('countries.json')) {
  countries = (readJson(path.join(raw, 'countries.json')) || []).map((c) => ({
    ...c,
    country: String(c.country).toUpperCase(),
    regulator_url: isUrl(clean(c.regulator_url)) ? clean(c.regulator_url) : null,
    job_boards: (c.job_boards || []).map((b) => ({ name: b.name, url: clean(b.url) })).filter((b) => b.name && isUrl(b.url)),
    sources: (c.sources || []).map(clean).filter(isUrl),
  }));
} else problems.push('missing raw file countries.json');
// Extra ways into the profession, per country, from the board sweeps
const ROUTE_KINDS = ['public_sector_portal', 'specialist_board', 'recruiter', 'graduate_scheme', 'traineeship', 'competition_results', 'network', 'alert_feed', 'university_portal'];
for (const file of jobFiles(/^routes-.+\.json$/)) {
  const m = readJson(path.join(raw, file)) || {};
  for (const [cc0, list] of Object.entries(m)) {
    const cc = cc0.toUpperCase().slice(0, 2);
    let c = countries.find((x) => x.country === cc);
    if (!c) { c = { country: cc, routes: [] }; countries.push(c); }
    c.routes = c.routes || [];
    const have = new Set(c.routes.map((r) => r.url));
    for (const r of Array.isArray(list) ? list : []) {
      const url = clean(r && r.url);
      if (!r || !r.name || !isUrl(url) || have.has(url)) continue;
      have.add(url);
      const route = { kind: ROUTE_KINDS.includes(r.kind) ? r.kind : 'specialist_board', name: String(r.name).trim(), url, note: String(r.note || '').trim() };
      if (isUrl(clean(r.search_url))) route.search_url = clean(r.search_url);
      if (r.opens) route.opens = String(r.opens).trim();
      if (r.closes) route.closes = String(r.closes).trim();
      c.routes.push(route);
    }
  }
}
// How to apply speculatively, per country (apply-notes-*.json: {ISO2: {text, source}})
for (const file of jobFiles(/^apply-notes-.+\.json$/)) {
  for (const [cc0, v] of Object.entries(readJson(path.join(raw, file)) || {})) {
    const cc = cc0.toUpperCase().slice(0, 2), text = String((v && v.text) || '').trim(), source = clean(v && v.source);
    if (!text || !isUrl(source)) continue;
    let c = countries.find((x) => x.country === cc);
    if (!c) { c = { country: cc, routes: [] }; countries.push(c); }
    c.apply_note = { text, source };
  }
}
fs.writeFileSync(path.join(out, 'countries.json'), '[\n' + countries.map((c) => JSON.stringify(c)).join(',\n') + '\n]\n');

let boards = [];
if (files.includes('global-boards.json')) boards = (readJson(path.join(raw, 'global-boards.json')) || []).map((b) => ({ ...b, url: clean(b.url) })).filter((b) => b.name && isUrl(b.url));
else problems.push('missing raw file global-boards.json');
fs.writeFileSync(path.join(out, 'boards.json'), JSON.stringify(boards, null, 1) + '\n');

// General job sites per country that the directory does not include. Links only, no roles.
let jobSites = [];
if (files.includes('job-sites.json')) jobSites = (readJson(path.join(raw, 'job-sites.json')) || []).map((c) => ({ ...c, sites: (c.sites || []).filter((s) => s.name && isUrl(s.url)).slice(0, 5) })).filter((c) => c.sites.length);
else problems.push('missing raw file job-sites.json');
fs.writeFileSync(path.join(out, 'job-sites.json'), '[\n' + jobSites.map((c) => JSON.stringify(c)).join(',\n') + '\n]\n');

/* ------------------------------------------------------- map and ISO */
if (nm) {
  fs.copyFileSync(path.join(nm, 'world-atlas', 'countries-50m.json'), path.join(out, 'world-50m.json'));
  fs.copyFileSync(path.join(nm, 'world-atlas', 'land-110m.json'), path.join(out, 'land-110m.json'));
  const iso = JSON.parse(fs.readFileSync(path.join(nm, 'i18n-iso-countries', 'codes.json'), 'utf8')); // [alpha2, alpha3, numeric]
  const en = JSON.parse(fs.readFileSync(path.join(nm, 'i18n-iso-countries', 'langs', 'en.json'), 'utf8')).countries;
  const short = { CN: 'China', BN: 'Brunei', PS: 'Palestine', FM: 'Micronesia', CD: 'DR Congo', CG: 'Congo', US: 'United States', GB: 'United Kingdom', KR: 'South Korea', RU: 'Russia', IR: 'Iran', VN: 'Vietnam', TZ: 'Tanzania', BO: 'Bolivia', VE: 'Venezuela', SY: 'Syria', LA: 'Laos', MD: 'Moldova', KP: 'North Korea', CZ: 'Czechia', TR: 'Türkiye', TW: 'Taiwan', HK: 'Hong Kong', MO: 'Macao', AE: 'United Arab Emirates', NL: 'Netherlands' };
  const table = {};
  for (const [a2, , num] of iso) {
    const n = en[a2];
    table[a2] = { num: String(num).padStart(3, '0'), name: short[a2] || (Array.isArray(n) ? n[0] : n) };
  }
  fs.writeFileSync(path.join(out, 'iso.json'), JSON.stringify(table) + '\n');
  for (const f of firms) for (const o of f.offices) if (!table[o.country]) problems.push(`${f.name}: unknown country code ${o.country} for ${o.city}`);
}

/* ------------------------------------------------------------ report */
const cities = new Map(), ctry = new Set();
let roles = 0, tied = 0, offices = 0;
for (const f of firms) {
  roles += f.roles.length; tied += f.roles.filter((r) => r.at.length).length; offices += f.offices.length;
  for (const o of f.offices) { const k = o.city + ', ' + o.country; cities.set(k, (cities.get(k) || 0) + 1); ctry.add(o.country); }
}
console.log(`firms ${firms.length} · offices ${offices} · cities ${cities.size} · countries ${ctry.size} · roles seen ${roles} (${tied} tied to an office) · country notes ${countries.length} · boards ${boards.length}`);
console.log('top cities: ' + [...cities.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, n]) => `${k} ${n}`).join(' · '));
console.log('\n' + notes.join('\n'));
if (problems.length) console.log('\nProblems:\n- ' + problems.join('\n- '));
