// Careers-page sweep used on 2026-12-09 for the open-application pass (US and Europe).
// Run: node tools/sweep-careers.mjs data/firms.json <out.jsonl> US,GB,DE,...   (ONLY=<names.json> switches to guessing /careers-style paths)
// Writes one JSON line per firm with the pages read and the snippets that mention open applications, internships or urbanism titles.
// It decides nothing: a person reads the snippets and writes data/raw/jobs-careers-<region>-open.json by hand.
// Rules: robots.txt respected, at most 4 requests in flight, one request per host every 1.6 s.
import fs from 'node:fs';
const [firmsPath, outPath, countryArg] = process.argv.slice(2);
const COUNTRIES = new Set(countryArg.split(','));
const UA = 'Mozilla/5.0 (compatible; HireZonesCareersCheck/1.0; +https://github.com/JulianMRi/hire-zones)';
const firms = JSON.parse(fs.readFileSync(firmsPath, 'utf8'));
const done = new Set(fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).name) : []);
const hqCountry = (f) => ((f.offices || []).find((o) => o.hq) || (f.offices || [])[0] || {}).country;
const ONLY = process.env.ONLY ? new Set(JSON.parse(fs.readFileSync(process.env.ONLY, 'utf8'))) : null;
const todo = firms.filter((f) => !f.careersChecked && COUNTRIES.has(hqCountry(f)) && !done.has(f.name) && (!ONLY || ONLY.has(f.name)));
console.error(`${todo.length} firms to sweep`);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const last = new Map();
const robots = new Map();
const hostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
async function throttle(h) { for (;;) { const t = last.get(h) || 0, d = t + 1600 - Date.now(); if (d <= 0) break; await wait(d); } last.set(h, Date.now()); }
let inflight = 0;
async function slot() { while (inflight >= 4) await wait(50); inflight++; }
async function rawGet(url, ms = 15000) {
  const h = hostOf(url); await throttle(h);
  await slot();
  try { return await rawGet2(url, ms, h); } finally { inflight--; }
}
async function rawGet2(url, ms, h) {
  const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'Accept-Language': 'en,de;q=0.8,fr;q=0.7,nl;q=0.6,*;q=0.5' }, signal: AbortSignal.timeout(ms) });
  const ct = res.headers.get('content-type') || '';
  let body = '';
  if (/text|html|xml|json/.test(ct) || !ct) { body = await res.text(); if (body.length > 3e6) body = body.slice(0, 3e6); } else res.body?.cancel();
  last.set(hostOf(res.url) || h, Date.now());
  return { status: res.status, url: res.url, ct, body };
}
async function rulesFor(u) {
  const U = new URL(u); const key = U.origin;
  if (robots.has(key)) return robots.get(key);
  let rules = { allow: [], dis: [] };
  try {
    const r = await rawGet(key + '/robots.txt', 12000);
    if (r.status === 200 && !/<html/i.test(r.body.slice(0, 500))) {
      const groups = []; let cur = null, lastUA = false;
      for (let line of r.body.split(/\r?\n/)) {
        line = line.replace(/#.*/, '').trim(); if (!line) continue;
        const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i); if (!m) continue;
        const k = m[1].toLowerCase(), v = m[2].trim();
        if (k === 'user-agent') { if (!lastUA) { cur = { ua: [], allow: [], dis: [] }; groups.push(cur); } cur.ua.push(v.toLowerCase()); lastUA = true; }
        else { lastUA = false; if (!cur) continue; if (k === 'disallow' && v) cur.dis.push(v); if (k === 'allow' && v) cur.allow.push(v); }
      }
      const mine = groups.filter((g) => g.ua.some((x) => x.includes('hirezones')));
      const star = groups.filter((g) => g.ua.includes('*'));
      const use = mine.length ? mine : star;
      for (const g of use) { rules.allow.push(...g.allow); rules.dis.push(...g.dis); }
    }
  } catch {}
  robots.set(key, rules); return rules;
}
const toRe = (p) => new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$'));
async function allowed(u) {
  const r = await rulesFor(u); const U = new URL(u); const p = U.pathname + U.search;
  let best = null, bl = -1;
  for (const a of r.allow) if (toRe(a).test(p) && a.length > bl) { best = true; bl = a.length; }
  for (const d of r.dis) if (toRe(d).test(p) && d.length > bl) { best = false; bl = d.length; }
  return best !== false;
}
async function get(u) {
  if (!(await allowed(u))) return { status: 'robots', url: u, body: '' };
  try { return await rawGet(u); } catch (e) { return { status: 'error:' + (e.cause?.code || e.name), url: u, body: '' }; }
}

const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', eacute: 'é', egrave: 'è', agrave: 'à', auml: 'ä', ouml: 'ö', uuml: 'ü', szlig: 'ß', ccedil: 'ç', ecirc: 'ê', oacute: 'ó', aacute: 'á', iacute: 'í', uacute: 'ú', ntilde: 'ñ', aring: 'å', oslash: 'ø', aelig: 'æ', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—', hellip: '…' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ent[e.toLowerCase()] ?? m));
function textOf(html) {
  return decode(html.replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr|\/section|\/article|\/a)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '))
    .replace(/[ \t ]+/g, ' ').replace(/\n\s*/g, '\n').trim();
}
function links(html, base) {
  const out = [];
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const hm = m[1].match(/href\s*=\s*["']([^"']+)["']/i); if (!hm) continue;
    let href = decode(hm[1]).trim(); if (/^(mailto|tel|javascript|#)/i.test(href)) { if (/^mailto:/i.test(href)) out.push({ href, text: '' }); continue; }
    try { href = new URL(href, base).href.split('#')[0]; } catch { continue; }
    out.push({ href, text: textOf(m[2]).replace(/\s+/g, ' ').slice(0, 120) + ' ' + ((m[1].match(/(title|aria-label)\s*=\s*["']([^"']+)/i) || [])[2] || '') });
  }
  return out;
}
const CAREER = /\b(careers?|jobs?|join[- ]?(us|the[- ]team|our[- ]team)?|work[- ](with|for)[- ]us|vacanc(y|ies)|opportunit(y|ies)|hiring|recruit(ment)?|werken[- ]bij|vacatures?|kom[- ]werken|karriere|stellen(angebote|markt)?|jobs?[- ]?(&|und)?[- ]?karriere|offene[- ]stellen|mitarbeit|emplois?|recrutement|carri[eè]res?|rejoi(gne[zr]|ndre)|nous[- ]rejoindre|lavora|lavoro|posizioni|carriere|trabaja|empleo|[uú]nete|carreiras?|trabalh[ea]|jobb(a)?|lediga[- ]tj[aä]nster|karri[aä]r|ledige[- ]stillinger|stillinger|rekry|ty[oö]paikat|ura|kariera|praca|pracuj|kari[eé]ra|voln[aá][- ]m[ií]sta|posao|karijera|zaposlitev|zaposlenje|[aá]ll[aá]s|karrier|cariere|starf|st[oö]rf|θέσεις|καριέρα|tööpakkumised|karjäär|darbs|karjera)\b/i;
const ATS = /(boards\.greenhouse\.io|job-boards\.greenhouse\.io|jobs\.lever\.co|apply\.workable\.com|\.jobs\.personio\.(de|com)|\.recruitee\.com|\.teamtailor\.com|\.bamboohr\.com|smartrecruiters\.com|jobs\.ashbyhq\.com|join\.com\/companies|jobvite\.com|icims\.com|myworkdayjobs\.com|workforcenow\.adp\.com|recruiting\.paylocity\.com|homerun\.co|\.breezy\.hr|applytojob\.com|rippling\.com\/.*jobs|jobs\.jobvite|ultipro\.com|dayforcehcm\.com|successfactors|taleo\.net|softgarden\.io|\.onlyfy\.jobs|\.career\.softgarden|d\.vinci|dvinci-hr|rexx-systems|kenjo\.io|factorialhr|welcometothejungle|hr-manager\.net|varbi\.com|reachmee|jobylon|emply\.com|hrmanager|talentlyft|traffit|recruitcrm|zohorecruit|pinpointhq|hibob|catsone|paycomonline|bullhorn)/i;

const RX = {
  oa_pos: [
    /open (job )?applications?|open sollicitaties?|speculative (applications?|cvs?|enquir)|unsolicited (applications?|cvs?|resum|portfolio)|spontaneous applications?|general applications?|initiativ ?bewerbung(en)?|initiativ bewerben|blindbewerbung|unaufgefordert|candidatures? spontan[ée]es?|candidature libre|spontanans[öo]kan|[öo]ppen ans[öo]kan|intresseanm[äa]lan|uopfordre(t|de) ans[øo]gning|[åa]pen s[øo]knad|[åa]pne s[øo]knader|avoi(n|men) (hakemus|hakemuksen)|candidatura espont[áa]nea|autocandidatura|candidatura abierta|candidatur[ae] spontane[ae]|candidatura espont[âa]nea|otvorena prijava|odprta prijava|almenn ums[óo]kn|αυτόκλητ|aplikacj[ae] (otwart|spontan|inicjatyw)/i,
    /(always|constantly|continually|happy|keen|interested|open|glad|pleased|welcome)\b[^.\n]{0,80}\b(talent|hear from|applications?|candidates|cvs?|resum[eé]s?|portfolios?|people|individuals|designers|planners)\b/i,
    /(send|email|e-mail|submit|forward|mail)\b[^.\n]{0,40}\b(cv|resum[eé]|portfolio|application)s?\b/i,
    /(even if|even when|although|though)\b[^.\n]{0,60}\b(no|not)\b[^.\n]{0,40}(open|vacanc|position|role|posting)/i,
    /(no|not any) (current )?(open (positions|roles)|vacancies|openings)[^.\n]{0,120}(send|welcome|keen|happy|cv|resum|portfolio)/i,
    /(jederzeit|immer|stets|gerne)\b[^.\n]{0,60}bewerbung|bewerbung[^.\n]{0,60}(jederzeit|immer|stets|gerne)/i,
    /(envoye[rz]|adresse[rz]|transmet(tre|tez))[^.\n]{0,40}(cv|candidature|portfolio)/i,
    /(stuur|mail|stuurt)[^.\n]{0,40}(cv|sollicitatie|portfolio|motivatie)/i,
    /(env[ií]a(nos|r)?|manda(nos)?)[^.\n]{0,30}(cv|curr[ií]cul)/i,
    /(invia(teci|re|ci)?|manda(teci|ci)?)[^.\n]{0,30}(cv|curricul|portfolio|candidatura)/i,
    /(skicka|send|sende|send os|lähetä)[^.\n]{0,40}(cv|ans[öo]kan|s[øo]knad|ans[øo]gning|hakemus)/i,
  ],
  oa_neg: /(do not|don['’]t|does not|will not|won['’]t|cannot|can['’]t|are unable to|no longer|not)\s+(accept|consider|review|respond|process|take)[^.\n]{0,60}(unsolicited|speculative|open|spontan)|unsolicited (resum[eé]s?|cvs?|submissions?|candidates)[^.\n]{0,40}(recruit|agenc|staffing|third)|(recruit|agenc|staffing|third)[^.\n]{0,80}unsolicited|keine (initiativ|blind)bewerbung|nehmen? (derzeit |aktuell )?keine|pas de candidatures? spontan|geen open sollicitatie|no unsolicited|not accepting (unsolicited|speculative|applications)/i,
  intern: /\b(internships?|interns?|co-?op (students?|positions?|program)|summer (associates?|students?|program)|placement (year|students?)|year in industry|praktik(a|um|ums|ant(in|en|innen)?)|pflichtpraktikum|stagiaires?|offres? de stage|stages? (de fin|en |d['’]|conventionn)|alternan(ce|ts?)|stage(plaats|plek|s|lopen|bureau)|afstudeer\w*|tirocin(io|i)|stage curricular\w*|pr[áa]cticas|becari[oa]s?|est[áa]gios?|praktik(ant(er)?|plats(er)?|plads(er)?)|praksis(plass)?|sommerjobb|harjoittel\w*|kesät[yö]\w*|praktyk[ia]|sta[żz](e|ysta|y)?|st[áa][žz](e|i|ista)?|praxe|praksa|praktikant|pripravni\w*|starfsn[áa]m|praktika|prakse|gyakornok\w*|stagiu|πρακτική)\b/i,
  intern_neg: /(no|not|don['’]t|do not)\s+(offer|have|currently offer|provide|accept)?[^.\n]{0,20}internships?|keine praktik/i,
  role: /(urban (design|plan|analy|data|research|strateg)|urbanist|masterplan|\bplanner\b|planning (officer|consultant|manager|director|lead|associate|assistant|intern|graduate)|town plan|regional plan|transport(ation)? (plan|model)|mobility|transit plan|active travel|stedenbouw|planolo|ruimtelijk|verkeerskund|mobiliteit|st[äa]dtebau|stadtplan|raumplan|verkehrsplan|landschaftsarchitekt|quartiersmanag|urbanis(te|ta|mo|me)|am[ée]nagement|charg[ée]e? d['’][ée]tudes|paysagiste|landscape architect|\bgis\b|geospatial|spatial|kaavoit|maankäyt|planarkitekt|fysisk plan|samh[äa]llsplan|byplan|arealplan|reguleringsplan|planlegger|urbanismo|planificaci|ordenaci|planejamento|pianific|urbanist(a|ka|ica)?|planer|prostorn|územní|planowani|city plan|heritage|conservation (officer|planner|architect)|landscape|regeneration|housing planner|community plan|placemak|public realm)/i,
};
function snippets(text, re, n = 4) {
  const out = []; const g = new RegExp(re.source, 'gi'); let m;
  while ((m = g.exec(text)) && out.length < n) { out.push(text.slice(Math.max(0, m.index - 160), m.index + m[0].length + 160).replace(/\s+/g, ' ')); g.lastIndex = m.index + m[0].length + 160; }
  return out;
}
function roleLines(html) {
  const segs = new Set();
  for (const m of html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').matchAll(/<(h[1-6]|a|li|strong|b|summary|button|dt|td|p)\b[^>]*>([\s\S]{1,600}?)<\/\1>/gi)) {
    const t = textOf(m[2]).replace(/\s+/g, ' ').trim();
    if (t.length > 3 && t.length < 110 && RX.role.test(t)) segs.add(t);
  }
  return [...segs].slice(0, 25);
}
const emails = (html) => [...new Set([...html.matchAll(/(?:mailto:)?([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/gi)].map((m) => m[1].toLowerCase().replace(/^u003e/, "")).filter((e) => !/\.(png|jpe?g|gif|svg|webp)$/.test(e) && !/sentry|wixpress|example|domain\.com|email\.com/.test(e)))].slice(0, 12);

function analyse(page) {
  const text = textOf(page.body);
  const pos = RX.oa_pos.flatMap((r) => snippets(text, r, 2)).slice(0, 6);
  return {
    url: page.url, status: page.status, len: text.length,
    oa: pos, oa_neg: snippets(text, RX.oa_neg, 3), intern: snippets(text, RX.intern, 3), intern_neg: snippets(text, RX.intern_neg, 2),
    roles: roleLines(page.body), emails: emails(page.body),
    ats: [...new Set([...page.body.matchAll(/https?:\/\/[^"'\s<>]+/g)].map((m) => m[0]).filter((u) => ATS.test(u)).map((u) => u.slice(0, 160)))].slice(0, 5),
    title: ((page.body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').trim().slice(0, 120),
  };
}
const sameSite = (a, b) => { const x = hostOf(a).replace(/^www\./, ''), y = hostOf(b).replace(/^www\./, ''); return x === y || x.endsWith('.' + y) || y.endsWith('.' + x); };
function careerCands(ls, base) {
  const seen = new Set(), c = [];
  for (const l of ls) {
    if (/^mailto/i.test(l.href) || seen.has(l.href)) continue;
    const path = (() => { try { const U = new URL(l.href); return decodeURIComponent(U.pathname + U.search); } catch { return ''; } })();
    const ok = (sameSite(l.href, base) && (CAREER.test(path.replace(/[\/_-]/g, ' ')) || CAREER.test(l.text))) || ATS.test(l.href);
    if (!ok || /\.(pdf|jpe?g|png|zip|docx?)$/i.test(path) || /linkedin|facebook|instagram|twitter|x\.com|youtube/i.test(l.href)) continue;
    if (/\/(tag|category|author)\//.test(path) || /privacy|cookie|impressum|news\/\d/.test(path)) continue;
    seen.add(l.href);
    let s = 0; if (CAREER.test(l.text)) s += 2; if (CAREER.test(path.replace(/[\/_-]/g, ' '))) s += 2; if (ATS.test(l.href)) s += 1; if (/open|spontan|initiativ|speculat|intern|stage|praktik|sollicitatie/i.test(l.href + l.text)) s += 1; s -= path.split('/').length * 0.1;
    c.push({ href: l.href, text: l.text.trim(), s });
  }
  return c.sort((a, b) => b.s - a.s);
}

const GUESS = { US: ['careers', 'jobs'], GB: ['careers', 'jobs'], IE: ['careers', 'jobs'], DE: ['karriere', 'jobs'], AT: ['karriere', 'jobs'], CH: ['jobs', 'karriere'], NL: ['vacatures', 'werken-bij'], BE: ['jobs', 'vacatures'], FR: ['recrutement', 'carrieres'], LU: ['jobs', 'recrutement'], ES: ['trabaja-con-nosotros', 'empleo'], IT: ['lavora-con-noi', 'careers'], PT: ['carreiras', 'careers'], NO: ['jobb', 'karriere'], SE: ['jobb', 'karriar'], DK: ['job', 'karriere'], FI: ['rekry', 'ura'], IS: ['storf', 'jobs'], PL: ['kariera', 'praca'], CZ: ['kariera', 'prace'], SK: ['kariera', 'praca'], HR: ['karijera', 'posao'], RS: ['karijera', 'posao'], SI: ['zaposlitev', 'kariera'], EE: ['karjaar', 'too'], LV: ['karjera', 'vakances'], LT: ['karjera', 'darbas'] };
async function guess(f) {
  const r = { name: f.name, website: f.website, country: hqCountry(f), pages: [], guessed: [] };
  let origin; try { origin = new URL(f.website).origin; } catch { return r; }
  for (const g of GUESS[r.country] || ['careers', 'jobs']) {
    const u = origin + '/' + g + '/'; const p = await get(u); r.guessed.push(u + ' ' + p.status + ' -> ' + p.url);
    if (p.status !== 200 || !p.body) continue;
    const fin = new URL(p.url); if (fin.pathname === '/' || fin.pathname === '') continue;
    const a = analyse(p); if (/not found|404|page introuvable|nicht gefunden|niet gevonden|non trovata|no encontrada/i.test(a.title)) continue;
    a.kind = 'careers'; r.pages.push(a); break;
  }
  return r;
}
async function sweep(f) {
  if (process.env.ONLY) return guess(f);
  const r = { name: f.name, website: f.website, careers0: f.careers, country: hqCountry(f), pages: [], cands: [] };
  const start = f.careers || f.website;
  const home = await get(f.website);
  r.home = { status: home.status, url: home.url };
  if (typeof home.status !== 'number' || home.status >= 400) {
    // retry with bare origin
    try { const o = new URL(f.website).origin + '/'; if (o !== f.website) { const h2 = await get(o); if (h2.status < 400) { Object.assign(home, h2); r.home = { status: h2.status, url: h2.url }; } } } catch {}
  }
  let cands = home.body ? careerCands(links(home.body, home.url), home.url) : [];
  if (f.careers) cands.unshift({ href: f.careers, text: 'listed careers url', s: 99 });
  if (!cands.length && home.body) {
    // one level down: about / contact / studio pages
    const sub = links(home.body, home.url).filter((l) => sameSite(l.href, home.url) && /(about|contact|kontakt|studio|office|bureau|team|over-ons|chi-siamo|nosotros|quem-somos|om-oss|om-os|meist|o-nas|ueber-uns|uber-uns|agence|qui-sommes)/i.test(l.href + ' ' + l.text)).slice(0, 2);
    for (const s of sub.filter((s, i, A) => A.findIndex((x) => x.href === s.href) === i)) { const p = await get(s.href); if (p.body) { const a = analyse(p); a.kind = 'sub'; r.pages.push(a); cands.push(...careerCands(links(p.body, p.url), p.url)); } }
    // home itself
    const a = analyse(home); a.kind = 'home'; r.pages.push(a);
  }
  const seen = new Set();
  r.cands = cands.slice(0, 8).map((c) => c.href + ' | ' + c.text.slice(0, 50));
  for (const c of cands) {
    if (seen.size >= 2) break; if (seen.has(c.href)) continue; seen.add(c.href);
    const p = await get(c.href); const a = analyse(p); a.kind = 'careers'; r.pages.push(a);
    // follow one deeper link about open applications / internships on the careers page
    if (p.body && seen.size === 1) {
      const deep = links(p.body, p.url).filter((l) => (sameSite(l.href, p.url) || ATS.test(l.href)) && /open|spontan|initiativ|speculat|unsolicit|intern|stage|praktik|sollicitatie|general/i.test(l.href + ' ' + l.text) && !seen.has(l.href) && !/linkedin|facebook|instagram|\.pdf$/i.test(l.href)).slice(0, 1);
      for (const d of deep) { seen.add(d.href); const q = await get(d.href); const b = analyse(q); b.kind = 'deep'; r.pages.push(b); }
    }
  }
  return r;
}

const queue = [...todo]; let n = 0;
const out = fs.createWriteStream(outPath, { flags: 'a' });
await Promise.all([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(async () => {
  while (queue.length) {
    const f = queue.shift();
    let r; try { r = await Promise.race([sweep(f), wait(180000).then(() => ({ name: f.name, error: 'timeout' }))]); } catch (e) { r = { name: f.name, error: String(e) }; }
    out.write(JSON.stringify(r) + '\n'); n++; if (n % 25 === 0) console.error(n, 'done');
  }
}));
out.end(() => { console.error('finished', n); process.exit(0); });
