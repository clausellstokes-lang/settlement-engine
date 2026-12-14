#!/usr/bin/env node
/**
 * g2b-emit.mjs (SUPPLY 2): prints the source of SUPPLY_RECIPES entries for ruled rows, for the build commit to paste
 * into src/data/supplyRecipes.js. Run from the root:
 *   node docs/chair/2026-12-11/eighteenth/supply/tools/g2b-emit.mjs <ids.txt> "<ruling entry, e.g. E-94 point 2>" [built-ids.txt]
 * (built-ids.txt: ids whose consts the module already holds, which a row of this build may share.)
 * A written row becomes one `const` built by `recipe(...)`; a row that shares names that const (by reference). Every
 * entry is `facts: 'ruled'` with `ruling`: the entry, then the row's sentence where it has one.
 */
import { readFileSync } from 'node:fs';
import { HOUSES as B1 } from './g2b-batch1-rows.mjs';

const [idsFile, entry, builtFile] = process.argv.slice(2);
const built = new Set(builtFile ? readFileSync(builtFile, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean) : []);
const all = [B1];
for (const f of ['economy', 'civic', 'other']) all.push((await import(`./g2b-batch2-${f}-rows.mjs`)).HOUSES);
const byId = new Map(all.flat().map((h) => [h.id, h]));
const ids = readFileSync(idsFile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const C = (id) => `R_${id.toUpperCase()}`;
const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const arr = (a) => `[${a.map(q).join(', ')}]`;
const consts = []; const entries = [];
const written = new Set(ids.filter((id) => !byId.get(id).share));
for (const id of ids) { const s = byId.get(id).share; if (s && !written.has(s) && !ids.includes(s) && !built.has(s)) throw new Error(`${id} shares ${s}, not in this build`); }
for (const id of [...written].sort()) {
  const h = byId.get(id);
  const parts = [];
  if (h.wins?.length) parts.push(`wins: ${arr(h.wins)}`);
  if (h.deposit) parts.push('deposit: true');
  if (h.uses?.length) parts.push(`uses: [${h.uses.map(arr).join(', ')}]`);
  if (h.wants?.length) parts.push(`wants: [${h.wants.map(arr).join(', ')}]`);
  parts.push(`needs: [${(h.needs || []).map(arr).join(', ')}]`, `makes: ${arr(h.makes || [])}`, `doesWorkOf: ${arr(h.dw || [])}`);
  if (h.trade) parts.push('tradeHouse: true');
  if (h.ownUse) parts.push('ownUse: true');
  parts.push(`facts: 'ruled'`, `ruling: ${q(h.sentence ? `${entry}: ${h.sentence}` : entry)}`);
  consts.push(`const ${C(id)} = recipe({ ${parts.join(', ')} });`);
}
for (const id of [...ids].sort()) entries.push(`  ${id}: ${C(byId.get(id).share || id)},`);
console.log(consts.join('\n'));
console.log('\n// entries');
console.log(entries.join('\n'));
