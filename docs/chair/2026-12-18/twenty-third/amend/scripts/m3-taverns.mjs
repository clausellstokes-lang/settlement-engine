// AMEND 1, (M3): the catalogue's rows named an inn, a tavern, an alehouse, a district or a quarter.
// Run from the repository root: node docs/chair/2026-12-18/twenty-third/amend/scripts/m3-taverns.mjs
import { resolve } from 'node:path';
const { institutionalCatalog: c } = await import(resolve(process.cwd(), 'src/data/institutionalCatalog.js'));
const inns = []; const districts = [];
for (const t in c) for (const sh in c[t]) for (const n in c[t][sh]) {
  if (/tavern|\binns?\b|alehouse|ale house/i.test(n)) inns.push(`${t}: ${n}`);
  else if (/district|quarter/i.test(n)) districts.push(`${t}: ${n}`);
}
console.log(`inns and taverns: ${inns.length} rows, ${new Set(inns.map((x) => x.split(': ')[1])).size} names`);
console.log(inns.join('\n'));
console.log(`districts and quarters: ${districts.length} rows, ${new Set(districts.map((x) => x.split(': ')[1])).size} names`);
console.log(districts.join('\n'));
