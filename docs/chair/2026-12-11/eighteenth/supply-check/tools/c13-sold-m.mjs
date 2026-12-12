#!/usr/bin/env node
/**
 * c13-sold-m.mjs (SUPPLY CHECK 1, R11 again: SOLD-M, MUST AND MAY, the chair's candidate of E-104 point 4 (c)). Reads the one
 * run's file; writes one pinned table. A filter of this seat's over the account's own exports (the account unchanged).
 *   node .../tools/c13-sold-m.mjs <corpus.jsonl> <out.md>
 * MUST: a good the account sells that the townsfolk do not take (no house here works it: the account's own sale already
 * says so), and the crop of a town over. M (strict) keeps of these only the goods a house at work makes; M-loose keeps the
 * raw goods a ground alone gives as well (sold raw). MAY: a good the account sells that the townsfolk also take is sold only
 * where TODAY'S RECORD'S EXPORT LIST holds it (the draw's choice), and never a food good (the townsfolk's eat, also-eat and
 * drink rows) where the town's food is short or fed. Beside C+R+O (this seat's) and A, by tier: the median list beside the
 * record's; the goods left with no end; the towns selling nothing with the road open; the MUST goods the record's list lacks
 * (law 10 breaches); the MAY goods the record lists.
 */
import { load, inc, desc, median, pin, TIERS } from './c-lib.mjs';
import { HOUSEHOLD_NEEDS } from '../../../../../../src/domain/supply/supplyAccount.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const SMALL = new Set(['thorp', 'hamlet', 'village']);
const FOOD = new Set(HOUSEHOLD_NEEDS.filter((h) => ['eat', 'alsoEat', 'drink'].includes(h.key)).flatMap((h) => h.goods));
const RULES = ['A', 'C+R+O', 'M', 'M-loose'];
const S = Object.fromEntries(RULES.map((r) => [r, { lens: new Map(), noEnd: new Map(), noEndN: 0, none: new Map(), goods: new Map() }]));
const recLens = new Map(); let mustMissing = 0, mustAll = 0, mayListed = 0, mayCut = 0; const mustMissingBy = new Map(); const mayCutBy = new Map();
for (const t of towns) {
  const a = t.account; const open = a.road === 'open';
  const rows = new Set(HOUSEHOLD_NEEDS.filter((h) => h.tiers.includes(t.tier)).flatMap((h) => h.goods));
  const rec = new Set(t.record.primaryExports.flatMap((n) => goodsOfListName(n) || []));
  const l0 = recLens.get(t.tier) || []; l0.push(t.record.primaryExports.length); recLens.set(t.tier, l0);
  const soldA = a.exports;
  const hh = (g) => a.goods[g].takers.includes('households');
  const byHouse = (g) => a.goods[g].makers.some((m) => m.kind === 'house');
  const isMust = (e) => e.because === 'foodOver' || !hh(e.good);
  const isMay = (e) => !isMust(e) && rec.has(e.good) && !(FOOD.has(e.good) && ['short', 'fed'].includes(a.food));
  for (const e of soldA) {
    if (isMust(e) && byHouse(e.good)) { mustAll += 1; if (!rec.has(e.good)) { mustMissing += 1; inc(mustMissingBy, e.good); } }
    if (!isMust(e)) { if (isMay(e)) mayListed += 1; else { mayCut += 1; inc(mayCutBy, e.good); } }
  }
  const sets = {
    A: soldA,
    'C+R+O': soldA.filter((e) => e.because === 'foodOver' || !(hh(e.good) && (SMALL.has(t.tier) || rows.has(e.good)))),
    M: soldA.filter((e) => (isMust(e) && (byHouse(e.good) || e.because === 'foodOver')) || isMay(e)),
    'M-loose': soldA.filter((e) => isMust(e) || isMay(e)),
  };
  for (const r of RULES) {
    const x = S[r]; const sold = sets[r].map((e) => e.good);
    const l = x.lens.get(t.tier) || []; l.push(sold.length); x.lens.set(t.tier, l);
    for (const g of sold) inc(x.goods, g);
    if (open && sold.length === 0) inc(x.none, t.tier);
    for (const e of soldA) if (!sold.includes(e.good) && a.goods[e.good].takers.length === 0) { inc(x.noEnd, e.good); x.noEndN += 1; }
  }
}
const body = ['## Median goods sold, by tier', '', `| Tier | Record | ${RULES.join(' | ')} |`, `|---|---|${RULES.map(() => '---').join('|')}|`];
for (const tier of TIERS) body.push(`| ${tier} | ${median(recLens.get(tier))} | ${RULES.map((r) => median(S[r].lens.get(tier))).join(' | ')} |`);
body.push('', '| Rule | Goods left with no end (goods in towns) | Towns selling nothing, road open | Goods sold in all towns |', '|---|---|---|---|');
for (const r of RULES) body.push(`| ${r} | ${S[r].noEndN}${S[r].noEnd.size ? `: ${desc(S[r].noEnd).slice(0, 8).map(([g, n]) => `${g} ${n}`).join('; ')}` : ''} | ${[...S[r].none].map(([k, n]) => `${k} ${n}`).join(', ') || 'none'} | ${[...S[r].goods.values()].reduce((p, q) => p + q, 0)} |`);
body.push('', `MUST goods made by a house (goods in towns): ${mustAll}; of them the record's export list lacks ${mustMissing} (law 10 breaches under M): ${desc(mustMissingBy).slice(0, 15).map(([g, n]) => `${g} ${n}`).join('; ')}.`);
body.push('', `MAY goods (the townsfolk take them): sold because the record lists them ${mayListed}; used at home only ${mayCut} (most often: ${desc(mayCutBy).slice(0, 15).map(([g, n]) => `${g} ${n}`).join('; ')}).`);
for (const r of ['M', 'C+R+O']) body.push('', `${r}: the twenty goods sold in most towns: ${desc(S[r].goods).slice(0, 20).map(([g, n]) => `${g} ${n}`).join('; ')}.`);
const n = pin(out, 'R11 AGAIN: SOLD-M, MUST AND MAY (E-104 point 4 (c)), BESIDE C+R+O', head, 'c13-sold-m.mjs', body);
console.log(`c13-sold-m: ${n} lines -> ${out}`);
