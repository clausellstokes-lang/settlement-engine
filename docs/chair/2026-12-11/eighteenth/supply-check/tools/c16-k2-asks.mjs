#!/usr/bin/env node
/**
 * c16-k2-asks.mjs (SUPPLY CHECK 1: the chair's asks of 10:34 and 11:01 UTC). One pinned table.
 *   node .../tools/c16-k2-asks.mjs <old.jsonl> <new.jsonl> <verdicts.json> <out.md>
 * (1) K-tables 2 against the first run: law 3's incense and candles, then law 1's, then the lists by tier. (2) The thorps'
 * wants both ways (as built: brought in where the road is open; as ruled: met at home or done without) and the lines of law 3
 * each way. (3) C beside Crows, tier by tier: the goods C keeps at home that Crows sells (Crows keeps at home nothing C sells).
 * (4) R7's sold side again on K-tables 2 with the account's sales filtered by C+R+O, the words of `r7-verdicts.json` reused.
 */
import { readFileSync } from 'node:fs';
import { load, inc, desc, median, pin, TIERS } from './c-lib.mjs';
import { HOUSEHOLD_NEEDS } from '../../../../../../src/domain/supply/supplyAccount.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const [oldF, newF, vF, out] = process.argv.slice(2);
const O = load(oldF), N = load(newF); const V = JSON.parse(readFileSync(vF, 'utf8'));
const SMALL = new Set(['thorp', 'hamlet', 'village']);
const lawThing = (towns, law, thing) => towns.reduce((s, t) => s + t.laws.filter((b) => b.law === law && b.thing === thing && !b.cls).length, 0);
const body = ['## (1) K-tables 2 against the first run', '', '| What | First run (K-tables 1) | K-tables 2 |', '|---|---|---|'];
for (const g of ['incense', 'candles']) body.push(`| law 3, ${g} (imported by the record, not brought in by the account) | ${lawThing(O.towns, 3, g)} | ${lawThing(N.towns, 3, g)} |`);
for (const g of ['incense', 'candles']) body.push(`| law 1, ${g} (brought in by the account, not imported by the record) | ${lawThing(O.towns, 1, g)} | ${lawThing(N.towns, 1, g)} |`);
for (const law of [1, 3]) body.push(`| law ${law}, all breaches outside a lawful class | ${O.towns.reduce((s, t) => s + t.laws.filter((b) => b.law === law && !b.cls).length, 0)} | ${N.towns.reduce((s, t) => s + t.laws.filter((b) => b.law === law && !b.cls).length, 0)} |`);
for (const tier of TIERS) { const f = (T) => median(T.filter((t) => t.tier === tier).map((t) => t.account.imports.length)); body.push(`| median brought in, ${tier} | ${f(O.towns)} | ${f(N.towns)} |`); }
// (2)
let thorpWants = 0; const met = new Map(); let law3Built = 0, law3Ruled = 0;
for (const t of N.towns.filter((x) => x.tier === 'thorp')) {
  for (const [, h] of Object.entries(t.account.houses)) for (const n of h.needs || []) if (n.want) { thorpWants += 1; inc(met, n.met); }
  const recIn = new Set(t.record.primaryImports.flatMap((n) => goodsOfListName(n) || []));
  for (const g of ['candles', 'incense']) if (recIn.has(g)) { if (!t.account.imports.some((i) => i.good === g)) law3Built += 1; law3Ruled += 1; }
}
body.push('', `## (2) The thorps' wants: ${thorpWants} wants of houses standing in a thorp (${[...met].map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}). As built and as ruled alike nothing is brought in; law 3 lines for candles or incense in a thorp: ${law3Built} as built, ${law3Ruled} as ruled (the record's religious demand fires from the hamlet up).`);
// (3)
const cr = new Map(); const crG = new Map();
for (const t of N.towns) {
  if (!SMALL.has(t.tier)) continue; const a = t.account;
  const rows = new Set(HOUSEHOLD_NEEDS.filter((h) => h.tiers.includes(t.tier)).flatMap((h) => h.goods));
  for (const e of a.exports) if (a.goods[e.good].takers.includes('households') && !rows.has(e.good)) { inc(cr, t.tier); inc(crG, `${t.tier}|${e.good}`); }
}
body.push('', '## (3) C beside Crows: the goods C keeps at home that Crows sells (goods in towns); Crows keeps at home nothing C sells', '');
for (const tier of ['thorp', 'hamlet', 'village']) body.push(`- ${tier}: ${cr.get(tier) || 0}: ${desc(new Map([...crG].filter(([k]) => k.startsWith(`${tier}|`)).map(([k, v]) => [k.split('|')[1], v]))).slice(0, 10).map(([g, n]) => `${g} ${n}`).join('; ')}. (Town and up: the two are A.)`);
// (4)
const n = new Map(), m = new Map();
for (const t of N.towns) {
  const a = t.account; const rows = new Set(HOUSEHOLD_NEEDS.filter((h) => h.tiers.includes(t.tier)).flatMap((h) => h.goods));
  for (const g of new Set(t.record.primaryExports.flatMap((x) => goodsOfListName(x) || []))) inc(n, g);
  for (const e of a.exports) if (e.because === 'foodOver' || !(a.goods[e.good].takers.includes('households') && (SMALL.has(t.tier) || rows.has(e.good)))) inc(m, e.good);
}
const goods = [...new Set([...n.keys(), ...m.keys()])]; const d = goods.map((g) => [g, (m.get(g) || 0) - (n.get(g) || 0)]);
const by = (x, y) => (x[0] < y[0] ? -1 : 1);
const rowsOf = [...d.filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1] || by(x, y)).slice(0, 50), ...d.filter(([, v]) => v < 0).sort((x, y) => x[1] - y[1] || by(x, y)).slice(0, 50)];
const words = new Map(); const unworded = [];
for (const [g, v] of rowsOf) { const w = V[`${g}|exp`]; if (w) inc(words, w[0]); else unworded.push(`${g} ${n.get(g) || 0}>${m.get(g) || 0}`); }
body.push('', `## (4) R7, sold, on K-tables 2 under C+R+O: ${rowsOf.length} rows; the words reused: ${[...words].map(([k, v]) => `${k} ${v}`).join(', ')}; rows new to R7 (no word yet): ${unworded.length}${unworded.length ? `: ${unworded.join('; ')}` : ''}.`);
const c = pin(out, 'THE CHAIR\'S ASKS OF 10:34 AND 11:01 UTC', N.head, 'c16-k2-asks.mjs', body);
console.log(`c16-k2-asks: ${c} lines -> ${out}`);
