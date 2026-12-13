#!/usr/bin/env node
/**
 * u2-rosters.mjs (ENGINE STEP 1, unit 2; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u2-rosters.mjs <old.jsonl> <new.jsonl> <out.md>
 *
 * Reads the two files `field-proof.mjs` leaves in its scratch folder (each birth's digests, roster and grounds, by
 * `field-digest.mjs`) and says, birth by birth over the 720: (1) THE REFUSED: the deposit houses with no ground of their
 * own named and no stand-in (M7's kind a, read through the recipes against the adapter's grounds), by house and tier, in
 * the old tree beside the new; (2) EVERY OTHER HOUSE THAT MOVED (a row of the roster added, or removed that is not such a
 * house), by house and tier: the STOP of unit 2 if any; (3) THE STREAM: births in which no house moved but some field
 * did; (4) the fields that moved, split by towns with a house moved and towns without.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';
import { catalogIdForName } from '../../../../../../src/data/institutionalCatalog.js';

const [oldF, newF, out] = process.argv.slice(2);
const read = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => { const x = JSON.parse(l); return [x.seed, x]; }));
const a = read(oldF); const b = read(newF);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const idOf = (row) => { const k = row.slice(0, row.lastIndexOf('|')); return SUPPLY_RECIPES[k] ? k : (catalogIdForName(k) || k); };
const noGround = (row, grounds) => {
  const r = SUPPLY_RECIPES[idOf(row)]; if (!r?.deposit) return false; const w = r.wins || []; const g = new Set(grounds);
  return !w.some((k) => g.has(k)) && ![...g].some((k) => (SUPPLY_GROUNDS[k]?.standsInFor || []).some((x) => w.includes(x)));
};
const tally = () => new Map(); const inc = (m, k, t) => { if (!m.has(k)) m.set(k, new Map()); const x = m.get(k); x.set(t, (x.get(t) || 0) + 1); x.set('all', (x.get('all') || 0) + 1); };
const refusedOld = tally(); const refusedNew = tally(); const otherMoved = tally();
const fieldsWith = tally(); const fieldsWithout = tally();
let townsHouse = 0; let townsStream = 0; const streamSeeds = []; const otherSeeds = [];
const minus = (x, y) => { const c = new Map(); for (const r of y) c.set(r, (c.get(r) || 0) + 1); const o = []; for (const r of x) { if (c.get(r)) c.set(r, c.get(r) - 1); else o.push(r); } return o; };
for (const [seed, x] of a) {
  const y = b.get(seed); if (!y) continue;
  for (const r of x.roster) if (noGround(r, x.grounds)) inc(refusedOld, idOf(r), x.tier);
  for (const r of y.roster) if (noGround(r, y.grounds)) inc(refusedNew, idOf(r), y.tier);
  const gone = minus(x.roster, y.roster); const came = minus(y.roster, x.roster);
  const others = [...gone.filter((r) => !noGround(r, x.grounds)).map((r) => `removed ${r}`), ...came.map((r) => `added ${r}`)];
  for (const o of others) inc(otherMoved, o, x.tier);
  if (others.length) otherSeeds.push(`${seed} (${x.tier}): ${others.join(', ')}`);
  const houseMoved = gone.length + came.length > 0;
  const moved = Object.keys({ ...x.f, ...y.f }).filter((k) => x.f[k] !== y.f[k]);
  if (houseMoved) townsHouse += 1; else if (moved.length) { townsStream += 1; streamSeeds.push(`${seed} (${x.tier}): ONLY ${moved.join(', ')} (no house moved)`); }
  for (const k of moved) inc(houseMoved ? fieldsWith : fieldsWithout, k, x.tier);
}
const table = (m, head) => { const L = [`| ${head} | ${TIERS.join(' | ')} | All |`, `|---|${TIERS.map(() => '---').join('|')}|---|`]; for (const [k, t] of [...m].sort((p, q) => (q[1].get('all') - p[1].get('all')) || (p[0] < q[0] ? -1 : 1))) L.push(`| \`${k}\` | ${TIERS.map((x) => t.get(x) || 0).join(' | ')} | ${t.get('all')} |`); return L; };
const sum = (m) => [...m.values()].reduce((s, t) => s + (t.get('all') || 0), 0);
const L = ['# UNIT 2: THE DEPOSIT HOUSES REFUSED, AND WHAT ELSE MOVED (720 births, old beside new)', '',
  `Files: \`${oldF}\` beside \`${newF}\` (field-proof.mjs's scratch). Tool: \`tools/u2-rosters.mjs\`.`, '',
  `DEPOSIT HOUSES WITH NO GROUND: OLD ${sum(refusedOld)}, NEW ${sum(refusedNew)}. OTHER HOUSES MOVED: ${sum(otherMoved)} rows. TOWNS WITH A HOUSE MOVED: ${townsHouse}. TOWNS WITH NO HOUSE MOVED BUT A FIELD MOVED (A STREAM): ${townsStream}.`, '',
  '## Old', '', ...table(refusedOld, 'House'), '', '## New', '', ...(refusedNew.size ? table(refusedNew, 'House') : ['None.']), '',
  '## Every other house that moved (THE MOVED SET, by row)', '', ...(otherMoved.size ? table(otherMoved, 'Row') : ['None.']), '', `## The moved set, by town (${otherSeeds.length} towns; each row added or removed with its source)`, '', ...(otherSeeds.length ? otherSeeds.map((s) => `- ${s}`) : ['None.']), '',
  '## The stream: births with no house moved and a field moved', '', ...(streamSeeds.length ? streamSeeds.map((s) => `- ${s}`) : ['None.']), '',
  '## Fields moved, in towns with a house moved', '', ...(fieldsWith.size ? table(fieldsWith, 'Field') : ['None.']), '',
  '## Fields moved, in towns with no house moved', '', ...(fieldsWithout.size ? table(fieldsWithout, 'Field') : ['None.'])];
writeFileSync(out, L.join('\n') + '\n');
console.log(`u2-rosters: refused old ${sum(refusedOld)} new ${sum(refusedNew)}; other rows ${sum(otherMoved)}; stream towns ${townsStream} -> ${out}`);
