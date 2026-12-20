// TOWN PEOPLE 1, the measure before the removal: run from the repository root: node docs/chair/2026-12-18/twenty-third/town-people/scripts/m-remove.mjs
// What in a town's record names a person, outside their own card and their own ties: by id, or by name in words.
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { forgeTowns } = await imp('tests/domain/townEdit/townEditTowns.js');
const towns = forgeTowns();
const byPath = new Map(); let people = 0;
const add = (k, label) => { const e = byPath.get(k) || { ids: 0, names: 0, towns: new Set() }; e[label] += 1; byPath.set(k, e); return e; };
const bare = (n) => String(n || '').replace(/\s*\(.*\)$/, '');
for (const t of towns) {
  const s = t.settlement;
  for (const p of s.npcs) {
    people += 1;
    const name = bare(p.name);
    const walk = (v, path) => {
      if (path[0] === 'simulationTrace' || path[0] === 'generationCoherenceReceipt') return;
      if (path[0] === 'npcs' && s.npcs[path[1]]?.id === p.id) return;
      if (path[0] === 'relationships' && (s.relationships[path[1]]?.from === p.id || s.relationships[path[1]]?.to === p.id)) return;
      if (typeof v === 'string') {
        const key = path.map((x) => (typeof x === 'number' ? '*' : x)).join('.');
        if (v === p.id) add(key, 'ids').towns.add(t.label);
        else if (name.length > 3 && v.includes(name)) add(key, 'names').towns.add(t.label);
        return;
      }
      if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...path, i]));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, [...path, k]);
    };
    walk(s, []);
  }
}
console.log('people', people);
for (const [k, e] of [...byPath].sort((a, b) => (b[1].ids + b[1].names) - (a[1].ids + a[1].names))) console.log(`${e.ids}\t${e.names}\t${e.towns.size}\t${k}`);
// what a removal leaves without a person: a house whose only face it is; the seat; a power's first
let faces = 0, seats = 0, firsts = 0;
for (const t of towns) { const s = t.settlement; for (const p of s.npcs) {
  if (p.institution?.kind === 'house' && !s.npcs.some((q) => q !== p && q.institution?.key === p.institution.key)) faces += 1;
  if ((p.memberships || []).some((m) => m.rank === 1)) firsts += 1;
  if (p.id === 'npc_seat' || (p.memberships || []).some((m) => m.rank === 1 && m.power === (s.powerStructure?.governingName || s.powerStructure?.government))) seats += 1;
} }
console.log({ faces, firsts, seats });
