#!/usr/bin/env node
/**
 * c15-m-spec.mjs (SUPPLY CHECK 1: SOLD-M counted to the chair's own specification, its message of 10:54 UTC). One pinned table.
 *   node .../tools/c15-m-spec.mjs <corpus.jsonl> <out.md>
 * MUST: a carried good the account sells, made here by a house at work, that the townsfolk of the tier do not take (their
 * named rows of `HOUSEHOLD_NEEDS` for the tier and H1's finished goods), with O: the account's `foodOver` sales (grain and
 * dates made here where the food record stands over and the road is open). MAY: a carried good the account sells that the
 * townsfolk also take; a MAY good is sold where today's record lists it, never a good of the EAT row where the food is short
 * or fed. Today's listed carried-or-not exports placed: in MUST, in MAY, in neither by reason. MUST goods the list lacks
 * (law 10). The length of MUST with the listed MAY goods. And the goods M leaves with no end, by what the rulings of 10:54 and
 * 11:01 UTC already change (a deposit's goods, R8-1; a good no house takes, R2-2; a ground's worked good, R4-1; the rest).
 */
import { load, inc, desc, median, pin, TIERS } from './c-lib.mjs';
import { HOUSEHOLD_NEEDS } from '../../../../../../src/domain/supply/supplyAccount.js';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';
import { SUPPLY_RECIPES } from '../../../../../../src/data/supplyRecipes.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const EAT = new Set(HOUSEHOLD_NEEDS.find((h) => h.key === 'eat').goods);
const DEPG = new Set([...Object.values(SUPPLY_RECIPES).filter((r) => r.deposit).flatMap((r) => r.wins)]);
const NO_TAKER = new Set(['ritual_components', 'sacred_wood', 'pig_iron', 'alum', 'mineral_salts', 'sulfur', 'precious_ore', 'recovered_artefacts', 'gems', 'precious_metals']);
const T = new Map(); const reasons = new Map(); const lacks = new Map(); const noEnd = new Map();
for (const t of towns) {
  const a = t.account; const x = T.get(t.tier) || { must: [], may: [], mayListed: [], m: [], rec: [], recMust: 0, recMay: 0, recNeither: 0, lack: 0 }; T.set(t.tier, x);
  const rows = new Set(HOUSEHOLD_NEEDS.filter((h) => h.tiers.includes(t.tier)).flatMap((h) => h.goods));
  const takes = (g) => a.goods[g].takers.includes('households');
  const must = a.exports.filter((e) => e.because === 'foodOver' || (!takes(e.good) && a.goods[e.good].makers.some((m) => m.kind === 'house')));
  const may = a.exports.filter((e) => e.because !== 'foodOver' && takes(e.good));
  const rec = new Set(t.record.primaryExports.flatMap((n) => goodsOfListName(n) || []));
  const mayListed = may.filter((e) => rec.has(e.good) && !(EAT.has(e.good) && ['short', 'fed'].includes(a.food)));
  x.must.push(must.length); x.may.push(may.length); x.mayListed.push(mayListed.length); x.m.push(must.length + mayListed.length); x.rec.push(t.record.primaryExports.length);
  const mustG = new Set(must.map((e) => e.good)); const mayG = new Set(may.map((e) => e.good));
  for (const g of rec) {
    if (mustG.has(g)) x.recMust += 1; else if (mayG.has(g)) x.recMay += 1; else {
      x.recNeither += 1; const k = SUPPLY_GOODS[g]?.kind; const made = (a.goods[g]?.makers || []).length > 0;
      inc(reasons, k === 'service' || k === 'condition' ? 'a service or a condition' : SUPPLY_GOODS[g]?.class ? 'a class' : !made ? 'not made here' : (EAT.has(g) || ['ale', 'beer', 'bread', 'cheese', 'dairy', 'dates', 'dried_fruit', 'grain', 'malt', 'mead', 'preserved_meat'].includes(g)) && a.food !== 'over' ? 'food while not over' : 'other (made here, worked here or the road closed)');
    }
  }
  for (const e of must) if (!rec.has(e.good)) { x.lack += 1; inc(lacks, e.good); }
  for (const e of a.exports) {
    const g = e.good; if (mustG.has(g) || takes(g) || a.goods[g].takers.length) continue;
    const mk = a.goods[g].makers; const why = mk.some((m) => m.kind === 'ground' && DEPG.has(m.key)) ? 'a deposit\'s good (R8-1)' : NO_TAKER.has(g) ? 'a good no house takes (R2-2)' : ['worked', 'finished'].includes(SUPPLY_GOODS[g]?.kind) ? 'a ground\'s worked good (R4-1)' : 'a living ground\'s raw good no one here takes';
    inc(noEnd, why);
  }
}
const sum = (v) => v.reduce((p, q) => p + q, 0);
const body = ['| Tier | Record (median) | MUST median / total | MAY median / total | MAY listed median / total | M = MUST + listed MAY, median | Listed exports: in MUST / in MAY / in neither | MUST the list lacks (law 10) |', '|---|---|---|---|---|---|---|---|'];
for (const tier of TIERS) { const x = T.get(tier); body.push(`| ${tier} | ${median(x.rec)} | ${median(x.must)} / ${sum(x.must)} | ${median(x.may)} / ${sum(x.may)} | ${median(x.mayListed)} / ${sum(x.mayListed)} | ${median(x.m)} | ${x.recMust} / ${x.recMay} / ${x.recNeither} | ${x.lack} |`); }
body.push('', `Listed exports in neither, by reason (goods in towns): ${desc(reasons).map(([k, n]) => `${k} ${n}`).join('; ')}.`, '', `MUST goods the list lacks, most often: ${desc(lacks).slice(0, 12).map(([k, n]) => `${k} ${n}`).join('; ')}.`, '', `Goods M leaves with no end (sold by A, neither MUST nor MAY, no taker here), by what the rulings already change: ${desc(noEnd).map(([k, n]) => `${k} ${n}`).join('; ')}.`);
const n = pin(out, 'SOLD-M TO THE CHAIR\'S SPECIFICATION (its message of 10:54 UTC)', head, 'c15-m-spec.mjs', body);
console.log(`c15-m-spec: ${n} lines -> ${out}`);
