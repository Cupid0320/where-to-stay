// Convert a trip-planner plan to research inputs, never a ready-to-rank report.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const text = x => typeof x === 'string' ? x.trim() : '';
function list(value, path) {
  if (value == null) return [];
  if (!Array.isArray(value)) throw new Error(path + ' must be an array');
  return value;
}
export function extract(plan) {
  if (!Array.isArray(plan?.days) || !plan.days.length) throw new Error('Expected plan.json with a non-empty days array');
  const days = plan.days.map((day, i) => {
    if (!text(day?.city)) throw new Error('Missing city on day ' + (i + 1));
    const stops = list(day.stops, 'stops').map(s => {
      const name = text(s?.name) || text(s?.query);
      if (!name) throw new Error('Unnamed stop on day ' + (i + 1));
      const out = {name, query: text(s.query) || name};
      if (Number.isFinite(s.lat) && Math.abs(s.lat) <= 90 &&
          Number.isFinite(s.lon) && Math.abs(s.lon) <= 180) {
        out.lat = s.lat;
        out.lng = s.lon;
      }
      return out;
    });
    const schedule = list(day.timeline, 'timeline').filter(x => text(x?.t) && text(x?.what))
      .map(x => ({time: text(x.t), activity: text(x.what), kind: text(x.kind)}));
    return {city: text(day.city), date: text(day.date), stops, schedule};
  });
  const stays = list(plan.hotels, 'hotels').map(h => ({
    base: text(h?.base), area: text(h?.area),
    candidates: list(h?.options, 'options').map(o => ({
      name: text(o?.name), quotedBand: text(o?.band)
    })).filter(o => o.name)
  }));
  const transfers = list(plan.legs, 'legs').map(l => ({
    date: text(l?.date), from: text(l?.from), to: text(l?.to),
    departure: text(l?.dep), arrival: text(l?.arr), mode: text(l?.type)
  }));
  return {type:'hotel-research-input', stays, transfers, days};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node scripts/import-plan.mjs plan.json');
    console.log(JSON.stringify(extract(JSON.parse(readFileSync(process.argv[2], 'utf8'))), null, 2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
