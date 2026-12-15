#!/usr/bin/env node
// where-to-stay · build a single self-contained HTML report from a trip.json
//
//   node build.mjs <trip.json> [out.html]
//
// No dependencies. Validates the data, prints what is missing, then injects
// the JSON into template/report.html.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const REPO = process.env.WTS_REPO || 'Cupid0320/where-to-stay';

const [, , inPath, outArg] = process.argv;
if (!inPath) {
  console.error('usage: node build.mjs <trip.json> [out.html]');
  process.exit(2);
}
const outPath = resolve(outArg || inPath.replace(/\.json$/i, '') + '.html');

let trip;
try {
  trip = JSON.parse(readFileSync(inPath, 'utf8'));
} catch (e) {
  console.error(`✗ ${inPath} is not valid JSON: ${e.message}`);
  process.exit(1);
}

/* ---------- validation ---------- */
const errors = [], warnings = [];
// text fields may be "plain" or {"en": "...", "zh": "..."}
const txt = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v.en ?? v.zh ?? Object.values(v)[0]) : v;
const isLL = o => o && typeof o.lat === 'number' && typeof o.lng === 'number';
if (!Array.isArray(trip.cities) || !trip.cities.length) errors.push('trip.cities must be a non-empty array');

for (const c of trip.cities || []) {
  const where = `city "${c.id || txt(c.name)}"`;
  if (!c.id) errors.push(`${where}: missing id`);
  const dests = c.destinations || [];
  if (!dests.length) warnings.push(`${where}: no destinations`);
  const ids = new Set();
  for (const d of dests) {
    if (!d.id) errors.push(`${where}: a destination has no id`);
    if (ids.has(d.id)) errors.push(`${where}: duplicate destination id "${d.id}"`);
    ids.add(d.id);
    if (!isLL(d)) warnings.push(`${where}: destination "${d.id}" has no lat/lng (not on map, no estimates)`);
  }
  for (const id of Object.keys(c.legs || {}))
    if (!ids.has(id)) errors.push(`${where}: legs refers to unknown destination "${id}"`);
  for (const ev of c.events || [])
    if (!ids.has(ev.dest)) errors.push(`${where}: event "${txt(ev.label)}" refers to unknown destination "${ev.dest}"`);

  const hids = new Set();
  for (const h of c.hotels || []) {
    const hw = `${where} › hotel "${txt(h.name)}"`;
    if (!h.id) errors.push(`${hw}: missing id`);
    if (hids.has(h.id)) errors.push(`${hw}: duplicate id`);
    hids.add(h.id);
    if (!isLL(h)) warnings.push(`${hw}: no lat/lng`);
    const t = h.transit || {};
    for (const k of Object.keys(t)) if (!ids.has(k)) warnings.push(`${hw}: transit for unknown destination "${k}"`);
    const missing = dests.filter(d => (d.weight ?? 1) > 0 && (t[d.id]?.min == null)).map(d => d.id);
    const est = dests.filter(d => t[d.id]?.est).map(d => d.id);
    if (missing.length) warnings.push(`${hw}: no transit minutes for ${missing.join(', ')} (page will estimate from distance)`);
    if (est.length) warnings.push(`${hw}: estimated (not looked up) for ${est.join(', ')}`);
    if (h.price == null) warnings.push(`${hw}: no price (user can type it in the page)`);
    if (!h.reviews?.sources?.length) warnings.push(`${hw}: no review scores`);
  }
}

for (const w of warnings) console.warn('  ⚠ ' + w);
if (errors.length) {
  for (const e of errors) console.error('  ✗ ' + e);
  console.error(`\n${errors.length} error(s); nothing written.`);
  process.exit(1);
}

/* ---------- inject ---------- */
const tpl = readFileSync(join(here, '..', 'template', 'report.html'), 'utf8');
const json = JSON.stringify(trip).replace(/</g, '\\u003c');   // keeps "</script>" inside strings harmless
const marker = '/*__TRIP_DATA__*/null';
if (!tpl.includes(marker)) { console.error('template marker not found'); process.exit(1); }
const html = tpl
  .replace(marker, () => json)
  .replace('__REPO__', REPO)
  .replace('<title>Where to stay</title>', () => `<title>${escapeHtml(txt(trip.title) || 'Where to stay')}</title>`);
writeFileSync(outPath, html);

const nH = trip.cities.reduce((a, c) => a + (c.hotels || []).length, 0);
const nD = trip.cities.reduce((a, c) => a + (c.destinations || []).length, 0);
console.log(`✓ ${outPath}\n  ${trip.cities.length} city · ${nH} hotels · ${nD} destinations · ${warnings.length} warning(s)`);

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
