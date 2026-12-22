/* Hire Zones: globe, panel, directory and request form. No build step. */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const slug = (s) => norm(s).replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// The GitHub repository that receives requests sent from the public website (owner/name).
const REQUEST_REPO = 'JulianMRi/hire-zones';
const RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const safeUrl = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : null);
const fmtDate = (iso) => { const d = new Date(iso + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const TYPE = {
  urbanism_studio: 'Urbanism studio',
  architecture_urbanism: 'Architecture + urbanism',
  landscape_urbanism: 'Landscape + urbanism',
  planning_consultancy: 'Planning consultancy',
  multidisciplinary: 'Multidisciplinary consultancy',
  nonprofit_public: 'Non-profit or public',
};
const FOCUS = {
  masterplanning: 'Master planning',
  urban_design: 'Urban design',
  planning_policy: 'Planning policy',
  development_planning: 'Development planning',
  public_space: 'Public space',
  landscape_urbanism: 'Landscape urbanism',
  housing_neighbourhoods: 'Housing and neighbourhoods',
  regeneration_waterfront: 'Regeneration and waterfronts',
  new_districts: 'New districts',
  mobility: 'Mobility',
  climate_resilience: 'Climate resilience',
  participation: 'Participation',
  strategy_research: 'Strategy and research',
  heritage: 'Heritage',
};
const SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+'];
// Role level and hours, read from the title only: most ads state neither, so "Not stated" is common.
const LEVELS = [
  ['Internship', /\b(intern|interns|internship|praktik\w*|praktikant\w*|stagiaire?|stage|werkstudent\w*|student|pasant\w*|estagi\w*|tirocin\w*|prácticas|stageplaats|afstudeer\w*)/i],
  ['Graduate or trainee', /\b(graduate|trainee\w*|traineeship|absolvent\w*|entry|early career|part\s?[12]\b|referendar\w*|young professional|fellow\w*|apprentice\w*|starter)/i],
  ['Senior or lead', /\b(senior|principal|associate|lead|leader|director|direktor\w*|directeur|directrice|head|manager|leitung|leiter\w*|chef\w*|partner|vedoucí|hoofd|projectleider|teamleider)/i],
  ['Junior', /\b([Jj]unior|JUNIOR|[Aa]ssistant|[Mm]edior|II|I)\b/],
];
const LEVEL_NAMES = ['Internship', 'Graduate or trainee', 'Junior', 'Senior or lead', 'Not stated'];
const levelOf = (title) => { for (const [name, re] of LEVELS) if (re.test(title)) return name; return 'Not stated'; };
const HOURS = [['Part-time', /part[- ]?time|teilzeit|deeltijd|temps partiel|tiempo parcial|tempo parziale|deltid|osa-aika|\b\d{2}\s?(uur|u|h)\b/i], ['Full-time', /full[- ]?time|vollzeit|voltijd|temps plein|tiempo completo|tempo pieno|heltid|kokoaika/i]];
const hoursOf = (title) => { for (const [name, re] of HOURS) if (re.test(title)) return name; return null; };

/* ------------------------------------------------------------------ data */
const D = { firms: [], firm: new Map(), cities: new Map(), countries: new Map(), notes: new Map(), sites: new Map(), iso: {}, numToA2: new Map(), boards: [], langs: [], roles: [], jobs: [], checked: '' };
const cname = (cc) => (D.iso[cc] && D.iso[cc].name) || cc;

function indexData(firms, notes, boards, iso) {
  D.iso = iso; D.boards = boards;
  for (const [a2, v] of Object.entries(iso)) D.numToA2.set(v.num, a2);
  for (const n of notes) D.notes.set(n.country, n);
  const langs = new Set();
  for (const f of firms) {
    D.firm.set(f.id, f);
    f.search = norm(f.name);
    if (f.checked > D.checked) D.checked = f.checked;
    for (const l of f.languages) langs.add(l);
    for (const o of f.offices) {
      o.key = slug(o.city) + '-' + o.country.toLowerCase();
      let c = D.cities.get(o.key);
      if (!c) { c = { key: o.key, name: o.city, country: o.country, lat: o.lat, lng: o.lng, firms: [] }; D.cities.set(o.key, c); }
      c.firms.push(f);
      let k = D.countries.get(o.country);
      if (!k) { k = { code: o.country, name: cname(o.country), cities: new Map(), firms: new Set() }; D.countries.set(o.country, k); }
      k.cities.set(c.key, c); k.firms.add(f);
    }
    f.hq = f.offices[0];
    for (const r of f.roles) { r.at = r.at || []; D.roles.push({ ...r, firm: f, level: levelOf(r.title), hours: hoursOf(r.title) }); }
  }
  D.firms = firms;
  D.langs = [...langs].sort((a, b) => a.localeCompare(b));
}

/* ----------------------------------------------------------------- state */
const PAGE = 60;
const S = { sheet: false, view: 'globe', country: null, city: null, firm: null, tab: 'firms', sort: 'az', sortPlace: 'firms', facetsOpen: false, limit: PAGE, plimit: 25 };
const F = { types: new Set(), focus: new Set(), sizes: new Set(), levels: new Set(), hours: new Set(), rsrc: new Set(), emp: new Set(), lang: '', roles: false, open: false, intern: false, q: '' };
const roleFacetCount = () => F.levels.size + F.hours.size + F.rsrc.size + F.emp.size;
const facetCount = () => F.types.size + F.focus.size + F.sizes.size + (F.lang ? 1 : 0) + (F.roles ? 1 : 0) + (F.open ? 1 : 0) + (F.intern ? 1 : 0) + (F.q ? 1 : 0);

function passes(f) {
  if (F.types.size && !F.types.has(f.type)) return false;
  if (F.focus.size && !f.focus.some((t) => F.focus.has(t))) return false;
  if (F.sizes.size && !F.sizes.has(f.size)) return false;
  if (F.lang && !f.languages.includes(F.lang)) return false;
  if (F.roles && !f.roles.length) return false;
  if (F.open && !f.openApplications) return false;
  if (F.intern && !f.internships) return false;
  if (F.q && !(f.search.includes(norm(F.q)) || norm(f.summary).includes(norm(F.q)))) return false;
  return true;
}
const inScope = (f) => (S.city ? f.offices.some((o) => o.key === S.city) : S.country ? f.offices.some((o) => o.country === S.country) : true);
// A role belongs to the office it was posted for, not to the firm's head office.
const roleAt = (r, cc, city) => (city ? r.at.includes(city) : cc ? (r.at.length ? r.at.some((k) => k.slice(-2) === cc.toLowerCase()) : r.country === cc) : true);
const rolesIn = (f) => (S.city || S.country ? f.roles.filter((r) => roleAt(r, S.country, S.city)) : f.roles);
const firmsIn = (cc) => { const k = D.countries.get(cc); return k ? [...k.firms].filter((f) => passes(f) && (!F.roles || f.roles.some((r) => roleAt(r, cc)))) : []; };

let visible = [];           // firms passing the facet filters, any location
let cityCount = new Map();  // city key -> number of visible firms
let visibleSet = new Set();
function recompute() {
  visible = D.firms.filter(passes);
  visibleSet = new Set(visible);
  cityCount = new Map();
  for (const f of visible) for (const o of f.offices) {
    if (F.roles && !f.roles.some((r) => r.at.includes(o.key))) continue;   // "roles only": show the offices that are hiring
    cityCount.set(o.key, (cityCount.get(o.key) || 0) + 1);
  }
}
const scoped = () => visible.filter((f) => inScope(f) && (!F.roles || rolesIn(f).length));
function tally(list, scopeCountry, scopeCity) {
  const cities = new Set(), countries = new Set(); let roles = 0, hq = 0;
  for (const f of list) {
    roles += rolesIn(f).length;
    if (scopeCity ? f.hq.key === scopeCity : scopeCountry ? f.hq.country === scopeCountry : true) hq++;
    for (const o of f.offices) {
      if (scopeCity && o.key !== scopeCity) continue;
      if (scopeCountry && o.country !== scopeCountry) continue;
      cities.add(o.key); countries.add(o.country);
    }
  }
  if (!facetCount()) roles += jobsIn(scopeCountry, scopeCity).length;   // councils, agencies and other employers outside the firm list
  return { firms: list.length, cities: cities.size, countries: countries.size, roles, hq };
}

/* ----------------------------------------------------------------- globe */
const Globe = (() => {
  const cv = $('#globe'), ctx = cv.getContext('2d'), stage = cv.parentElement, tip = $('#tip');
  let W = 0, H = 0, dpr = 1, R0 = 100;
  const KMAX = 60;   // close enough to tell neighbouring cities apart
  const v = { lng: 12, lat: 26, k: 1 };
  let anim = null, raf = 0, lastTouch = -1e9, dragging = false, ready = false;
  let feats = [], borders = null, land = null, landLo = null, lastMove = 0, settle = 0;
  const featByA2 = new Map();
  let dotsCoarse = null, dotsFine = null;
  const STEP_COARSE = 1.25, STEP_FINE = 0.5;
  let col = {};
  let markers = [];
  let hoverCity = null, hoverCountry = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const proj = d3.geoOrthographic().clipAngle(90).precision(0.7);
  const path = d3.geoPath(proj, ctx);

  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    const g = (n) => cs.getPropertyValue(n).trim();
    col = { paper: g('--paper'), sheet: g('--sheet'), ink: g('--ink'), ink2: g('--ink-2'), line: g('--line'), accent: g('--accent'), branch: g('--branch'), sea: g('--sea'), sea2: g('--sea-2'), land: g('--land'), dot: g('--dot') };
  }

  function makeDots(step, isLand) {
    const pts = [];
    let row = 0;
    for (let lat = -56; lat <= 83.5; lat += step, row++) {
      const n = Math.max(1, Math.round((360 * Math.cos(lat * RAD)) / step));
      const off = row % 2 ? 0.5 : 0;
      for (let i = 0; i < n; i++) {
        const lng = -180 + ((i + off) * 360) / n;
        if (!isLand(lng, lat)) continue;
        const cl = Math.cos(lat * RAD);
        pts.push(cl * Math.cos(lng * RAD), cl * Math.sin(lng * RAD), Math.sin(lat * RAD));
      }
    }
    return new Float32Array(pts);
  }

  function init(world, land110) {
    landLo = topojson.feature(land110, land110.objects.land);
    feats = topojson.feature(world, world.objects.countries).features;
    borders = topojson.mesh(world, world.objects.countries, (a, b) => a !== b);
    land = topojson.merge(world, world.objects.countries.geometries);
    for (const f of feats) {
      f.a2 = D.numToA2.get(f.id) || null;
      f.bounds = d3.geoBounds(f);
      f.area = d3.geoArea(f);
      // the map file has a few ids twice (Australia and a tiny island territory): keep the larger shape
      if (f.a2 && (!featByA2.has(f.a2) || featByA2.get(f.a2).area < f.area)) featByA2.set(f.a2, f);
    }
    // Rasterise land once, then sample it for the dot matrix.
    const rw = 2048, rh = 1024, oc = document.createElement('canvas');
    oc.width = rw; oc.height = rh;
    const o = oc.getContext('2d', { willReadFrequently: true });
    const ep = d3.geoEquirectangular().scale(rw / (2 * Math.PI)).translate([rw / 2, rh / 2]);
    o.fillStyle = '#000'; o.beginPath(); d3.geoPath(ep, o)(land); o.fill();
    const img = o.getImageData(0, 0, rw, rh).data;
    const isLand = (lng, lat) => {
      const x = clamp(Math.floor(((lng + 180) / 360) * rw), 0, rw - 1), y = clamp(Math.floor(((90 - lat) / 180) * rh), 0, rh - 1);
      return img[(y * rw + x) * 4 + 3] > 127;
    };
    dotsCoarse = makeDots(STEP_COARSE, isLand);
    dotsFine = makeDots(STEP_FINE, isLand);
    readColors();
    ready = true;
    new ResizeObserver(resize).observe(stage);
    new MutationObserver(() => { readColors(); request(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColors(); request(); });
    bind();
    resize();
    $('#loading').hidden = true;
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    W = Math.max(50, r.width); H = Math.max(50, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    R0 = Math.min(W, H) * 0.43;
    if (ready) draw(false);   // draw at once: a page in a background tab gets no animation frames
    request();
  }

  const request = () => { if (ready && !raf) raf = requestAnimationFrame(frame); };
  const autoOn = (now) => !reduce.matches && S.view === 'globe' && !S.country && !S.firm && !dragging && !anim && now - lastTouch > 3500 && document.visibilityState === 'visible';

  function frame(now) {
    raf = 0;
    if (anim) {
      const t = clamp((now - anim.t0) / anim.ms, 0, 1), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      v.lng = anim.from.lng + anim.dLng * e;
      v.lat = anim.from.lat + (anim.to.lat - anim.from.lat) * e;
      const lk = Math.log(anim.from.k) + (Math.log(anim.to.k) - Math.log(anim.from.k)) * e - anim.dip * Math.sin(Math.PI * t);
      v.k = Math.max(1, Math.exp(lk));
      if (t >= 1) { v.lng = ((anim.to.lng + 540) % 360) - 180; v.k = anim.to.k; anim = null; }
    } else if (autoOn(now)) {
      v.lng = ((v.lng + 0.045 + 540) % 360) - 180;
    }
    const moving = !!anim || dragging || autoOn(now) || now - lastMove < 140;
    draw(moving);
    if (anim || autoOn(now)) request();
    else if (moving) { clearTimeout(settle); settle = setTimeout(request, 170); }
  }

  function flyTo(to, ms = 1100) {
    if (!ready) { Object.assign(v, to); return; }
    const target = { lng: to.lng, lat: clamp(to.lat, -80, 80), k: clamp(to.k ?? v.k, 1, KMAX) };
    if (reduce.matches) { Object.assign(v, target); anim = null; request(); return; }
    let dLng = target.lng - v.lng; dLng = ((dLng + 540) % 360) - 180;
    const dist = d3.geoDistance([v.lng, v.lat], [target.lng, target.lat]);
    const dip = dist > 0.5 ? Math.min(0.9, dist * 0.35) * Math.min(1, Math.log(Math.min(v.k, target.k)) + 0.2) : 0;
    anim = { from: { ...v }, to: target, dLng, dip: Math.max(0, dip), t0: performance.now(), ms };
    request();
  }

  function draw(moving) {
    const R = R0 * v.k, cx = W / 2, cy = H / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    proj.scale(R).translate([cx, cy]).rotate([-v.lng, -v.lat, 0]);

    // sphere
    const g = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.36, R * 0.05, cx, cy, R);
    g.addColorStop(0, col.sea); g.addColorStop(1, col.sea2);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fillStyle = g; ctx.fill();

    // land body: the detailed coastline costs about 30 ms a frame, so it is drawn only once the globe rests
    ctx.beginPath(); path(moving ? landLo : land); ctx.fillStyle = col.land; ctx.fill();

    // dot matrix
    const l0 = v.lng * RAD, p0 = v.lat * RAD, sl = Math.sin(l0), cl = Math.cos(l0), sp = Math.sin(p0), cp = Math.cos(p0);
    const ex = -sl, ey = cl, nx = -sp * cl, ny = -sp * sl, nz = cp, ox = cp * cl, oy = cp * sl, oz = sp;
    const fine = v.k >= 1.6, dots = fine ? dotsFine : dotsCoarse, stepPx = (fine ? STEP_FINE : STEP_COARSE) * RAD * R;
    const dr = clamp(stepPx * 0.2, 0.75, 2.6);
    const minDepth = Math.max(0.03, Math.cos(Math.asin(Math.min(1, (Math.hypot(W, H) / 2 + 4) / R))));
    const dotFade = clamp(1.3 - v.k * 0.15, 0.45, 1);
    ctx.fillStyle = col.dot;
    for (let band = 0; band < 2; band++) {
      ctx.globalAlpha = (band ? 1 : 0.45) * dotFade;
      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 3) {
        const x = dots[i], y = dots[i + 1], z = dots[i + 2];
        const d = x * ox + y * oy + z * oz;
        if (d < minDepth) continue;
        if ((d < 0.42) !== (band === 0)) continue;
        const sx = cx + R * (x * ex + y * ey), sy = cy - R * (x * nx + y * ny + z * nz);
        if (sx < -3 || sx > W + 3 || sy < -3 || sy > H + 3) continue;
        ctx.moveTo(sx + dr, sy); ctx.arc(sx, sy, dr, 0, 6.2832);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // country lines
    ctx.beginPath(); path(borders); ctx.strokeStyle = col.ink2; ctx.globalAlpha = clamp(0.34 + v.k * 0.08, 0.42, 0.85); ctx.lineWidth = v.k > 2.5 ? 0.9 : 0.6; ctx.stroke(); ctx.globalAlpha = 1;

    // hovered and selected country
    if (hoverCountry && (!S.country || hoverCountry.a2 !== S.country)) { ctx.beginPath(); path(hoverCountry); ctx.strokeStyle = col.ink2; ctx.lineWidth = 1; ctx.stroke(); }
    const sel = S.country && featByA2.get(S.country);
    if (sel) {
      ctx.beginPath(); path(sel);
      ctx.globalAlpha = 0.09; ctx.fillStyle = col.accent; ctx.fill();
      ctx.globalAlpha = 1; ctx.strokeStyle = col.accent; ctx.lineWidth = 1.4; ctx.stroke();
    }

    // sphere edge
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.strokeStyle = col.line; ctx.lineWidth = 1; ctx.stroke();

    // markers
    markers = [];
    const firmSel = S.firm ? D.firm.get(S.firm) : null;
    const firmCities = firmSel ? new Map(firmSel.offices.map((o) => [o.key, o.hq ? 'hq' : 'br'])) : null;
    // small dots on the whole globe, where hundreds of cities share the view; full size once zoomed in
    const zs = clamp(0.55 + 0.15 * Math.log2(v.k), 0.55, 1.2);
    for (const c of D.cities.values()) {
      const n = cityCount.get(c.key) || 0;
      if (!n && !(firmCities && firmCities.has(c.key))) continue;
      const la = c.lat * RAD, lo = c.lng * RAD, cl2 = Math.cos(la);
      const x = cl2 * Math.cos(lo), y = cl2 * Math.sin(lo), z = Math.sin(la);
      const d = x * ox + y * oy + z * oz;
      if (d < 0.06) continue;
      const sx = cx + R * (x * ex + y * ey), sy = cy - R * (x * nx + y * ny + z * nz);
      if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;
      // with a firm selected its offices are drawn at one size: head office in the accent, branch offices in a second colour
      const of = firmCities ? firmCities.get(c.key) || null : null;
      const r = of ? (of === 'hq' ? 7 : 5.5) : (2.4 + 2.1 * Math.log2(1 + n)) * zs * (0.6 + 0.4 * d);
      const dim = (S.country && c.country !== S.country && !firmCities) || (firmCities && !of);
      markers.push({ c, n, x: sx, y: sy, r, dim, of });
    }
    if (!firmCities && !S.country) {
      // groups are formed on the map, not on screen, so they hold still while the globe turns; they change only with the zoom step
      const place = (u) => {
        const d = u[0] * ox + u[1] * oy + u[2] * oz;
        if (d < 0.06) return null;
        const sx = cx + R * (u[0] * ex + u[1] * ey), sy = cy - R * (u[0] * nx + u[1] * ny + u[2] * nz);
        return sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20 ? null : [sx, sy, d];
      };
      markers = cluster(markers, zs, place);
    }
    markers.sort((a, b) => !!a.of - !!b.of || b.dim - a.dim || b.n - a.n || (a.c.key < b.c.key ? -1 : 1));   // small cities on top, so none is hidden under a large one
    for (const m of markers) {
      const fill = m.of === 'br' ? col.branch : col.accent;
      ctx.globalAlpha = m.dim ? (firmCities ? 0.16 : 0.3) : 1;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r + (m.r < 4 ? 0.9 : 1.4), 0, 6.2832); ctx.fillStyle = col.sheet; ctx.fill();
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.2832); ctx.fillStyle = fill; ctx.fill();
      const on = m.c.key === S.city || m.c === hoverCity;
      // a group of nearby cities gets a thin second ring, so it reads as several places
      if (m.members) { ctx.beginPath(); ctx.arc(m.x, m.y, m.r + 3.2, 0, 6.2832); ctx.strokeStyle = fill; ctx.globalAlpha = 0.55; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1; }
      if (on) { ctx.beginPath(); ctx.arc(m.x, m.y, m.r + 5, 0, 6.2832); ctx.strokeStyle = m.c === hoverCity && m.c.key !== S.city ? col.ink : fill; ctx.lineWidth = 1.4; ctx.stroke(); }
    }
    ctx.globalAlpha = 1;

    // labels: biggest first, skip any that would overlap one already drawn
    ctx.font = '500 11.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const boxes = [];
    const must = (m) => m.c.key === S.city || m.c === hoverCity;
    // Only the main cities get a name, so a turning globe stays calm. The cut depends on zoom only, and the order
    // is each city's own firm count, which does not change while the globe turns.
    const size = (m) => m.c.firms.length;
    const cut = v.k < 1.5 ? 22 : v.k < 2.6 ? 9 : v.k < 5 ? 4 : v.k < 10 ? 2 : 1;
    const want = (m) => !m.dim && (must(m) || m.of || size(m) >= (S.country && m.c.country === S.country ? Math.min(cut, 4) : cut));
    const list = markers.filter(want).sort((a, b) => must(b) - must(a) || (b.of === 'hq') - (a.of === 'hq') || size(b) - size(a) || a.c.key.localeCompare(b.c.key));
    for (const m of list) {
      const text = m.c.name, w = ctx.measureText(text).width;
      // right of the marker, else left; a label may not cover another label or another marker, so it never jumps above or below
      const spots = [[m.x + m.r + 6, m.y], [m.x - m.r - 6 - w, m.y]];
      let at = null, box = null;
      for (const sp of spots) {
        const b = [sp[0] - 2, sp[1] - 8, sp[0] + w + 2, sp[1] + 8];
        // names keep a clear gap to each other, so two neighbouring cities never both carry one
        const GX = 26, GY = 12;
        const clash = b[0] < 4 || b[2] > W - 4 || boxes.some((o) => !(b[2] + GX < o[0] || b[0] - GX > o[2] || b[3] + GY < o[1] || b[1] - GY > o[3])) ||
          (m.n < 25 || m.of) && markers.some((o) => o !== m && !o.dim && o.x + o.r > b[0] && o.x - o.r < b[2] && o.y + o.r > b[1] && o.y - o.r < b[3]);
        if (!clash) { at = sp; box = b; break; }
      }
      // the selected or hovered city always gets its name, even in a crowded region
      if (!box && must(m)) { at = spots[0]; box = [at[0] - 2, at[1] - 8, at[0] + w + 2, at[1] + 8]; }
      if (!box) continue;
      boxes.push(box);
      ctx.strokeStyle = col.sea; ctx.lineWidth = 3.5; ctx.strokeText(text, at[0], at[1] + 0.5);
      ctx.fillStyle = col.ink; ctx.fillText(text, at[0], at[1] + 0.5);
    }

    // readout: centre coordinates and a true scale bar for the middle of the view
    const la = v.lat, lo = v.lng;
    $('#coord').textContent = `${Math.abs(la).toFixed(1)}°${la >= 0 ? 'N' : 'S'}  ${Math.abs(lo).toFixed(1)}°${lo >= 0 ? 'E' : 'W'}`;
    const kmPerPx = 6371 / R, maxKm = 110 * kmPerPx, pow = Math.pow(10, Math.floor(Math.log10(maxKm)));
    const nice = [5, 2, 1].map((m) => m * pow).find((x) => x <= maxKm) || pow;
    $('#scale-line').style.width = Math.round(nice / kmPerPx) + 'px';
    $('#scale-text').textContent = `${nice.toLocaleString('en-GB')} km`;
  }

  // Cities whose dots would overlap merge into one marker, named after the city with most firms. The grouping is
  // worked out on the sphere for a fixed zoom step and kept until the zoom step or the filters change, so the dots
  // do not regroup or swap places while the globe turns. The selected city always stays on its own.
  let groupCache = null;
  function cluster(list, zs, place) {
    const kq = Math.pow(2, Math.round(Math.log2(v.k) * 3) / 3);
    const zq = clamp(0.55 + 0.15 * Math.log2(kq), 0.55, 1.2), Rq = R0 * kq;
    const size = (n, z) => (2.4 + 2.1 * Math.log2(1 + n)) * z;
    const key = kq + '|' + S.city + '|' + (F.roles || '');
    if (!groupCache || groupCache.key !== key || groupCache.vis !== visibleSet || groupCache.cc !== cityCount) {
      let groups = [];
      for (const c of D.cities.values()) {
        const n = cityCount.get(c.key) || 0;
        if (!n || c.key === S.city) continue;
        const la = c.lat * RAD, lo = c.lng * RAD, cl = Math.cos(la);
        const firms = new Set();
        for (const f of c.firms) if (visibleSet.has(f) && (!F.roles || f.roles.some((r) => r.at.includes(c.key)))) firms.add(f);
        groups.push({ c, n, top: n, w: n, u: [cl * Math.cos(lo), cl * Math.sin(lo), Math.sin(la)], cities: [c], firms, r: size(n, zq) });
      }
      for (let pass = 0; pass < 5; pass++) {
        groups.sort((a, b) => b.firms.size - a.firms.size || (a.c.key < b.c.key ? -1 : 1));
        const used = new Set(), next = [];
        let merged = false;
        for (const g of groups) {
          if (used.has(g)) continue;
          used.add(g);
          for (const h of groups) {
            if (used.has(h)) continue;
            const dot = g.u[0] * h.u[0] + g.u[1] * h.u[1] + g.u[2] * h.u[2];
            if (dot < 0.9) continue;
            if (Math.acos(Math.min(1, dot)) * Rq >= h.r + g.r + 5) continue;   // dots that would touch or overlap become one
            used.add(h); merged = true;
            const t = g.w + h.w;
            const u = [0, 1, 2].map((i) => (g.u[i] * g.w + h.u[i] * h.w) / t), len = Math.hypot(...u);
            g.u = u.map((x) => x / len); g.w = t;
            g.cities.push(...h.cities); for (const f of h.firms) g.firms.add(f);
            if (h.top > g.top) { g.c = h.c; g.top = h.top; }   // named after its single biggest city
            g.r = size(g.firms.size, zq);
          }
          next.push(g);
        }
        groups = next;
        if (!merged) break;
      }
      groupCache = { key, vis: visibleSet, cc: cityCount, groups };
    }
    const out = list.filter((m) => m.dim || m.c.key === S.city);
    for (const g of groupCache.groups) {
      const p = place(g.u);
      if (!p) continue;
      const one = g.cities.length === 1, n = one ? g.n : g.firms.size;
      const m = { c: g.c, n, x: p[0], y: p[1], r: size(n, zs) * (0.85 + 0.15 * p[2]), dim: false, of: null };
      if (!one) m.members = g.cities;
      out.push(m);
    }
    return out;
  }

  function markerAt(x, y) {
    // the smallest dot under the pointer wins, as it is drawn on top; otherwise the nearest dot within reach
    let best = null, br = 1e9, near = null, bd = 7;
    for (const m of markers) {
      const d = Math.hypot(m.x - x, m.y - y) - m.r;
      if (d <= 1.5 && m.r < br) { br = m.r; best = m; }
      if (d < bd) { bd = d; near = m; }
    }
    return best || near;
  }
  function countryAt(x, y) {
    if (Math.hypot(x - W / 2, y - H / 2) > R0 * v.k) return null;
    const p = proj.invert([x, y]);
    if (!p || isNaN(p[0])) return null;
    for (const f of feats) {
      const [[w, s], [e, n]] = f.bounds;
      if (p[1] < s || p[1] > n) continue;
      if (w <= e ? p[0] < w || p[0] > e : p[0] < w && p[0] > e) continue;
      if (d3.geoContains(f, p)) return f;
    }
    return null;
  }

  function bind() {
    const pts = new Map();
    let start = null, moved = false, pinch = 0;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const touch = () => { lastTouch = lastMove = performance.now(); setTimeout(request, 3600); };

    cv.addEventListener('pointerdown', (e) => {
      cv.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, pos(e));
      if (pts.size === 1) { start = { p: pos(e), lng: v.lng, lat: v.lat }; moved = false; }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]) / v.k; }
      anim = null; touch();
    });
    cv.addEventListener('pointermove', (e) => {
      const p = pos(e);
      if (pts.has(e.pointerId)) {
        pts.set(e.pointerId, p);
        if (pts.size === 2) {
          const [a, b] = [...pts.values()];
          v.k = clamp(Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch, 1, KMAX); moved = true; request(); touch(); return;
        }
        const dx = p[0] - start.p[0], dy = p[1] - start.p[1];
        if (!moved && Math.hypot(dx, dy) < 4) return;
        moved = true; dragging = true; cv.classList.add('dragging'); tip.hidden = true;
        const per = 180 / Math.PI / (R0 * v.k);
        v.lng = ((start.lng - dx * per + 540) % 360) - 180;
        v.lat = clamp(start.lat + dy * per, -80, 80);
        request(); touch(); return;
      }
      // hover
      const m = markerAt(p[0], p[1]);
      const hc = m ? m.c : null, hk = m ? null : countryAt(p[0], p[1]);
      if (hc !== hoverCity || hk !== hoverCountry) { hoverCity = hc; hoverCountry = hk; request(); }
      cv.classList.toggle('pointing', !!(m || hk));
      if (m && m.members) { tip.textContent = `${m.c.name} and ${plural(m.members.length - 1, 'nearby city', 'nearby cities')} · ${plural(m.n, 'firm', 'firms')} · click to zoom in`; tip.style.left = m.x + 'px'; tip.style.top = m.y - m.r + 'px'; tip.hidden = false; }
      else if (m) { tip.textContent = m.of ? `${m.c.name} · ${m.of === 'hq' ? 'head office' : 'branch office'} of ${D.firm.get(S.firm).name}` : `${m.c.name} · ${plural(m.n, 'office', 'offices')}`; tip.style.left = m.x + 'px'; tip.style.top = m.y - m.r + 'px'; tip.hidden = false; }
      else if (hk) { const k = hk.a2 && D.countries.get(hk.a2); tip.textContent = `${hk.a2 ? cname(hk.a2) : hk.properties.name}${k ? ' · ' + plural(firmsIn(hk.a2).length, 'firm', 'firms') : ''}`; tip.style.left = p[0] + 'px'; tip.style.top = p[1] + 'px'; tip.hidden = false; }
      else tip.hidden = true;
    });
    const up = (e) => {
      if (!pts.has(e.pointerId)) return;
      const p = pos(e);
      pts.delete(e.pointerId);
      if (pts.size) return;
      dragging = false; cv.classList.remove('dragging'); touch();
      if (moved || e.type === 'pointercancel') return;
      const m = markerAt(p[0], p[1]);
      if (m && m.members) { const pts = m.members; const lng = d3.geoCentroid({ type: 'MultiPoint', coordinates: pts.map((c) => [c.lng, c.lat]) }); const spread = Math.max(...pts.map((c) => d3.geoDistance(lng, [c.lng, c.lat]) / RAD)); flyTo({ lng: lng[0], lat: lng[1], k: clamp(Math.max(v.k * 2.5, 14 / Math.max(spread, 0.05)), 1, KMAX) }, 700); return; }
      if (m) { route(m.of && S.firm ? `firm-${S.firm}@${m.c.key}` : 'city-' + m.c.key); return; }
      const f = countryAt(p[0], p[1]);
      if (f && f.a2) route('country-' + f.a2.toLowerCase());
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { tip.hidden = true; if (hoverCity || hoverCountry) { hoverCity = hoverCountry = null; request(); } });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); anim = null; v.k = clamp(v.k * Math.exp(-e.deltaY * 0.0016), 1, KMAX); request(); touch(); }, { passive: false });
    cv.addEventListener('keydown', (e) => {
      const step = 12 / v.k;
      if (e.key === 'ArrowLeft') v.lng -= step; else if (e.key === 'ArrowRight') v.lng += step;
      else if (e.key === 'ArrowUp') v.lat = clamp(v.lat + step, -80, 80); else if (e.key === 'ArrowDown') v.lat = clamp(v.lat - step, -80, 80);
      else if (e.key === '+' || e.key === '=') v.k = clamp(v.k * 1.3, 1, KMAX); else if (e.key === '-') v.k = clamp(v.k / 1.3, 1, KMAX);
      else return;
      e.preventDefault(); anim = null; request(); touch();
    });
    $('#z-in').addEventListener('click', () => { flyTo({ lng: v.lng, lat: v.lat, k: v.k * 1.6 }, 350); touch(); });
    $('#z-out').addEventListener('click', () => { flyTo({ lng: v.lng, lat: v.lat, k: v.k / 1.6 }, 350); touch(); });
    document.addEventListener('visibilitychange', request);
  }

  // Where to look for a country: centred on its listed cities, wide enough to show the country.
  function countryView(cc) {
    const k = D.countries.get(cc), f = featByA2.get(cc);
    const areaDeg = f ? Math.sqrt(f.area) / RAD : 6;
    if (k && k.cities.size) {
      let x = 0, y = 0, z = 0; const pts = [...k.cities.values()];
      for (const c of pts) { const cl = Math.cos(c.lat * RAD); x += cl * Math.cos(c.lng * RAD); y += cl * Math.sin(c.lng * RAD); z += Math.sin(c.lat * RAD); }
      const lng = Math.atan2(y, x) / RAD, lat = Math.atan2(z, Math.hypot(x, y)) / RAD;
      const spread = Math.max(...pts.map((c) => d3.geoDistance([lng, lat], [c.lng, c.lat]) / RAD));
      return { lng, lat, k: clamp(34 / Math.max(spread * 1.3, areaDeg * 0.6, 1.2), 1.5, 22) };
    }
    if (f) { const c = d3.geoCentroid(f); return { lng: c[0], lat: c[1], k: clamp(34 / Math.max(areaDeg * 0.7, 3.8), 1.5, 7.5) }; }
    return null;
  }

  function focus() {
    if (!ready) return;
    if (S.firm) {
      const f = D.firm.get(S.firm), here = f.offices.find((o) => o.key === S.city) || f.offices.find((o) => o.country === S.country) || f.hq;
      flyTo({ lng: here.lng, lat: here.lat, k: clamp(v.k, 3.2, 22) });
    } else if (S.city) {
      const c = D.cities.get(S.city); flyTo({ lng: c.lng, lat: c.lat, k: clamp(v.k, 11, 26) });
    } else if (S.country) {
      const t = countryView(S.country); if (t) flyTo(t);
    } else flyTo({ lng: v.lng, lat: Math.abs(v.lat) > 40 ? 26 : v.lat, k: 1 }, 800);
  }

  // Turn and zoom so that all the given offices are in view (as far as one side of a globe can show them).
  function fit(pts) {
    let x = 0, y = 0, z = 0;
    for (const c of pts) { const cl = Math.cos(c.lat * RAD); x += cl * Math.cos(c.lng * RAD); y += cl * Math.sin(c.lng * RAD); z += Math.sin(c.lat * RAD); }
    if (Math.hypot(x, y, z) < 1e-6) { flyTo({ lng: pts[0].lng, lat: pts[0].lat, k: 1 }); return; }
    const lng = Math.atan2(y, x) / RAD, lat = Math.atan2(z, Math.hypot(x, y)) / RAD;
    const spread = Math.max(...pts.map((c) => d3.geoDistance([lng, lat], [c.lng, c.lat]) / RAD));
    flyTo({ lng, lat, k: clamp(34 / Math.max(spread * 1.3, 1.2), 1, 22) });
  }

  return { init, request, focus, flyTo, fit, hasCountry: (cc) => featByA2.has(cc) };
})();

/* ---------------------------------------------------------------- render */
const ext = '<span aria-hidden="true">↗</span>';
const dataUrl = (u) => (typeof u === 'string' && /^https?:\/\//.test(u) ? u : null);   // links from our own checked data files
const link = (url, label, cls = 'btn btn-small') => (dataUrl(url) ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ${ext}</a>` : '');

// Where a firm sits, seen from the place the visitor is looking at.
function officeLine(f) {
  const hq = f.hq, n = f.offices.length, names = (l, max) => l.slice(0, max).map((o) => o.city).join(', ') + (l.length > max ? ` +${l.length - max}` : '');
  if (S.city) { const other = f.offices.filter((o) => o.key !== S.city); return other.length ? `Also in ${names(other, 3)}` : 'Only office'; }
  if (S.country) {
    const here = f.offices.filter((o) => o.country === S.country), abroad = n - here.length;
    return `${here.length > 1 ? 'Offices in ' : ''}${names(here, 3)}${abroad ? ` · ${plural(abroad, 'office', 'offices')} abroad` : ''}`;
  }
  return n > 1 ? `${plural(n, 'office', 'offices')} · ${names(f.offices, 3)}` : `${hq.city}, ${cname(hq.country)}`;
}
// Ways in without a posted ad. Shown apart from open roles, never counted as one.
const waysLine = (f) => (f.openApplications || f.internships ? `<span class="ways">${[f.openApplications && 'Takes open applications', f.internships && 'Internship programme'].filter(Boolean).join(' · ')}</span>` : '');
// "12 firms here take open applications": a count that switches the filter on.
function waysCount(list, here) {
  const n = list.filter((f) => f.openApplications).length;
  if (!n && !F.open) return '';
  return `<p class="note ways-note" style="margin:0">${F.open ? `Showing only firms that take open applications. <button class="linkbtn" type="button" data-ways="off">Show all firms</button>`
    : `${plural(n, 'firm', 'firms')}${here ? ' here' : ''} ${n === 1 ? 'takes' : 'take'} open applications, without a posted ad. <button class="linkbtn" type="button" data-ways="on">Show them</button>`}</p>`;
}
// General job sites the directory does not include, as direct links: the big worldwide ones first, then the country's own.
function jobSitesHtml(cc) {
  const s = D.sites.get(cc);
  if (!s) return '';
  const world = cc === 'WORLD';
  const row = (l) => `<div class="chips">${l.map((x) => `<a class="chip" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}${x.search ? '<b>search</b>' : ''} ${ext}</a>`).join('')}</div>`;
  const major = s.sites.filter((x) => x.major), local = s.sites.filter((x) => !x.major);
  return `<div class="sec job-sites"><div class="sec-head"><h3>${world ? 'More jobs on the big job sites' : 'More jobs on other sites'}</h3></div>
    <p class="note" style="margin:0">Roles from these job sites are not included here, so there may be more openings${world ? '' : ` in ${esc(cname(cc))}`}. Search for <b>${esc(s.term)}</b>${s.sites.some((x) => x.search) ? '. Links marked “search” open with it filled in' : ''}.${world ? ' Pick a country to get the local job title and sites.' : ''}</p>
    ${row(major)}
    ${local.length ? `<p class="mono" style="margin:0">Local job sites</p>${row(local)}` : ''}</div>`;
}
function firmRowInner(f) {
  const here = rolesIn(f).length, all = f.roles.length, sc = S.city || S.country;
  const badge = here ? `<span class="badge">${plural(here, 'role', 'roles')} seen${sc ? ' here' : ''}</span>` : all ? `<span class="badge badge-off">${plural(all, 'role', 'roles')} at other offices</span>` : '';
  return `<span class="frow-top"><span class="frow-name">${esc(f.name)}</span>${badge}</span>
    <span class="frow-meta">${esc(TYPE[f.type] || '')} · ${esc(officeLine(f))}</span>
    ${waysLine(f)}
    <span class="frow-sum">${esc(f.summary)}</span>
    <span class="tags">${f.focus.map((t) => `<span>${esc(FOCUS[t] || t)}</span>`).join('')}</span>`;
}
// The city a role is for. Roles tied to an office link to that office of the firm.
function roleWhere(f, r) {
  if (r.at.length) return r.at.map((k) => { const c = D.cities.get(k); return `<button class="rolecity" type="button" data-go="firm-${esc(f.id)}@${esc(k)}">${esc(c.name)}, ${esc(cname(c.country))}</button>`; }).join(' · ');
  return esc(r.city || (r.country ? cname(r.country) : '')) || 'Location not stated';
}
// New: first seen in the last 14 days before the latest sweep.
// Seen dates were first recorded on 8 Dec 2026, so roles first seen that day are only new if their ad says so.
const TRACK_START = '2026-12-08';
const within14 = (d) => !!d && Date.parse(D.checked) - Date.parse(d) <= 14 * 864e5;
const isNew = (r) => within14(r.posted) || (!!r.first_seen && r.first_seen > TRACK_START && within14(r.first_seen));
const roleSrc = (r) => (isNew(r) ? ' · <span class="badge badge-new">New</span>' : '') + (r.via ? ` · via ${esc(r.via)}` : '') + (r.posted ? ` · posted ${esc(fmtDate(r.posted))}` : '') + (r.until ? ` · apply by ${esc(fmtDate(r.until))}` : '');
const SIGNAL = { competition: 'Won a competition', commission: 'New commission', office: 'New office', merger: 'Merger', funding: 'Funding' };
// Ways into a firm beyond a posted ad: speculative applications, internships, recent wins worth naming in a letter.
function waysInHtml(f) {
  const rows = [];
  if (f.openApplications) {
    const c = f.openApplicationsContact;
    rows.push(`<li><b>Open applications welcome.</b> <span class="frow-meta">Their careers page invites speculative applications${c ? `: ${/^https?:/.test(c) ? link(c, 'application form') : `<a href="mailto:${esc(c)}">${esc(c)}</a>`}` : '.'}</span></li>`);
  }
  if (f.internships) rows.push(`<li><b>Internship programme.</b> <span class="frow-meta">Their careers page describes internships, even when no ad is open.</span></li>`);
  for (const x of (f.signals || []).slice(0, 4)) rows.push(`<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)} ${ext}</a><span class="frow-meta">${esc(SIGNAL[x.kind] || 'News')} · ${esc(fmtDate(x.date))}</span></li>`);
  if (!rows.length) return '';
  return `<div class="sec"><div class="sec-head"><h3>Ways in without an ad</h3></div><ul class="roles">${rows.join('')}</ul>
    ${(f.signals || []).length ? '<p class="note" style="margin:0">Firms hire after they win work. A recent win is a good reason to write to them.</p>' : ''}</div>`;
}
// Other places where this firm's openings appear, plus a ready-made job search for the firm's name.
function elsewhereHtml(f) {
  const q = encodeURIComponent(`"${f.name}"`);
  const items = [...(f.elsewhere || []).map((e) => link(e.url, e.name)),
    link(`https://www.linkedin.com/jobs/search/?keywords=${q}`, 'Search LinkedIn jobs')];
  return `<div class="sec"><div class="sec-head"><h3>Where else they post jobs</h3></div>
    <div class="links">${items.join('')}</div>
    ${(f.elsewhere || []).length ? '' : '<p class="note" style="margin:0">No other job page was found for this firm. The LinkedIn link runs a search for its name.</p>'}</div>`;
}
const JOB_KIND = { public: 'Public sector', developer: 'Developer', nonprofit: 'Non-profit', university: 'University', firm: 'Firm', other: 'Employer' };
const jobsIn = (cc, city) => D.jobs.filter((j) => (city ? j.at === city : cc ? j.country === cc : true));
function otherJobsHtml(list, title) {
  if (!list.length) return '';
  return `<div class="sec"><div class="sec-head"><h3>${esc(title)}</h3><span class="mono">${list.length}</span></div>
    ${(() => { const li = (j) => `<li><a href="${esc(j.url)}" target="_blank" rel="noopener">${esc(j.title)} ${ext}</a><span class="frow-meta">${j.website ? `<a href="${esc(j.website)}" target="_blank" rel="noopener">${esc(j.employer)}</a>` : esc(j.employer)} · ${esc(JOB_KIND[j.kind] || 'Employer')} · ${esc(j.city || cname(j.country))}${roleSrc(j)}</span></li>`;
      return `<ul class="roles">${list.slice(0, 8).map(li).join('')}</ul>${list.length > 8 ? `<details class="work"><summary>${list.length - 8} more</summary><ul class="roles">${list.slice(8).map(li).join('')}</ul></details>` : ''}`; })()}
    <p class="note" style="margin:0">Councils, agencies, developers and other employers outside the firm list, seen on job platforms.</p></div>`;
}
const ROUTE_KIND = { public_sector_portal: 'Public-sector job portals', specialist_board: 'Specialist job boards', recruiter: 'Specialist recruiters', graduate_scheme: 'Graduate schemes', traineeship: 'Traineeships', competition_results: 'Competition results (winners hire)', network: 'Networks and associations', alert_feed: 'Job alerts and feeds', university_portal: 'University career portals' };
function routesHtml(cc) {
  const n = D.notes.get(cc), rs = (n && n.routes) || [];
  if (!rs.length && !(n && n.apply_note)) return '';
  const groups = Object.keys(ROUTE_KIND).map((k) => [k, rs.filter((r) => r.kind === k)]).filter(([, l]) => l.length);
  return `<details class="work" open><summary>More ways in</summary>
    ${groups.map(([k, l]) => `<p class="mono roles-h">${esc(ROUTE_KIND[k])}</p><ul class="roles">${l.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)} ${ext}</a>${r.search_url ? ` <a class="mono" href="${esc(r.search_url)}" target="_blank" rel="noopener">planning roles ${ext}</a>` : ''}<span class="frow-meta">${esc(r.note || '')}${r.opens || r.closes ? `${r.note ? ' · ' : ''}${r.opens ? 'opens ' + esc(r.opens) : ''}${r.opens && r.closes ? ', ' : ''}${r.closes ? 'closes ' + esc(r.closes) : ''}` : ''}</span></li>`).join('')}</ul>`).join('')}
    ${n.apply_note ? `<p class="mono roles-h">Applying speculatively: what one firm here asks for</p><p class="note" style="margin:0">${esc(n.apply_note.text)} ${link(n.apply_note.source, 'Source')}</p>` : ''}
  </details>`;
}
// Head office first, then the other offices folded away, grouped by country and sorted A to Z.
function officesHtml(f, opts) {
  const chip = (o, label) => `<button class="chip${o.hq ? ' is-hq' : ''}${opts.heading && o.key === S.city ? ' is-here' : ''}" type="button" data-go="firm-${esc(f.id)}@${esc(o.key)}">${esc(o.city)}${label ? `<b>${esc(label)}</b>` : ''}</button>`;
  const head = `<span class="chips">${chip(f.hq, 'Head office')}</span>`;
  const rest = f.offices.filter((o) => o !== f.hq);
  if (!rest.length) return head;
  const byCountry = new Map();
  for (const o of rest) { if (!byCountry.has(o.country)) byCountry.set(o.country, []); byCountry.get(o.country).push(o); }
  const groups = [...byCountry].sort((a, b) => cname(a[0]).localeCompare(cname(b[0])));
  const one = groups.length === 1 && groups[0][0] === f.hq.country;
  const open = opts.heading && rest.some((o) => o.key === S.city);
  return `${head}<details class="offices"${open ? ' open' : ''}><summary>${plural(rest.length, 'other office', 'other offices')}${one ? '' : ` in ${plural(groups.length, 'country', 'countries')}`}</summary>
    ${groups.map(([cc, l]) => `<div class="office-group">${one ? '' : `<span class="mono">${esc(cname(cc))}</span>`}<span class="chips">${l.sort((a, b) => a.city.localeCompare(b.city)).map((o) => chip(o)).join('')}</span></div>`).join('')}</details>`;
}
function firmDetail(f, opts = {}) {
  const sc = S.city || S.country, scName = S.city ? D.cities.get(S.city).name : S.country ? cname(S.country) : '';
  const here = sc ? rolesIn(f) : f.roles, rest = sc ? f.roles.filter((r) => !here.includes(r)) : [];
  const li = (r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)} ${ext}</a><span class="frow-meta">${roleWhere(f, r)}${roleSrc(r)}</span></li>`;
  const roles = f.roles.length
    ? `<div class="sec"><div class="sec-head"><h3>Open roles seen</h3><span class="mono">${esc(fmtDate(f.checked))}</span></div>
        ${sc ? (here.length ? `${rest.length ? `<p class="mono roles-h">In ${esc(scName)}</p>` : ''}<ul class="roles">${here.map(li).join('')}</ul>` : `<p class="note" style="margin:0">No role seen for ${esc(scName)}. The roles below are at other offices of the firm.</p>`) : `<ul class="roles">${here.map(li).join('')}</ul>`}
        ${rest.length ? `<p class="mono roles-h">At other offices</p><ul class="roles">${rest.map(li).join('')}</ul>` : ''}
        <p class="note">Roles change daily. Each link opens the ad itself: on the firm's own careers page, or on the job platform named next to it.</p></div>`
    : `<p class="note">${f.careers ? (f.careersChecked ? `No urban design or planning role was listed on their careers page on ${esc(fmtDate(f.checked))}.` : 'Their job listings could not be read automatically. Open the careers page to see current roles.') : 'No careers page found. Many small studios accept open applications by email.'}</p>`;
  const cur = S.city && f.offices.find((o) => o.key === S.city);
  const whereLine = cur ? (cur.hq ? `Head office in ${cur.city}` : `Branch office in ${cur.city} · head office in ${f.hq.city}, ${cname(f.hq.country)}`) : officeLine(f);
  return `<div class="detail">
    ${opts.heading ? `<div><h2>${esc(f.name)}</h2><p class="frow-meta" style="margin:4px 0 0">${esc(whereLine)}</p><p class="lede">${esc(f.summary)}</p></div>` : `<p class="frow-sum" style="margin:0">${esc(f.summary)}</p>`}
    <div class="links">${link(f.careers, 'Careers page', 'btn btn-small btn-ink')}${link(f.website, 'Website')}${link(f.evidence, 'Their urbanism work')}${opts.globe ? `<button class="btn btn-small" type="button" data-go="firm-${esc(f.id)}">Show on globe</button>` : ''}</div>
    <dl class="kv">
      <dt>Type</dt><dd>${esc(TYPE[f.type] || '')}</dd>
      <dt>Works on</dt><dd>${f.focus.map((t) => esc(FOCUS[t] || t)).join(', ') || 'Not recorded'}</dd>
      <dt>${f.offices.length > 1 ? 'Offices' : 'Office'}</dt><dd>${officesHtml(f, opts)}</dd>
      ${f.size ? `<dt>Staff</dt><dd>${esc(f.size)} people, whole firm</dd>` : ''}
      ${f.languages.length ? `<dt>Languages</dt><dd>${f.languages.map(esc).join(', ')} at the head office</dd>` : ''}
    </dl>
    ${roles}
    ${waysInHtml(f)}
    ${elsewhereHtml(f)}
    <p class="note">Checked against the firm's website on ${esc(fmtDate(f.checked))}. <button class="linkbtn" type="button" data-fix="${esc(f.id)}">Suggest a correction</button></p>
  </div>`;
}

// Order: where, then "only firms hiring", then what kind of role (directory roles tab), then the firm dropdowns.
function facetsHtml(withLocation, roleFacets = '') {
  const countries = [...D.countries.values()].sort((a, b) => a.name.localeCompare(b.name));
  const cities = S.country ? [...D.countries.get(S.country)?.cities.values() || []].sort((a, b) => a.name.localeCompare(b.name)) : [];
  const one = (set) => (set.size ? [...set][0] : '');
  const sel = (id, label, any, entries, cur) => `<div class="facet"><label class="mono" for="${id}">${label}</label><select id="${id}"><option value="">${any}</option>${entries.map(([k, l]) => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
  return `
    ${withLocation ? `<div class="facet"><label class="mono" for="fl-country">Country</label><select id="fl-country"><option value="">All countries</option>${countries.map((c) => `<option value="${c.code}"${c.code === S.country ? ' selected' : ''}>${esc(c.name)} (${c.firms.size})</option>`).join('')}</select></div>
    <div class="facet"><label class="mono" for="fl-city">City</label><select id="fl-city"${S.country ? '' : ' disabled'}><option value="">${S.country ? 'All cities' : 'Choose a country first'}</option>${cities.map((c) => `<option value="${c.key}"${c.key === S.city ? ' selected' : ''}>${esc(c.name)} (${c.firms.length})</option>`).join('')}</select></div>` : ''}
    <div class="facet"><label class="check" for="fl-roles"><input type="checkbox" id="fl-roles"${F.roles ? ' checked' : ''}> Only firms with an open role seen${S.city || S.country ? ' here' : ''}</label></div>
    <div class="facet"><label class="check" for="fl-open"><input type="checkbox" id="fl-open"${F.open ? ' checked' : ''}> Takes open applications</label>
      <label class="check" for="fl-intern"><input type="checkbox" id="fl-intern"${F.intern ? ' checked' : ''}> Has an internship programme</label></div>
    ${roleFacets}
    ${sel('fl-type', 'Kind of firm', 'Any kind of firm', Object.entries(TYPE), one(F.types))}
    ${sel('fl-focus', 'Kind of work', 'Any kind of work', Object.entries(FOCUS), one(F.focus))}
    ${sel('fl-lang', 'Working language', 'Any language', D.langs.map((l) => [l, l]), F.lang)}
    ${withLocation ? `<div class="facet"><label class="mono" for="fl-q">Firm name or keyword</label><input id="fl-q" type="search" value="${esc(F.q)}" placeholder="e.g. waterfront" autocomplete="off"></div>` : ''}
    ${facetCount() ? `<button class="btn btn-small" type="button" data-clear style="align-self:flex-start">Clear ${plural(facetCount(), 'filter', 'filters')}</button>` : ''}`;
}

function statsHtml(t, parts) {
  const TAB = { firms: 'firms', hq: 'firms', cities: 'cities', countries: 'countries', roles: 'roles' };
  let i = 0;
  const cell = (n, label, cls = '') => { const p = parts[i++]; return `<button type="button" class="${cls}" data-go="dir-${TAB[p]}" title="Show the full list in the directory"><b>${n}</b><span class="mono">${label}</span></button>`; };
  return `<div class="stats">${parts.map((p) => (p === 'firms' ? cell(t.firms, t.firms === 1 ? 'Firm' : 'Firms') : p === 'cities' ? cell(t.cities, t.cities === 1 ? 'City' : 'Cities') : p === 'countries' ? cell(t.countries, 'Countries') : p === 'hq' ? cell(t.hq, t.hq === 1 ? 'Head office' : 'Head offices') : cell(t.roles, t.roles === 1 ? 'Position' : 'Positions', 'is-role'))).join('')}</div>`;
}
function firmListSection(list, title) {
  const n = facetCount();
  return `<div class="sec">
    <div class="sec-head"><h3>${esc(title)}</h3><button class="linkbtn" type="button" data-toggle-facets>${S.facetsOpen ? 'Hide filters' : n ? `Filters (${n})` : 'Filter'}</button></div>
    ${S.facetsOpen ? `<div class="sec" style="gap:14px;padding-bottom:6px">${facetsHtml(false)}</div>` : ''}
    <div class="rows">${list.length ? list.slice(0, S.plimit).map((f) => `<button class="frow" type="button" data-go="firm-${esc(f.id)}">${firmRowInner(f)}</button>`).join('') : `<p class="empty">No firm matches${n ? ' these filters' : ''} here yet. <button class="linkbtn" type="button" data-go="add">Add one</button></p>`}</div>
    ${list.length > S.plimit ? `<button class="btn more" type="button" data-pmore>Show ${Math.min(50, list.length - S.plimit)} more of ${list.length - S.plimit}</button>` : ''}
  </div>`;
}
function workingHere(cc) {
  const n = D.notes.get(cc);
  if (!n) return '';
  if (!n.regulator && !n.route && !(n.search_terms || []).length) return `<div class="sec"><div class="sec-head"><h3>Working as an urbanist in ${esc(cname(cc))}</h3></div>${routesHtml(cc)}</div>`;
  const prot = n.title_protected === true ? 'Yes' : n.title_protected === false ? 'No' : n.title_protected === 'partly' ? 'Partly' : 'Not confirmed';
  const reg = n.regulator ? (dataUrl(n.regulator_url) ? `<a href="${esc(n.regulator_url)}" target="_blank" rel="noopener">${esc(n.regulator)}</a>` : esc(n.regulator)) : '';
  const unv = new Set(n.unverified_fields || []);
  // Fields the research could not tie to a source are shown, but marked.
  const row = (k, val, field) => (val ? `<dt>${k}</dt><dd>${val}${field && unv.has(field) ? ' <span class="unv">not source-checked</span>' : ''}</dd>` : '');
  return `<div class="sec">
    <div class="sec-head"><h3>Working as an urbanist in ${esc(cname(cc))}</h3></div>
    ${n.confidence === 'low' ? '<p class="note" style="margin:0">Few solid sources were found for this country. Treat this section as a starting point.</p>' : ''}
    ${(n.search_terms || []).length ? `<div><span class="mono">Job titles to search for</span><div class="chips" style="margin-top:6px">${n.search_terms.map((t) => `<span class="term">${esc(t)}</span>`).join('')}</div></div>` : ''}
    <dl class="kv">${row('Title protected', `${prot}${reg ? `<br>${reg}` : ''}`)}${row('Language', esc(n.work_language || ''), 'work_language')}</dl>
    ${n.note && n.confidence !== 'low' ? `<p class="note" style="margin:0">${esc(n.note)}</p>` : ''}
    <details class="work"><summary>How the profession works here</summary>
      <dl class="kv">
        ${row('Called', (n.local_titles || []).map(esc).join(', '))}
        ${row('Qualifying', esc(n.route || ''), 'route')}
        ${row('Urban design', esc(n.urban_design_status || ''), 'urban_design_status')}
        ${row('Who hires', esc(n.who_hires || ''), 'who_hires')}
        ${row('From abroad', esc(n.foreign_qualifications || ''), 'foreign_qualifications')}
        ${row('Job boards', (n.job_boards || []).map((b) => `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.name)}</a>`).join(', '))}
        ${row('Sources', (n.sources || []).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">${i + 1}</a>`).join(' · '))}
      </dl>
    </details>
    ${routesHtml(cc)}
  </div>`;
}

// A country's cities: the ones with most offices as chips, every city A to Z folded away below.
const TOP_CITIES = 10;
function citiesHtml(cities) {
  if (!cities.length) return '';
  const chip = ({ c, n }) => `<button class="chip" type="button" data-go="city-${esc(c.key)}" title="${plural(n, 'office', 'offices')}">${esc(c.name)}<b>${n}</b></button>`;
  const all = cities.length > TOP_CITIES ? [...cities].sort((a, b) => a.c.name.localeCompare(b.c.name)) : [];
  return `<div class="sec"><div class="sec-head"><h3>${all.length ? 'Cities with the most offices' : 'Cities'}</h3><span class="mono">Offices</span></div>
    <div class="chips">${cities.slice(0, TOP_CITIES).map(chip).join('')}</div>
    ${all.length ? `<details class="work"><summary>All ${cities.length} cities, A to Z</summary><div class="city-az">${all.map(({ c, n }) => `<button class="linkbtn" type="button" data-go="city-${esc(c.key)}">${esc(c.name)} <span class="mono">${n}</span></button>`).join('')}</div></details>` : ''}
  </div>`;
}
// Clears the selection and returns to the whole globe.
const CLEAR = '<button class="clear-sel" type="button" data-go="globe" aria-label="Clear selection, back to the world view" title="Back to the world view">×</button>';
function renderPanel() {
  const el = $('#panel');
  const nRoles = new Map(), rc = (f) => { let n = nRoles.get(f); if (n === undefined) { n = rolesIn(f).length; nRoles.set(f, n); } return n; };
  const list = scoped().sort((a, b) => rc(b) - rc(a) || a.name.localeCompare(b.name));
  const crumb = (label, go) => (go ? `<button type="button" data-go="${go}">${esc(label)}</button><span>/</span>` : `<span>${esc(label)}</span>`);

  if (S.firm) {
    const f = D.firm.get(S.firm), city = S.city && D.cities.get(S.city);
    el.innerHTML = `<div class="panel-top"><nav class="crumbs" aria-label="Location">${crumb('World', 'globe')}${S.country ? crumb(cname(S.country), 'country-' + S.country.toLowerCase()) : ''}${city ? crumb(city.name, 'city-' + city.key) : ''}${crumb(f.name)}</nav>${CLEAR}</div>${firmDetail(f, { heading: true })}`;
  } else if (S.city) {
    const c = D.cities.get(S.city), t = tally(list, null, S.city);
    el.innerHTML = `<div class="panel-top"><nav class="crumbs" aria-label="Location">${crumb('World', 'globe')}${crumb(cname(c.country), 'country-' + c.country.toLowerCase())}${crumb(c.name)}</nav>${CLEAR}</div>
      <div><h2>${esc(c.name)}</h2><p class="lede">${esc(cname(c.country))}</p></div>
      ${statsHtml(t, ['firms', 'roles'])}
      ${waysCount(list, true)}
      ${jobSitesHtml(c.country)}
      ${firmListSection(list, 'Firms with an office here')}
      ${otherJobsHtml(jobsIn(c.country, c.key), 'Other employers hiring here')}
      <button class="btn" type="button" data-go="directory" style="align-self:flex-start">Open in directory</button>`;
  } else if (S.country) {
    const k = D.countries.get(S.country), t = tally(list, S.country, null);
    const cities = k ? [...k.cities.values()].map((c) => ({ c, n: cityCount.get(c.key) || 0 })).filter((x) => x.n).sort((a, b) => b.n - a.n || a.c.name.localeCompare(b.c.name)) : [];
    el.innerHTML = `<div class="panel-top"><nav class="crumbs" aria-label="Location">${crumb('World', 'globe')}${crumb(cname(S.country))}</nav>${CLEAR}</div>
      <div><h2>${esc(cname(S.country))}</h2></div>
      ${statsHtml(t, ['firms', 'cities', 'roles'])}
      ${waysCount(list, true)}
      ${jobSitesHtml(S.country)}
      ${citiesHtml(cities)}
      ${workingHere(S.country)}
      ${firmListSection(list, 'Firms')}
      ${otherJobsHtml(jobsIn(S.country), 'Other employers hiring')}`;
  } else {
    const t = tally(list);
    const countries = [...D.countries.values()].map((k) => { const fs = firmsIn(k.code); return { k, firms: fs.length, roles: fs.reduce((s, f) => s + f.roles.filter((r) => roleAt(r, k.code)).length, 0) }; }).filter((x) => x.firms).sort((a, b) => b.firms - a.firms || a.k.name.localeCompare(b.k.name));
    const cities = [...D.cities.values()].map((c) => ({ c, n: cityCount.get(c.key) || 0 })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 14);
    const n = facetCount();
    el.innerHTML = `<div><h1>Find the firms that do urbanism and are hiring.</h1>
        <p class="lede">Urban design and planning teams sit inside architecture and engineering firms, so a web search misses most of them. Here you'll find them with the positions they have open.</p></div>
      ${statsHtml(t, ['firms', 'cities', 'countries', 'roles'])}
      ${waysCount(list, false)}
      ${jobSitesHtml('WORLD')}
      ${n ? `<p class="note" style="margin:0">${plural(n, 'filter', 'filters')} on. <button class="linkbtn" type="button" data-clear>Clear</button></p>` : ''}
      <div class="sec"><div class="sec-head"><h3>Cities with the most offices</h3><span class="mono">Offices</span></div><div class="chips">${cities.map(({ c, n: m }) => `<button class="chip" type="button" data-go="city-${esc(c.key)}" title="${plural(m, 'office', 'offices')}">${esc(c.name)}<b>${m}</b></button>`).join('')}</div></div>
      <div class="sec"><div class="sec-head"><h3>Countries</h3><span class="mono">Firms · roles seen</span></div>
        <div class="rows">${countries.map(({ k, firms, roles }) => `<button class="crow" type="button" data-go="country-${k.code.toLowerCase()}"><span class="crow-name">${esc(k.name)}</span><span class="mono num"><b>${firms}</b></span><span class="mono num" style="min-width:2ch;text-align:right">${roles || '–'}</span></button>`).join('')}</div></div>
      ${D.boards.length ? `<div class="sec"><div class="sec-head"><h3>International job boards</h3></div><div class="rows">${D.boards.map((b) => `<a class="crow" style="grid-template-columns:1fr;text-decoration:none" href="${esc(b.url)}" target="_blank" rel="noopener"><span><span class="crow-name">${esc(b.name)} ${ext}</span><br><span class="frow-meta">${esc(b.note || '')}</span></span></a>`).join('')}</div></div>` : ''}
      <p class="note">Firm data checked on ${esc(fmtDate(D.checked))}. Missing a firm or a role? <button class="linkbtn" type="button" data-go="add">Add it</button></p>`;
  }
}

function roleFacetsHtml() {
  const chip = (group, val, label) => `<button class="chip" type="button" data-facet="${group}" data-val="${esc(val)}" aria-pressed="${F[group].has(val)}">${esc(label)}</button>`;
  return `<div class="facet"><span class="mono">Level, from the title</span><div class="chips">${LEVEL_NAMES.map((l) => chip('levels', l, l)).join('')}</div></div>
    <div class="facet"><span class="mono">Hours, where the title says</span><div class="chips">${['Full-time', 'Part-time'].map((l) => chip('hours', l, l)).join('')}</div></div>
    <div class="facet"><span class="mono">Employer</span><div class="chips">${[['firm', 'Listed firms'], ['public', 'Public sector'], ['other', 'Other employers']].map(([v, l]) => chip('emp', v, l)).join('')}</div></div>
    <div class="facet"><span class="mono">Seen</span><div class="chips">${[['Firm site', 'On the firm site'], ['Job platform', 'On a job platform'], ['New', 'New, last 14 days']].map(([v, l]) => chip('rsrc', v, l)).join('')}</div></div>
    ${roleFacetCount() ? `<button class="btn btn-small" type="button" data-clear-roles style="align-self:flex-start">Clear role filters</button>` : ''}`;
}
// Every role in one list: roles at listed firms and at councils, agencies and other employers.
function allRoles() {
  const set = new Set(scoped());
  const out = D.roles.filter((r) => set.has(r.firm) && roleAt(r, S.country, S.city)).map((r) => ({ ...r, emp: 'firm', employer: r.firm.name }));
  if (!facetCount()) for (const j of jobsIn(S.country, S.city)) out.push({ ...j, emp: j.kind === 'public' ? 'public' : 'other', level: levelOf(j.title), hours: hoursOf(j.title) });
  const ok = (r) => (!F.levels.size || F.levels.has(r.level)) && (!F.hours.size || F.hours.has(r.hours)) && (!F.emp.size || F.emp.has(r.emp))
    && ((!F.rsrc.has('Firm site') && !F.rsrc.has('Job platform')) || (F.rsrc.has('Firm site') && !r.via) || (F.rsrc.has('Job platform') && !!r.via)) && (!F.rsrc.has('New') || isNew(r));
  const when = (r) => r.posted || '';
  return out.filter(ok).sort((a, b) => when(b).localeCompare(when(a)) || a.employer.localeCompare(b.employer) || a.title.localeCompare(b.title));
}
function roleLi(r) {
  const who = r.firm ? `<button class="linkbtn" type="button" data-go="firm-${esc(r.firm.id)}">${esc(r.firm.name)}</button>` : r.website ? `<a href="${esc(r.website)}" target="_blank" rel="noopener">${esc(r.employer)}</a>` : esc(r.employer);
  const where = r.firm ? roleWhere(r.firm, r) : esc(r.city || cname(r.country));
  const kind = r.firm ? '' : ` · ${esc(JOB_KIND[r.kind] || 'Employer')}`;
  return `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)} ${ext}</a><span class="frow-meta">${who}${kind} · ${where}${r.level !== 'Not stated' ? ' · ' + esc(r.level) : ''}${r.hours ? ' · ' + esc(r.hours) : ''}${roleSrc(r)}</span></li>`;
}
function placeRows(rows, kind) {
  return `<div class="rows">${rows.slice(0, S.limit).map(({ key, name, sub, firms, roles }) => `<div class="crow" style="grid-template-columns:1fr auto auto auto">
      <button class="linkbtn crow-name" type="button" style="text-align:left" data-go="dir${kind}-${esc(key)}">${esc(name)}${sub ? ` <span class="frow-meta">${esc(sub)}</span>` : ''}</button>
      <span class="mono num"><b>${firms}</b></span><span class="mono num" style="min-width:3ch;text-align:right">${roles || '–'}</span>
      <button class="linkbtn mono" type="button" data-go="${kind}-${esc(key)}" title="Show on the globe">Globe</button></div>`).join('')}</div>
    ${rows.length > S.limit ? `<button class="btn more" type="button" data-more>Show ${Math.min(PAGE, rows.length - S.limit)} more of ${rows.length - S.limit}</button>` : ''}`;
}
function renderDir() {
  const tab = S.tab;
  const nOn = facetCount() + (tab === 'roles' ? roleFacetCount() : 0);
  $('#dir').classList.toggle('sheet-open', S.sheet);
  document.body.classList.toggle('no-scroll', S.sheet);
  $('#dir-facets').innerHTML = `<div class="facets-head"><h2 style="font-size:18px;font-weight:700">Filters</h2><button class="btn btn-small btn-ink facets-done" type="button" data-sheet="close">Show results</button></div>${facetsHtml(true, tab === 'roles' ? `<hr class="facet-rule">${roleFacetsHtml()}<hr class="facet-rule">` : '')}`;
  const el = $('#dir-results'), firms = scoped();
  const where = S.city ? `${D.cities.get(S.city).name}, ${cname(S.country)}` : S.country ? cname(S.country) : 'Worldwide';
  const t = tally(firms, S.country, S.city);
  let body, head;
  if (tab === 'roles') {
    const roles = allRoles();
    head = plural(roles.length, 'role', 'roles') + ' seen';
    body = `${roles.length ? `<ul class="roles">${roles.slice(0, S.limit * 2).map(roleLi).join('')}</ul>${roles.length > S.limit * 2 ? `<button class="btn more" type="button" data-more>Show more of ${roles.length - S.limit * 2}</button>` : ''}` : '<p class="empty">No role seen for this selection. Remove a filter.</p>'}
      ${facetCount() ? '<p class="note">Firm filters are on, so only roles at listed firms are shown.</p>' : ''}
      <p class="note">Newest ads first. Level and hours come from the ad title. Roles seen on firms' careers pages, official portals and job platforms on ${esc(fmtDate(D.checked))}. Always open the careers page of a firm you like: many list jobs in a way that cannot be read automatically.</p>`;
  } else if (tab === 'cities' || tab === 'countries') {
    const set = new Set(firms), jobs = facetCount() ? [] : jobsIn(S.country, S.city);
    let rows;
    if (tab === 'cities') {
      rows = [...D.cities.values()].filter((c) => (!S.country || c.country === S.country) && (!S.city || c.key === S.city)).map((c) => {
        const fs = c.firms.filter((f) => set.has(f));
        const roles = fs.reduce((n, f) => n + f.roles.filter((r) => r.at.includes(c.key)).length, 0) + jobs.filter((j) => j.at === c.key).length;
        return { key: c.key, name: c.name, sub: cname(c.country), firms: fs.length, roles };
      });
    } else {
      rows = [...D.countries.values()].filter((k) => !S.country || k.code === S.country).map((k) => {
        const fs = [...k.firms].filter((f) => set.has(f));
        const roles = fs.reduce((n, f) => n + f.roles.filter((r) => roleAt(r, k.code)).length, 0) + jobs.filter((j) => j.country === k.code).length;
        return { key: k.code.toLowerCase(), name: k.name, sub: plural(k.cities.size, 'city', 'cities'), firms: fs.length, roles };
      });
    }
    rows = rows.filter((r) => r.firms || r.roles);
    rows.sort(S.sortPlace === 'roles' ? (a, b) => b.roles - a.roles || b.firms - a.firms : S.sortPlace === 'az' ? (a, b) => a.name.localeCompare(b.name) : (a, b) => b.firms - a.firms || a.name.localeCompare(b.name));
    head = plural(rows.length, tab === 'cities' ? 'city' : 'country', tab === 'cities' ? 'cities' : 'countries');
    body = rows.length ? `<div class="crow mono" style="grid-template-columns:1fr auto auto auto;border:0"><span></span><span>Firms</span><span>Roles</span><span></span></div>${placeRows(rows, tab === 'cities' ? 'city' : 'country')}` : '<p class="empty">Nothing matches. Remove a filter.</p>';
  } else {
    const nR = new Map(firms.map((f) => [f, rolesIn(f).length]));
    const sorted = [...firms].sort(S.sort === 'roles' ? (a, b) => nR.get(b) - nR.get(a) || a.name.localeCompare(b.name) : S.sort === 'offices' ? (a, b) => b.offices.length - a.offices.length || a.name.localeCompare(b.name) : (a, b) => a.name.localeCompare(b.name));
    head = `${plural(t.firms, 'firm', 'firms')} · ${plural(t.roles, 'role', 'roles')} seen`;
    body = sorted.length
      ? `<div>${sorted.slice(0, S.limit).map((f) => `<details class="fitem" id="d-${esc(f.id)}"><summary class="frow">${firmRowInner(f)}</summary>${firmDetail(f, { globe: true })}</details>`).join('')}</div>
        ${sorted.length > S.limit ? `<button class="btn more" type="button" data-more>Show ${Math.min(PAGE, sorted.length - S.limit)} more of ${sorted.length - S.limit}</button>` : ''}`
      : `<p class="empty">No firm matches. Remove a filter, or <button class="linkbtn" type="button" data-go="add">add the firm you had in mind</button>.</p>`;
  }
  const sortOpts = tab === 'firms' ? [['az', 'A to Z'], ['roles', 'Roles seen first'], ['offices', 'Most offices']] : tab === 'roles' ? [] : [['firms', 'Most firms'], ['roles', 'Most roles'], ['az', 'A to Z']];
  const sortSel = sortOpts.length ? `<label class="mono" for="dir-sort" style="display:flex;gap:8px;align-items:center">Sort <select id="dir-sort" style="padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--sheet);font:14px var(--font-body);text-transform:none;letter-spacing:0;color:var(--ink)">${sortOpts.map(([v, l]) => `<option value="${v}"${(tab === 'firms' ? S.sort : S.sortPlace) === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>` : '';
  const tabBtn = (k, l) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${tab === k}">${l}</button>`;
  const bar = `<div class="dir-bar"><button class="btn btn-small" type="button" data-sheet="open">Filters${nOn ? ` (${nOn})` : ''}</button><span class="mono">${esc(where)}</span></div>`;
  el.innerHTML = `${bar}<div class="results-head"><div><span class="mono">${esc(where)}${S.country ? ` · <button class="linkbtn mono" type="button" data-dir-world>Worldwide</button>` : ''}</span><h2>${head}</h2></div>${sortSel}</div>
    <div class="tabs" role="tablist">${tabBtn('firms', 'Firms')}${tabBtn('cities', 'Cities')}${tabBtn('countries', 'Countries')}${tabBtn('roles', 'Open roles')}</div>
    ${body}`;
}

const setBarH = () => { const b = document.querySelector('.bar'); if (b) document.documentElement.style.setProperty('--bar-h', b.offsetHeight + 'px'); };
addEventListener('resize', setBarH);
function render() {
  setBarH();
  if (S.view !== 'directory') document.body.classList.remove('no-scroll');
  recompute();
  $('#app').dataset.view = S.view;
  $('#tab-globe').toggleAttribute('aria-current', S.view === 'globe');
  $('#tab-directory').toggleAttribute('aria-current', S.view === 'directory');
  if (S.view === 'globe') { $('#tab-globe').setAttribute('aria-current', 'page'); renderPanel(); } else { $('#tab-directory').setAttribute('aria-current', 'page'); renderDir(); }
  // legend for the two dot colours while one firm is shown
  const lg = $('#legend'), sel = S.firm ? D.firm.get(S.firm) : null;
  lg.hidden = !sel; $('.stage-hint').hidden = !!sel;
  if (sel) lg.innerHTML = `<span><i></i>Head office · ${esc(sel.hq.city)}</span>${sel.offices.length > 1 ? `<span><i class="br"></i>${plural(sel.offices.length - 1, 'branch office', 'branch offices')}</span><button class="linkbtn" type="button" data-fit>Show all</button>` : ''}`;
  Globe.request();
}

/* --------------------------------------------------------------- routing */
function currentHash() {
  if (S.view === 'directory') return 'dir-' + S.tab;
  if (S.firm) return 'firm-' + S.firm + (S.city && S.city !== D.firm.get(S.firm).hq.key ? '@' + S.city : '');
  if (S.city) return 'city-' + S.city;
  if (S.country) return 'country-' + S.country.toLowerCase();
  return 'globe';
}
function route(h, fromHash) {
  h = String(h || '').replace(/^#/, '');
  if (h === 'add') { openAdd(); return; }
  S.limit = PAGE; S.plimit = 25; S.sheet = false;
  if (h === 'directory') S.view = 'directory';
  else if (/^dir-(firms|cities|countries|roles)$/.test(h)) { S.view = 'directory'; S.tab = h.slice(4); S.firm = null; }
  else if (h.startsWith('dircity-')) { const c = D.cities.get(h.slice(8)); if (!c) return; Object.assign(S, { view: 'directory', tab: 'firms', country: c.country, city: c.key, firm: null }); }
  else if (h.startsWith('dircountry-')) { const cc = h.slice(11).toUpperCase(); if (!D.iso[cc]) return; Object.assign(S, { view: 'directory', tab: 'firms', country: cc, city: null, firm: null }); }
  else if (h === 'view-globe') S.view = 'globe';
  else if (h.startsWith('country-')) { const cc = h.slice(8).toUpperCase(); if (!D.iso[cc]) return; Object.assign(S, { view: 'globe', country: cc, city: null, firm: null }); }
  else if (h.startsWith('city-')) { const c = D.cities.get(h.slice(5)); if (!c) return; Object.assign(S, { view: 'globe', country: c.country, city: c.key, firm: null }); }
  else if (h.startsWith('firm-')) {
    // "firm-<id>@<city>" shows the firm at one of its offices
    const [id, at] = h.slice(5).split('@'), f = D.firm.get(id); if (!f) return;
    const o = (at && f.offices.find((x) => x.key === at)) || (!at && S.city && f.offices.find((x) => x.key === S.city)) || (!at && S.country && f.offices.find((x) => x.country === S.country)) || f.hq;
    Object.assign(S, { view: 'globe', firm: f.id, country: o.country, city: o.key });
  } else Object.assign(S, { view: 'globe', country: null, city: null, firm: null });
  render();
  if (S.view === 'globe') { Globe.focus(); if (!fromHash) $('#panel').scrollTop = 0; }
  if (!fromHash) { try { if (location.hash.slice(1) !== currentHash()) location.hash = currentHash(); } catch { /* the frame may refuse */ } }
}
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== currentHash()) route(h, true); });

/* ---------------------------------------------------------------- events */
document.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) { e.preventDefault(); route(go.dataset.go); return; }
  const fc = e.target.closest('[data-facet]');
  if (e.target.closest('[data-more]')) { S.limit += PAGE; renderDir(); return; }
  const wy = e.target.closest('[data-ways]');
  if (wy) { F.open = wy.dataset.ways === 'on'; S.limit = PAGE; S.plimit = 25; render(); return; }
  const sh = e.target.closest('[data-sheet]');
  if (sh) { S.sheet = sh.dataset.sheet === 'open'; renderDir(); if (!S.sheet) window.scrollTo(0, 0); return; }
  if (e.target.closest('[data-pmore]')) { S.plimit += 50; renderPanel(); return; }
  if (e.target.closest('[data-fit]')) { const f = S.firm && D.firm.get(S.firm); if (f) Globe.fit(f.offices); return; }
  if (fc) { const set = F[fc.dataset.facet], val = fc.dataset.val; set.has(val) ? set.delete(val) : set.add(val); S.limit = PAGE; render(); return; }
  if (e.target.closest('[data-clear]')) { S.limit = PAGE; F.types.clear(); F.focus.clear(); F.sizes.clear(); F.levels.clear(); F.hours.clear(); F.rsrc.clear(); F.emp.clear(); F.lang = ''; F.roles = false; F.open = false; F.intern = false; F.q = ''; render(); return; }
  if (e.target.closest('[data-toggle-facets]')) { S.facetsOpen = !S.facetsOpen; render(); return; }
  const tab = e.target.closest('[data-tab]');
  if (tab) { S.tab = tab.dataset.tab; S.limit = PAGE; render(); try { location.hash = currentHash(); } catch { /* frame may refuse */ } return; }
  if (e.target.closest('[data-clear-roles]')) { F.levels.clear(); F.hours.clear(); F.rsrc.clear(); F.emp.clear(); S.limit = PAGE; render(); return; }
  if (e.target.closest('[data-dir-world]')) { S.country = null; S.city = null; S.limit = PAGE; render(); return; }
  const fix = e.target.closest('[data-fix]');
  if (fix) { openAdd(D.firm.get(fix.dataset.fix)); }
});
document.addEventListener('change', (e) => {
  const id = e.target.id;
  S.limit = PAGE;
  if (id === 'fl-country') { S.country = e.target.value || null; S.city = null; S.firm = null; render(); }
  else if (id === 'fl-city') { S.city = e.target.value || null; S.firm = null; render(); }
  else if (id === 'fl-lang') { F.lang = e.target.value; render(); }
  else if (id === 'fl-type' || id === 'fl-focus') { const set = id === 'fl-type' ? F.types : F.focus; set.clear(); if (e.target.value) set.add(e.target.value); render(); }
  else if (id === 'fl-roles') { F.roles = e.target.checked; render(); }
  else if (id === 'fl-open') { F.open = e.target.checked; render(); }
  else if (id === 'fl-intern') { F.intern = e.target.checked; render(); }
  else if (id === 'dir-sort') { if (S.tab === 'firms') S.sort = e.target.value; else S.sortPlace = e.target.value; render(); }
});
let qTimer = 0;
document.addEventListener('input', (e) => {
  if (e.target.id !== 'fl-q') return;
  clearTimeout(qTimer);
  const val = e.target.value;
  qTimer = setTimeout(() => { F.q = val.trim(); S.limit = PAGE; recompute(); renderDir(); const i = $('#fl-q'); i.focus(); i.setSelectionRange(val.length, val.length); Globe.request(); }, 220);
});

/* ---------------------------------------------------------------- search */
(() => {
  const input = $('#q'), box = $('#q-results');
  let items = [], on = 0;
  const close = () => { box.hidden = true; items = []; };
  function search(q) {
    const n = norm(q.trim());
    if (n.length < 2) return [];
    const score = (s) => (s.startsWith(n) ? 0 : s.includes(' ' + n) ? 1 : s.includes(n) ? 2 : -1);
    const out = [];
    for (const k of D.countries.values()) { const s = score(norm(k.name)); if (s >= 0) out.push({ s, label: k.name, kind: `Country · ${plural(k.firms.size, 'firm', 'firms')}`, go: 'country-' + k.code.toLowerCase() }); }
    for (const c of D.cities.values()) { const s = score(norm(c.name)); if (s >= 0) out.push({ s: s + 0.1, label: `${c.name}, ${cname(c.country)}`, kind: `City · ${plural(c.firms.length, 'firm', 'firms')}`, go: 'city-' + c.key }); }
    for (const f of D.firms) { const s = score(f.search); if (s >= 0) out.push({ s: s + 0.2, label: f.name, kind: `Firm · ${f.hq.city}`, go: 'firm-' + f.id }); }
    return out.sort((a, b) => a.s - b.s || a.label.localeCompare(b.label)).slice(0, 9);
  }
  function show() {
    items = search(input.value); on = 0;
    if (input.value.trim().length < 2) { close(); return; }
    box.innerHTML = items.length
      ? items.map((it, i) => `<li><button type="button" class="${i === 0 ? 'on' : ''}" data-i="${i}"><span>${esc(it.label)}</span><span class="mono">${esc(it.kind)}</span></button></li>`).join('')
      : `<li class="none">Nothing listed under that name. <button class="linkbtn" type="button" data-go="add">Suggest it</button></li>`;
    box.hidden = false;
  }
  // on a phone the search opens over the header row and closes again after a pick
  const bar = $('.bar'), opener = $('#search-open');
  const fold = () => { bar.classList.remove('searching'); opener.setAttribute('aria-expanded', 'false'); };
  opener.addEventListener('click', () => { bar.classList.add('searching'); opener.setAttribute('aria-expanded', 'true'); input.focus(); });
  $('#search-close').addEventListener('click', () => { input.value = ''; close(); fold(); });
  const pick = (i) => { const it = items[i]; if (!it) return; input.value = ''; close(); input.blur(); fold(); route(it.go); };
  input.addEventListener('input', show);
  input.addEventListener('focus', show);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; on = (on + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; box.querySelectorAll('button[data-i]').forEach((b, i) => b.classList.toggle('on', i === on)); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(on); }
    else if (e.key === 'Escape') { close(); fold(); }
  });
  box.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) pick(+b.dataset.i); else if (e.target.closest('[data-go]')) { close(); input.value = ''; fold(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.search')) close(); });
})();

/* ---------------------------------------------------------- request form */
const dlg = $('#add'), form = $('#add-form'), msg = $('#add-msg');
function kindNow() { return form.elements.kind.value; }
function syncKind() {
  const k = kindNow();
  form.querySelector('[data-for="firm"]').hidden = k !== 'firm';
  form.querySelector('[data-for="role"]').hidden = k !== 'role';
  $('#f-note-label').textContent = k === 'correction' ? 'What should change' : 'Anything else';
}
function openAdd(firm) {
  msg.hidden = true; msg.className = 'formmsg';
  $('#add-submit').hidden = false; $('#add-submit').disabled = false; $('#add-cancel').textContent = 'Cancel';
  if (firm) {
    form.reset(); $('#kind-fix').checked = true;
    $('#f-name').value = firm.name; $('#f-web').value = firm.website; $('#f-city').value = firm.hq.city; $('#f-country').value = firm.hq.country;
  } else if (S.country && !$('#f-country').value) {
    $('#f-country').value = S.country;
    if (S.city && !$('#f-city').value) $('#f-city').value = D.cities.get(S.city).name;
  }
  syncKind();
  if (!dlg.open) dlg.showModal();
  $('#f-name').focus();
}
form.addEventListener('change', (e) => { if (e.target.name === 'kind') syncKind(); });
$('#add-close').addEventListener('click', () => dlg.close());
$('#add-cancel').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

const httpsOk = (u) => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };
function readForm() {
  const g = (id) => $(id).value.trim(), k = kindNow();
  const r = { kind: k, name: g('#f-name'), website: g('#f-web'), city: g('#f-city'), country: g('#f-country'), evidence: k === 'firm' ? g('#f-evidence') : '', role: k === 'role' ? g('#f-role') : '', roleUrl: k === 'role' ? g('#f-roleurl') : '', note: g('#f-note'), email: g('#f-email') };
  const errs = [];
  if (!r.name) errs.push('Enter the firm name.');
  if (k !== 'correction' && !httpsOk(r.website)) errs.push('Enter the firm website, starting with https://');
  if (k === 'firm' && (!r.city || !r.country)) errs.push('Enter the city and country of the office.');
  if (k === 'firm' && !httpsOk(r.evidence)) errs.push('Add a link to a page that shows their urban design or planning work.');
  if (k === 'role' && !r.role) errs.push('Enter the role title.');
  if (k === 'role' && !httpsOk(r.roleUrl)) errs.push('Add the link to the posting, starting with https://');
  if (k === 'correction' && !r.note) errs.push('Say what should change.');
  if (r.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) errs.push('Check the email address.');
  return { r, errs };
}
function requestText(r) {
  return [`Request: ${r.kind}`, `Firm: ${r.name}`, r.website && `Website: ${r.website}`, (r.city || r.country) && `Office: ${[r.city, r.country && cname(r.country)].filter(Boolean).join(', ')}`, r.evidence && `Urbanism work: ${r.evidence}`, r.role && `Role: ${r.role}`, r.roleUrl && `Posting: ${r.roleUrl}`, r.note && `Note: ${r.note}`, r.email && `Contact: ${r.email}`].filter(Boolean).join('\n');
}
// Stores the request where the page owner can review it. Returns false when this page has no store to write to.
async function saveRequest(r) {
  const c = window.claude;
  if (!c || typeof c.use !== 'function') return false;
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
  if (!db || !user) return false;
  const uid = await user.id();
  if (!uid) return false;
  const data = { ...r, status: 'new', createdAt: new Date().toISOString() };
  for (const key of Object.keys(data)) if (data[key] === '') delete data[key];
  // One document per person, so the owner can list every request with a single read.
  const ref = db.doc('requests/' + uid), snap = await ref.get();
  const items = snap.exists ? [...((snap.data() || {}).items || [])] : [];
  if (items.length >= 40) throw new Error('limit');
  items.push(data);
  await ref.set({ items, updatedAt: data.createdAt });
  return true;
}

// Owner and editors only: read what people sent in.
async function initReview() {
  const c = window.claude;
  if (!c || typeof c.use !== 'function') return;
  const user = await c.use('user');
  if (!user || !(await user.canEdit())) return;
  const db = await c.use('db');
  if (!db) return;
  const btn = $('#review-open'), box = $('#review'), list = $('#review-list');
  btn.hidden = false;
  $('#review-close').addEventListener('click', () => box.close());
  btn.addEventListener('click', async () => {
    list.innerHTML = '<p class="empty">Loading</p>';
    if (!box.open) box.showModal();
    try {
      const snap = await db.collection('requests').get();
      const all = [];
      for (const d of snap.docs) for (const it of ((d.data() || {}).items || [])) all.push(it);
      all.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      const a = (u, label) => (safeUrl(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)}</a>` : '');
      list.innerHTML = all.length
        ? `<ul class="roles">${all.map((r) => `<li><b>${esc(r.kind === 'role' ? `Role: ${r.role || ''} at ${r.name || ''}` : r.kind === 'correction' ? `Correction: ${r.name || ''}` : `Firm: ${r.name || ''}`)}</b>
            <span class="frow-meta">${esc([r.city, r.country && cname(r.country)].filter(Boolean).join(', '))}${r.createdAt ? ' · ' + esc(fmtDate(String(r.createdAt).slice(0, 10))) : ''}</span>
            <span class="frow-meta">${[a(r.website, 'Website'), a(r.evidence, 'Urbanism work'), a(r.roleUrl, 'Posting')].filter(Boolean).join(' · ')}</span>
            ${r.note ? `<span>${esc(r.note)}</span>` : ''}${r.email ? `<span class="frow-meta">${esc(r.email)}</span>` : ''}</li>`).join('')}</ul>`
        : '<p class="empty">No requests yet.</p>';
    } catch { list.innerHTML = '<p class="empty">The requests could not be loaded. Close this and try again.</p>'; }
  });
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { r, errs } = readForm();
  msg.hidden = false; msg.className = 'formmsg';
  if (errs.length) { msg.classList.add('err'); msg.textContent = errs.join(' '); msg.scrollIntoView({ block: 'nearest' }); return; }
  const btn = $('#add-submit');
  btn.disabled = true; msg.textContent = 'Saving';
  let saved = false;
  try { saved = await saveRequest(r); } catch { saved = false; }
  btn.disabled = false;
  if (saved) {
    msg.textContent = `Saved for review: ${r.kind === 'role' ? r.role + ' at ' : ''}${r.name}. It appears here once it has been checked against the firm's website.`;
    form.reset(); syncKind(); btn.hidden = true; $('#add-cancel').textContent = 'Close';
  } else {
    msg.classList.add('err');
    // On the public website there is no store: the request opens as a pre-filled issue in the project's GitHub repository.
    const title = r.kind === 'role' ? `Role: ${r.role} at ${r.name}` : r.kind === 'correction' ? `Correction: ${r.name}` : `Firm: ${r.name}`;
    const issue = `https://github.com/${REQUEST_REPO}/issues/new?labels=request&title=${encodeURIComponent(title)}&body=${encodeURIComponent(requestText(r))}`;
    msg.className = 'formmsg';
    msg.innerHTML = `One last step: send the suggestion on GitHub, where a person reviews it by hand (a free GitHub account is needed). Or copy the text below.<p><a class="btn btn-small" href="${esc(issue)}" target="_blank" rel="noopener">Send on GitHub</a> <button type="button" class="btn btn-small" id="req-copy">Copy request</button></p><pre id="req-text"></pre>`;
    $('#req-text').textContent = requestText(r);
    msg.scrollIntoView({ block: 'nearest' });
    $('#req-copy').addEventListener('click', async (ev) => { try { await navigator.clipboard.writeText(requestText(r)); ev.target.textContent = 'Copied'; } catch { ev.target.textContent = 'Select the text and copy it'; } });
  }
});

/* ------------------------------------------------------------------ boot */
/* ----------------------------------------------------------------- theme */
// The globe redraws itself when data-theme changes (see the observer in Globe.init).
(() => {
  const btn = $('#theme-toggle'), root = document.documentElement;
  const label = () => { const t = root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'; btn.setAttribute('aria-label', t); btn.title = t; };
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('fg-theme', root.dataset.theme); } catch (e) { /* private window: the choice lasts for this visit */ }
    label();
  });
  label();
})();

async function boot() {
  const get = (p) => fetch(p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });
  try {
    const [firms, notes, boards, iso, world, land110] = await Promise.all([get('data/firms.json'), get('data/countries.json'), get('data/boards.json'), get('data/iso.json'), get('data/world-50m.json'), get('data/land-110m.json')]);
    indexData(firms, notes, boards, iso);
    D.jobs = await fetch('data/jobs.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);   // roles at employers outside the directory
    for (const s of await fetch('data/job-sites.json').then((r) => (r.ok ? r.json() : [])).catch(() => [])) D.sites.set(s.country, s);   // general job sites per country
    $('#f-country').insertAdjacentHTML('beforeend', Object.entries(iso).map(([a2, v]) => [a2, v.name]).sort((a, b) => a[1].localeCompare(b[1])).map(([a2, n]) => `<option value="${a2}">${esc(n)}</option>`).join(''));
    recompute();
    Globe.init(world, land110);
    const h = location.hash.slice(1);
    route(h && h !== 'add' ? h : 'globe', true);
    if (h === 'add') openAdd();
    initReview().catch(() => {});
  } catch (err) {
    $('#loading').textContent = 'The map data did not load. Reload the page to try again.';
    console.error(err);
  }
}
boot();
})();
