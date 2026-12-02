import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B] = process.argv.slice(2);
const GOV = /Temple Council|High Temple Council|Council of Notables/;
const leaves = (t) => [...(t.npcs || []).map((n) => n.role), ...(t.relationships || []).flatMap((r) => [r.npc1Role, r.npc2Role])];
const gov = new Set(), diff = new Set();
for (const c of ['C', 'V']) for (const f of readdirSync(`${A}/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const a = JSON.parse(gunzipSync(readFileSync(`${A}/${c}/${f}`))), b = JSON.parse(gunzipSync(readFileSync(`${B}/${c}/${f}`)));
  const id = `${c}/${f}`;
  if (GOV.test(JSON.stringify(b.powerStructure || {}))) gov.add(id);
  if (JSON.stringify(leaves(a)) !== JSON.stringify(leaves(b))) diff.add(id);
}
const outside = [...diff].filter((x) => !gov.has(x));
console.log(JSON.stringify({ reDealt: gov.size, differ: diff.size, differInsideReDealt: [...diff].filter((x) => gov.has(x)).length, differOutside: outside.length, outside: outside.slice(0, 10) }));
