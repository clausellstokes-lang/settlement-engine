#!/usr/bin/env node
/**
 * c2-r1.mjs (SUPPLY CHECK 1, R1: EVERY HOUSE, BY ITS STATE). Reads the one run's file; writes one pinned table.
 *   node .../tools/c2-r1.mjs <corpus.jsonl> <out.md>
 * For each catalogue id with a recipe: the towns where it stands; there sound, strained, short, stopped; the causes of
 * short (the kinds of its own causes in the account's `causes`, as a set) and of strained (the goods of its unmet needs).
 * A house short or strained in more than a quarter of the towns where it stands is marked READ.
 */
import { load, inc, desc, pin } from './c-lib.mjs';
import { SUPPLY_RECIPES } from '../../../../../../src/data/supplyRecipes.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const by = new Map();
for (const t of towns) {
  const a = t.account;
  for (const h of t.input.houses) {
    if (!Object.prototype.hasOwnProperty.call(SUPPLY_RECIPES, h.id)) continue;
    const x = by.get(h.id) || { stands: 0, sound: 0, strained: 0, short: 0, stopped: 0, shortBy: new Map(), strainedBy: new Map(), shortTowns: [], strainedTowns: [], tiers: new Map() };
    by.set(h.id, x);
    const st = a.houses[h.id]?.state ?? 'absent';
    x.stands += 1; inc(x.tiers, t.tier);
    x[st] = (x[st] || 0) + 1;
    if (st === 'short') {
      const kinds = [...new Set(a.causes.filter((c) => c.house === h.id).map((c) => `${c.kind}:${c.good}`))].sort().join('+');
      inc(x.shortBy, kinds || '(none)'); x.shortTowns.push(t.seed);
    }
    if (st === 'strained') {
      const goods = a.houses[h.id].needs.filter((n) => n.met === 'unmet').map((n) => n.goods.join('/')).sort().join('+');
      inc(x.strainedBy, goods); x.strainedTowns.push(t.seed);
    }
  }
}
const rows = [...by].sort((p, q) => q[1].stands - p[1].stands || (p[0] < q[0] ? -1 : 1));
const body = ['| House | Stands | Sound | Strained | Short | Stopped | Short or strained / stands | Read | Short by cause (towns) | Strained by unmet need (towns) | Example towns (short, then strained) |', '|---|---|---|---|---|---|---|---|---|---|---|'];
let read = 0;
for (const [id, x] of rows) {
  const bad = x.short + x.strained;
  const isRead = bad * 4 > x.stands;
  if (isRead) read += 1;
  body.push(`| ${id} | ${x.stands} | ${x.sound} | ${x.strained} | ${x.short} | ${x.stopped} | ${(bad / x.stands).toFixed(2)} | ${isRead ? 'READ' : ''} | ${desc(x.shortBy).map(([k, n]) => `${k} ${n}`).join('; ')} | ${desc(x.strainedBy).map(([k, n]) => `${k} ${n}`).join('; ')} | ${[...x.shortTowns.slice(0, 3), ...x.strainedTowns.slice(0, 3)].join(', ')} |`);
}
body.push('', `Houses with a recipe standing in the corpus: ${rows.length}. Marked READ (short or strained in more than a quarter of the towns where each stands): ${read}.`);
const n = pin(out, 'R1: EVERY HOUSE, BY ITS STATE', head, 'c2-r1.mjs', body);
console.log(`c2-r1: ${rows.length} houses, ${read} READ, ${n} lines -> ${out}`);
