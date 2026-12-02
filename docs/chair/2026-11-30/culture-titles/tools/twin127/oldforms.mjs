// 127-36: the older forms (TAIL-TITLES K-C, before 127: the ferryman, the abbot, the lord ...): every card of C+V whose stored role
// or title is an older form; the door prints them byte for byte (officeAsHeld(card) === card.role)
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const R = '/home/user/settlement-engine';
const { HOLDER_TITLE_FORMS, CULTURE_TRUE_127_FACES } = await import(`${R}/src/data/holderTitleForms.js`);
const { officeAsHeld } = await import(`${R}/src/data/officeHolderForms.js`);
const OLD = new Set(Object.entries(HOLDER_TITLE_FORMS).filter(([f]) => !CULTURE_TRUE_127_FACES.includes(f)).flatMap(([f, v]) => [f, ...Object.values(v)]));
const d = process.argv[2]; let cards = 0, same = 0; const ex = [];
for (const c of ['C', 'V']) for (const f of readdirSync(`${d}/${c}`).filter((x) => x.endsWith('.json.gz'))) for (const n of JSON.parse(gunzipSync(readFileSync(`${d}/${c}/${f}`))).npcs || []) {
  if (!OLD.has(n.role) && !OLD.has(n.title)) continue;
  cards++; if (officeAsHeld(n) === n.role) same++; else if (ex.length < 5) ex.push(`${c}/${f} ${n.name}: ${n.role} -> ${officeAsHeld(n)}`);
}
console.log(JSON.stringify({ cards, printedAsStored: same, ex }));
