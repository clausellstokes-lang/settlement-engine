#!/usr/bin/env node
/**
 * c3-r11.mjs (SUPPLY CHECK 1, R11: WHAT IS SOLD). Reads the one run's file; writes one pinned table.
 *   node .../tools/c3-r11.mjs <corpus.jsonl> <out.md>
 * The candidate rules, each a filter of this seat's over the account's own exports (never a change of the account):
 *   A      the rule as built (the account's `exports`).
 *   B      THE CHAIN STARTS AT HOME: a good made by a house is sold only where some maker of it is ROOTED: sound, every
 *          need (its `wins` among them; uses and wants aside) met at home by a ground, a fact of the place or a rooted
 *          house, worked to the greatest fixed point. A good a named ground gives here is sold raw as in A (A already
 *          holds it where a house here works it).
 *   C      THE TOWNSFOLK'S OWN: in a thorp, a hamlet or a village, a good the households take (their rows of the tier and
 *          H1's finished goods) is used here and not sold.
 *   Crows  C with the households' named rows only (H1's finished goods aside): this seat's own variant.
 *   B+C    both; B+Crows both.
 *   C+F    C, and in every tier the households' EAT row (grain, flour, bread, fish, meat, game meat) is not sold where the
 *          town is short of food (the account itself brings grain in for its households there): this seat's own.
 *   C+R    C, and in a town or larger the households' named rows (what the townsfolk eat, drink, wear and burn) are
 *          used here and not sold; H1's finished goods of the larger tiers sold as in A: this seat's own.
 *   C+R+O  C+R, the crop of a town that grows more than it eats (the account's own `foodOver` sale) kept sold.
 * For each: the median list length by tier beside the record's (the record's names, as a3-run counts them); the thirty
 * goods sold in most towns; the towns left selling nothing (road open); the goods left with NO END (made here, taken by
 * no one here, the road open, sold under A and not under the rule); the share of what the rule sells that the record
 * also sells (by the goods' table, letter for letter).
 */
import { load, inc, desc, median, pin, TIERS } from './c-lib.mjs';
import { HOUSEHOLD_NEEDS } from '../../../../../../src/domain/supply/supplyAccount.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const SMALL = new Set(['thorp', 'hamlet', 'village']);

/** The rooted houses of one town's account (greatest fixed point). */
function rootedOf(a) {
  const ids = Object.keys(a.houses).filter((id) => id !== 'households' && a.houses[id].state === 'sound');
  const rooted = new Set(ids);
  for (let changed = true; changed;) {
    changed = false;
    for (const id of [...rooted]) {
      const ok = a.houses[id].needs.filter((n) => !n.use && !n.want).every((n) => n.met === 'home'
        && n.taken.some((t) => t.from.kind === 'ground' || t.from.kind === 'place' || (t.from.kind === 'house' && rooted.has(t.from.key))));
      if (!ok) { rooted.delete(id); changed = true; }
    }
  }
  return rooted;
}

const RULES = ['A', 'B', 'C', 'Crows', 'B+C', 'B+Crows', 'C+F', 'C+R', 'C+R+O'];
let overStruckC = 0;
const EAT = new Set(HOUSEHOLD_NEEDS.find((h) => h.key === 'eat').goods);
let shortSellsEat = 0; const shortEatGoods = new Map();
const S = Object.fromEntries(RULES.map((r) => [r, { tierGoods: new Map(), kinds: new Map(), lens: new Map(), goods: new Map(), none: new Map(), noEnd: new Map(), noEndByTier: new Map(), agree: 0, sold: 0, recCarried: 0, recHit: 0 }]));
const recLens = new Map();
for (const t of towns) {
  const a = t.account;
  const open = a.road === 'open';
  const rooted = rootedOf(a);
  const hhRows = new Set(HOUSEHOLD_NEEDS.filter((h) => h.tiers.includes(t.tier)).flatMap((h) => h.goods));
  const recKeys = new Set(t.record.primaryExports.flatMap((n) => goodsOfListName(n) || []));
  const L = recLens.get(t.tier) || []; L.push(t.record.primaryExports.length); recLens.set(t.tier, L);
  const soldA = a.exports.map((e) => e.good);
  const keepB = (g) => { const x = a.goods[g]; return x.makers.some((m) => m.kind === 'ground' || (m.kind === 'house' && rooted.has(m.key))); };
  const keepC = (g) => !(SMALL.has(t.tier) && a.goods[g].takers.includes('households'));
  const keepF = (g) => !(a.food === 'short' && EAT.has(g));
  if (a.food === 'short' && soldA.some((g) => EAT.has(g))) { shortSellsEat += 1; for (const g of soldA.filter((x) => EAT.has(x))) inc(shortEatGoods, g); }
  const keepCr = (g) => !(SMALL.has(t.tier) && a.goods[g].takers.includes('households') && hhRows.has(g));
  const sets = {
    A: soldA, B: soldA.filter(keepB), C: soldA.filter(keepC), Crows: soldA.filter(keepCr),
    'B+C': soldA.filter((g) => keepB(g) && keepC(g)), 'B+Crows': soldA.filter((g) => keepB(g) && keepCr(g)), 'C+F': soldA.filter((g) => keepC(g) && keepF(g)),
    'C+R': soldA.filter((g) => keepC(g) && !(a.goods[g].takers.includes('households') && hhRows.has(g))),
    'C+R+O': soldA.filter((g) => a.exports.find((e) => e.good === g).because === 'foodOver' || (keepC(g) && !(a.goods[g].takers.includes('households') && hhRows.has(g)))),
  };
  overStruckC += a.exports.filter((e) => e.because === 'foodOver' && !keepC(e.good)).length;
  for (const r of RULES) {
    const x = S[r];
    const sold = sets[r];
    const l = x.lens.get(t.tier) || []; l.push(sold.length); x.lens.set(t.tier, l);
    for (const g of sold) { inc(x.goods, g); const tg = x.tierGoods.get(t.tier) || new Map(); inc(tg, g); x.tierGoods.set(t.tier, tg); inc(x.kinds, `${t.tier}|${a.goods[g].kind}`); }
    if (open && sold.length === 0) inc(x.none, t.tier);
    for (const g of soldA) if (!sold.includes(g) && a.goods[g].takers.length === 0) { inc(x.noEnd, g); inc(x.noEndByTier, t.tier); }
    x.sold += sold.length; x.agree += sold.filter((g) => recKeys.has(g)).length;
    const recCarried = [...recKeys].filter((g) => a.goods[g] !== undefined || true);
    x.recCarried += recCarried.length; x.recHit += recCarried.filter((g) => sold.includes(g)).length;
  }
}
const body = [];
body.push('## Median list of goods sold, by tier: each rule beside the record', '', `| Tier | Record | ${RULES.join(' | ')} |`, `|---|---|${RULES.map(() => '---').join('|')}|`);
for (const tier of TIERS) body.push(`| ${tier} | ${median(recLens.get(tier) || [])} | ${RULES.map((r) => median(S[r].lens.get(tier) || [])).join(' | ')} |`);
body.push('', '## Towns left selling nothing with the road open, and the goods left with no end', '', '| Rule | Towns selling nothing (road open), by tier | Goods with no end (goods in towns) | by tier | Distinct goods with no end | What the rule sells that the record sells too |', '|---|---|---|---|---|---|');
for (const r of RULES) {
  const x = S[r];
  body.push(`| ${r} | ${[...x.none].map(([k, n]) => `${k} ${n}`).join(', ') || 'none'} | ${[...x.noEnd.values()].reduce((p, q) => p + q, 0)} | ${TIERS.map((k) => `${k} ${x.noEndByTier.get(k) || 0}`).join(', ')} | ${x.noEnd.size} | ${x.agree} of ${x.sold} (${(100 * x.agree / Math.max(1, x.sold)).toFixed(0)}%) |`);
}
for (const r of RULES) {
  body.push('', `## ${r}: the thirty goods sold in most towns (towns)`, '', desc(S[r].goods).slice(0, 30).map(([g, n]) => `${g} ${n}`).join('; '));
  if (S[r].noEnd.size) body.push('', `${r}: goods left with no end (goods in towns): ${desc(S[r].noEnd).map(([g, n]) => `${g} ${n}`).join('; ')}`);
}
body.push('', `Towns short of food (the account brings grain in for the households) that sell a good of the households' EAT row under A: ${shortSellsEat}; by good (towns): ${desc(shortEatGoods).map(([g, n]) => `${g} ${n}`).join('; ')}.`);
body.push('', `The crop of a town over (the account's \`foodOver\` sales) that C strikes (goods in towns): ${overStruckC}.`);
body.push('', '## Each rule, tier by tier: the twelve goods sold in most towns of the tier (towns), and the kinds of all it sells (raw/worked/finished, goods in towns)', '');
for (const r of RULES) for (const tier of TIERS) {
  const tg = S[r].tierGoods.get(tier) || new Map();
  body.push(`- ${r}, ${tier} (${towns.filter((t) => t.tier === tier).length} towns): ${desc(tg).slice(0, 12).map(([g, n]) => `${g} ${n}`).join('; ')}. Kinds: raw ${S[r].kinds.get(`${tier}|raw`) || 0}, worked ${S[r].kinds.get(`${tier}|worked`) || 0}, finished ${S[r].kinds.get(`${tier}|finished`) || 0}.`);
}
const n = pin(out, 'R11: WHAT IS SOLD, BY CANDIDATE RULE', head, 'c3-r11.mjs', body);
console.log(`c3-r11: ${n} lines -> ${out}`);
