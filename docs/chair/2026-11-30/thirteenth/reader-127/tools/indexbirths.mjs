// index the tip births: corpus, seed, size, culture, faces held (with holder sex), gov name
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const D = process.argv[2]; const OUT = process.argv[3];
const KEYS = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
const cultureOf = (t) => { for (const v of [t?.culture, t?.cultureProfileKey, t?.config?.cultureProfileKey, t?.config?.culture, t?.cultureProfile?.key, t?.identity?.culture]) if (typeof v === 'string' && KEYS.includes(v)) return v; return 'unknown'; };
const FACES = ['the dean', 'the bishop', 'the hospitaller', 'the reeve', 'the granary reeve', 'the peat-reeve', 'the priest', 'the elder priest', 'the abbot', 'the senior abbot', 'the headman', 'the eldest householder', 'the midwife'];
const rows = [];
for (const c of ['C', 'V']) for (const f of readdirSync(`${D}/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const t = JSON.parse(gunzipSync(readFileSync(`${D}/${c}/${f}`)).toString('utf8'));
  const faces = {};
  for (const n of t.npcs || []) { const face = n?.institution?.title; if (FACES.includes(face)) { const k = `${face}|${n.gender || '?'}`; faces[k] = (faces[k] || 0) + 1; } }
  const gov = (t.powerStructure?.factions || []).find((x) => x.isGoverning)?.faction || null;
  rows.push({ corpus: c, seed: f.replace(/\.json\.gz$/, ''), size: t.tier || t.settType || null, culture: cultureOf(t), gov, faces });
}
writeFileSync(OUT, JSON.stringify(rows));
const by = {}; for (const r of rows) { by[r.culture] = (by[r.culture] || 0) + 1; }
console.log(rows.length, JSON.stringify(by));
const fc = {}; for (const r of rows) for (const [k, v] of Object.entries(r.faces)) fc[k] = (fc[k] || 0) + v;
console.log(JSON.stringify(fc));
