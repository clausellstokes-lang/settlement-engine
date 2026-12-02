// READER 128 DELTA: the stored famine hooks of the 1,800 line-born records (the line's own records), counted: the stored text
// (the line's main key / the line's twin / other), whether the town has a mill (an institution named or typed a mill), and the cast.
import { readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const [DIR, LINE] = process.argv.slice(2);
const st = await import(`${LINE}/src/data/stressTypes.js`);
const MAIN = st.STRESS_TYPE_MAP.famine.crisisHook; const TWIN = st.STRESS_TYPE_PRINT_SIBLINGS[MAIN].find((x) => x.twinOf)?.text;
const keys = new Set(Object.keys(st.STRESS_TYPE_PRINT_SIBLINGS));
const tally = {}; const rows = []; let n = 0; const byKey = {};
for (const f of readdirSync(`${DIR}/t`).filter((x) => x.endsWith('.json.gz')).sort()) {
  const j = JSON.parse(gunzipSync(readFileSync(`${DIR}/t/${f}`)).toString('utf8')); n++;
  const town = j.town; const sr = town.stress; const list = (Array.isArray(sr) ? sr : sr ? [sr] : []).filter(Boolean);
  for (const e of list) { const h = e.crisisHook; if (keys.has(h)) byKey[`${e.type}`] = (byKey[`${e.type}`] || 0) + 1; }
  for (const e of list.filter((e) => e.type === 'famine')) {
    const kind = e.crisisHook === MAIN ? 'line main (a key)' : e.crisisHook === TWIN ? 'line twin' : 'other';
    const mill = (town.institutions || []).filter((i) => /\bmill\b/i.test(`${i.name} ${i.type || ''} ${i.category || ''}`)).map((i) => i.name);
    const k = `${kind} | mill ${mill.length ? 'yes' : 'no'} | cast ${(e.cast?.roles || []).map((r) => r.role).join(',') || 'none'}`;
    tally[k] = (tally[k] || 0) + 1; rows.push({ f, kind, mill, cast: e.cast?.roles || null, hook: e.crisisHook });
  }
}
console.log(JSON.stringify({ records: n, storedHooksThatAreLineKeys_byType: byKey }));
for (const [k, v] of Object.entries(tally)) console.log(`${v}\t${k}`);
for (const r of rows.slice(0, 40)) console.log(JSON.stringify(r).slice(0, 400));
