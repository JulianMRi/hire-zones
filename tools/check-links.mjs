// Opens every role link the site shows and reports the ones that no longer work.
// Run: node tools/check-links.mjs [--write]
//   Reads data/firms.json and data/jobs.json. Prints a summary and writes the full result to data/raw/_link-check.json.
//   --write adds links that answered 404 or 410 to data/raw/dead-links.json; the next build leaves those roles out.
// Only 404 and 410 count as dead. A refusal (403, 429), a time-out or a page that needs JavaScript is reported, never removed:
// a person should open those in a browser first. Add a link by hand to dead-links.json when it is dead in a browser.
// Rules: at most 4 requests at once, one request per site every 1.5 s, and sites whose robots.txt does not allow us are skipped.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WRITE = process.argv.includes('--write');
const today = new Date().toISOString().slice(0, 10);
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
// robots.txt allows only named search engines on these hosts.
const SKIP = new Set(['governmentjobs.com', 'www.governmentjobs.com']);
const UA = 'Mozilla/5.0 (compatible; HireZonesLinkCheck/1.0; +https://github.com/JulianMRi/hire-zones)';

const items = [];
for (const f of read('data/firms.json')) for (const r of f.roles || []) items.push({ employer: f.name, title: r.title, url: r.url });
for (const j of read('data/jobs.json')) items.push({ employer: j.employer, title: j.title, url: j.url });
const byUrl = new Map(); for (const it of items) if (!byUrl.has(it.url)) byUrl.set(it.url, it);

const last = new Map();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
async function check(it) {
  const h = hostOf(it.url);
  if (SKIP.has(h)) return { ...it, result: 'skipped' };
  // one request per host every 1.5 s
  for (;;) { const t = last.get(h) || 0, d = t + 1500 - Date.now(); if (d <= 0) break; await wait(d); }
  last.set(h, Date.now());
  try {
    const res = await fetch(it.url, { redirect: 'follow', headers: { 'User-Agent': UA, Accept: 'text/html,application/pdf,*/*' }, signal: AbortSignal.timeout(25000) });
    res.body?.cancel();
    const s = res.status;
    return { ...it, status: s, result: s === 404 || s === 410 ? 'dead' : s >= 200 && s < 400 ? 'ok' : s === 401 || s === 403 || s === 429 ? 'refused' : 'error' };
  } catch (e) { return { ...it, result: 'unreachable', error: String(e.cause?.code || e.name) }; }
}
const queue = [...byUrl.values()], out = [];
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) out.push(await check(queue.shift())); }));

const count = {}; for (const o of out) count[o.result] = (count[o.result] || 0) + 1;
console.log(`${out.length} links checked on ${today}:`, count);
for (const o of out.filter((o) => o.result === 'dead')) console.log(`  dead  ${o.employer} | ${o.title} | ${o.url}`);
fs.writeFileSync(path.join(root, 'data/raw/_link-check.json'), JSON.stringify({ checked: today, results: out.sort((a, b) => a.result.localeCompare(b.result)) }, null, 1) + '\n');

if (WRITE) {
  const file = path.join(root, 'data/raw/dead-links.json');
  const dead = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const have = new Set(dead.map((d) => d.url)); let added = 0;
  for (const o of out) if (o.result === 'dead' && !have.has(o.url)) { dead.push({ url: o.url, employer: o.employer, title: o.title, found: today, how: `HTTP ${o.status}` }); added++; }
  fs.writeFileSync(file, '[\n' + dead.map((d) => ' ' + JSON.stringify(d)).join(',\n') + '\n]\n');
  console.log(`dead-links.json: ${added} added, ${dead.length} in all. Rebuild to take them off the site.`);
}
