#!/usr/bin/env node
/**
 * c10-r8.mjs (SUPPLY CHECK 1, R8: TWELVE TOWNS READ WHOLE). Reads the one run's file; writes one pinned table: each chosen
 * town's whole account in short lines (its input, every house not sound with its cause, what it brings in for whom, what it
 * sells and why, what it keeps, what the households take and how), for a person to read row by row.
 *   node .../tools/c10-r8.mjs <corpus.jsonl> <out.md>
 * THE RULE OF CHOICE, fixed before looking (10:29 UTC): per tier, in the plan's own order (censusPlan('r2')): town 1 the
 * first with the road open; town 2 the first with the road closed where the tier has one, else the first under a crisis
 * with the road open.
 */
import { load, pin, inc, TIERS } from './c-lib.mjs';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const chosen = [];
for (const tier of TIERS) {
  const of = towns.filter((t) => t.tier === tier);
  const a = of.find((t) => t.account.road === 'open');
  const b = of.find((t) => t.account.road === 'closed') || of.find((t) => t.crisis && t.account.road === 'open' && t !== a);
  chosen.push(a, b);
}
const body = [`The twelve: ${chosen.map((t) => t.seed).join(', ')}.`, ''];
for (const t of chosen) {
  const a = t.account;
  body.push(`## ${t.seed} (${t.tier}, population ${t.population}; road ${a.road}; food ${a.food}; terrain ${t.record.config.terrainType}; route ${t.record.config.tradeRouteAccess})`, '');
  body.push(`- Grounds: ${t.input.grounds.map((g) => `${g.key} ${g.state}`).join(', ') || 'none'}. Place: ${t.input.place.join(', ')}.`);
  body.push(`- Houses (${t.input.houses.length}): ${t.input.houses.map((h) => h.id).join(', ')}.`);
  const bad = Object.entries(a.houses).filter(([, h]) => h.state !== 'sound');
  body.push(`- Not sound: ${bad.map(([id, h]) => `${id} ${h.state}${h.cause ? ` (${h.cause}: ${[...new Set(a.causes.filter((c) => c.house === id).map((c) => `${c.kind} ${c.good}`))].join(', ')})` : h.state === 'strained' ? ` (${h.needs.filter((n) => n.met === 'unmet').map((n) => n.goods.join('/')).join(', ')})` : ''}`).join('; ') || 'none'}.`);
  const marked = Object.entries(a.houses).filter(([id, h]) => id !== 'households' && h.state === 'sound' && h.marks.length);
  body.push(`- Sound with a mark: ${marked.map(([id, h]) => `${id} (${h.marks.join('+')})`).join('; ') || 'none'}.`);
  body.push(`- Brought in: ${a.imports.map((i) => `${i.good} for ${i.takers.join('/')}`).join('; ') || 'nothing'}.`);
  body.push(`- Sold: ${a.exports.map((e) => `${e.good} by ${e.makers.join('/')} (${e.because})`).join('; ') || 'nothing'}.`);
  const kept = Object.entries(a.goods).filter(([, x]) => x.ends.includes('kept') || x.heldBecause).map(([g, x]) => `${g} (${x.ends.includes('kept') ? 'kept' : 'held'}${x.heldBecause ? `: ${x.heldBecause}` : ''})`);
  body.push(`- Kept or held: ${kept.join('; ') || 'none'}.`);
  body.push(`- Households: ${a.houses.households.needs.map((n) => `${n.key} ${n.met}${n.taken.length ? ` [${[...new Set(n.taken.map((x) => x.good))].join(', ')}]` : ''}`).join('; ')}.`);
  body.push(`- Today's record: imports ${t.record.primaryImports.join('; ') || 'none'} | exports ${t.record.primaryExports.join('; ') || 'none'}.`, '');
}
// THE CLASS THE TWELVE SHOWED, RUN OVER THE WHOLE CORPUS: a deposit (a ground a `deposit: true` house wins) gives its goods
// here with no such house standing; and a town under a siege read closed whose record trades by sea.
const DEP = [...new Set(Object.values(SUPPLY_RECIPES).filter((r) => r.deposit).flatMap((r) => r.wins))].sort();
const winners = (k) => Object.keys(SUPPLY_RECIPES).filter((id) => (SUPPLY_RECIPES[id].wins || []).includes(k));
let dTowns = 0, dSold = 0; const dBy = new Map(); const dEx = [];
for (const t of towns) {
  const a = t.account; let hit = false;
  for (const g of t.input.grounds) {
    if (!DEP.includes(g.key) || !['sound', 'lifted', 'liftedInPart'].includes(g.state)) continue;
    if (winners(g.key).some((id) => a.houses[id] && !['stopped', 'noRecipe'].includes(a.houses[id].state))) continue;
    const made = SUPPLY_GROUNDS[g.key].gives.filter((x) => (a.goods[x]?.makers || []).some((m) => m.kind === 'ground' && m.key === g.key));
    if (!made.length) continue;
    hit = true; inc(dBy, g.key); if (made.some((x) => a.goods[x].ends.includes('sold'))) dSold += 1;
  }
  if (hit) { dTowns += 1; if (dEx.length < 3) dEx.push(t.seed); }
}
const nav = towns.filter((t) => t.account.road === 'closed' && t.record.primaryExports.some((x) => /\(naval route only\)/.test(x))).map((t) => t.seed);
body.push('## Run over the corpus: the classes the twelve showed', '', `A DEPOSIT GIVES WITH NO HOUSE (the grounds ${DEP.join(', ')}; usable here, no house that wins it standing): ${dTowns} towns; a good of it sold in ${dSold} cases; by ground (towns): ${[...dBy].map(([k, v]) => `${k} ${v}`).join('; ')}; e.g. ${dEx.join(', ')}.`, '', `A town under a siege read closed whose record trades by sea ("naval route only"): ${nav.length} (${nav.join(', ')}).`);
const n = pin(out, 'R8: TWELVE TOWNS READ WHOLE', head, 'c10-r8.mjs', body);
console.log(`c10-r8: ${n} lines -> ${out}`);
