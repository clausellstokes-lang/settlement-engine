#!/usr/bin/env node
/**
 * c11-moved.mjs (SUPPLY CHECK 1: WHAT MOVED between two runs of `c1-run.mjs`, old beside new). Writes one pinned table.
 *   node .../tools/c11-moved.mjs <old.jsonl> <new.jsonl> <out.md>
 * Old beside new, only what moved: the houses' states (all, then by house), the goods brought in and sold (towns), the
 * breaches by law and class, the median lists by tier; and, new, every want by house and how it is met.
 */
import { load, inc, median, pin, TIERS } from './c-lib.mjs';

const [oldF, newF, out] = process.argv.slice(2);
const O = load(oldF); const N = load(newF);
const tally = (towns) => {
  const st = new Map(), hs = new Map(), imp = new Map(), exp = new Map(), law = new Map(), want = new Map(); const len = new Map();
  for (const t of towns) {
    const a = t.account;
    for (const [id, h] of Object.entries(a.houses)) { inc(st, h.state); if (h.state !== 'sound') inc(hs, `${id}|${h.state}`); for (const n of h.needs || []) if (n.want) inc(want, `${id}|${n.goods.join('/')}|${n.met}${n.taken.length ? `:${[...new Set(n.taken.map((x) => x.good))].join('+')}` : ''}`); }
    for (const i of a.imports) inc(imp, i.good);
    for (const e of a.exports) inc(exp, e.good);
    for (const b of t.laws) inc(law, `law ${b.law}|${b.cls ?? 'BREACH'}`);
    const l = len.get(t.tier) || { i: [], e: [] }; l.i.push(a.imports.length); l.e.push(a.exports.length); len.set(t.tier, l);
  }
  return { st, hs, imp, exp, law, want, len };
};
const a = tally(O.towns); const b = tally(N.towns);
const moved = (x, y) => [...new Set([...x.keys(), ...y.keys()])].sort().filter((k) => (x.get(k) || 0) !== (y.get(k) || 0)).map((k) => `${k} ${x.get(k) || 0} to ${y.get(k) || 0}`);
const tb = (t) => t?.tables || {};
const body = [`OLD: the run at ${O.head?.at} (recipes sha256 ${String(tb(O.head)['src/data/supplyRecipes.js']).slice(0, 12)}). NEW: the run at ${N.head?.at} (recipes sha256 ${String(tb(N.head)['src/data/supplyRecipes.js']).slice(0, 12)}; goods ${String(tb(N.head)['src/data/supplyGoods.js']).slice(0, 12)}).`, ''];
body.push(`- House states (all takers): ${moved(a.st, b.st).join('; ') || 'none moved'}.`);
body.push(`- Houses not sound, by house: ${moved(a.hs, b.hs).join('; ') || 'none moved'}.`);
body.push(`- Brought in (towns): ${moved(a.imp, b.imp).join('; ') || 'none moved'}.`);
body.push(`- Sold (towns): ${moved(a.exp, b.exp).join('; ') || 'none moved'}.`);
body.push(`- Breaches by law and class: ${moved(a.law, b.law).join('; ') || 'none moved'}.`);
body.push(`- Median lists by tier (brought in / sold): ${TIERS.map((t) => `${t} ${median(a.len.get(t).i)}/${median(a.len.get(t).e)} to ${median(b.len.get(t).i)}/${median(b.len.get(t).e)}`).join('; ')}.`);
body.push(`- Wants, NEW, by house, want and how met (houses): ${[...b.want].sort().map(([k, n]) => `${k} ${n}`).join('; ') || 'none'}.`);
const n = pin(out, 'K-TABLES 2: WHAT MOVED, OLD BESIDE NEW', N.head, 'c11-moved.mjs', body);
console.log(`c11-moved: ${n} lines -> ${out}`);
