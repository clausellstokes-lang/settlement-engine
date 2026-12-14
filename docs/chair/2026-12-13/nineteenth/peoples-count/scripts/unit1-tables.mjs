// PEOPLES COUNT 1, unit 1: every table under src keyed by a culture's id, with its count by culture.
// Run from the repository root: node docs/chair/2026-12-13/nineteenth/peoples-count/scripts/unit1-tables.mjs
import { NAMING_DATA } from '../../../../../../src/data/namingData.js';
import { CULTURE_PROFILES } from '../../../../../../src/data/cultureProfiles.js';
import { CULTURE_OFFICE_TITLES } from '../../../../../../src/data/cultureOfficeTitles.js';
import { FACE_HONORIFICS_BY_CULTURE } from '../../../../../../src/data/faceHonorifics.js';
import { ARRIVAL_PEOPLE } from '../../../../../../src/data/arrivalProse.js';
import { TRADITION_CULTURE_FLAVOR } from '../../../../../../src/data/traditionCorpus.js';
const IDS = ['germanic','latin','celtic','arabic','norse','slavic','east_asian','mesoamerican','south_asian','steppe','greek'];
const count = (v) => Array.isArray(v) ? v.length : (v && typeof v === 'object') ? Object.values(v).reduce((a, x) => a + count(x), 0) : (typeof v === 'string' ? 1 : 0);
const rows = [];
const walk = (file, table, byCulture, depth) => {
  const keys = new Set();
  for (const id of IDS) for (const k of Object.keys(byCulture[id] || {})) keys.add(k);
  for (const k of keys) {
    const sample = IDS.map((id) => byCulture[id]?.[k]).find((x) => x !== undefined);
    if (depth > 0 && sample && typeof sample === 'object' && !Array.isArray(sample)) {
      walk(file, `${table}.${k}`, Object.fromEntries(IDS.map((id) => [id, byCulture[id]?.[k] || {}])), depth - 1);
    } else rows.push([file, `${table}.${k}`, ...IDS.map((id) => count(byCulture[id]?.[k]))]);
  }
};
walk('src/data/namingData.js', 'NAMING_DATA[c]', NAMING_DATA, 1);
walk('src/data/cultureProfiles.js', 'CULTURE_PROFILES[c]', CULTURE_PROFILES, 0);
walk('src/data/cultureOfficeTitles.js', 'CULTURE_OFFICE_TITLES[c]', CULTURE_OFFICE_TITLES, 1);
walk('src/data/faceHonorifics.js', 'FACE_HONORIFICS_BY_CULTURE[c]', FACE_HONORIFICS_BY_CULTURE, 0);
rows.push(['src/data/arrivalProse.js', 'ARRIVAL_PEOPLE[c]', ...IDS.map((id) => count(ARRIVAL_PEOPLE[id]))]);
rows.push(['src/data/traditionCorpus.js', 'TRADITION_CULTURE_FLAVOR[c]', ...IDS.map((id) => count(TRADITION_CULTURE_FLAVOR[id]))]);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log(['file', 'key', ...IDS, 'middle'].join('\t'));
for (const r of rows) console.log([...r, med(r.slice(2))].join('\t'));
