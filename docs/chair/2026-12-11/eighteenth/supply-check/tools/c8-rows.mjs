#!/usr/bin/env node
/**
 * c8-rows.mjs (SUPPLY CHECK 1: R5 THE ROAD, R3 THE HOUSEHOLDS, R6 THE LISTS BY TIER, R10 EVERY PAIR OF STATE AND CAUSE).
 * Reads the one run's file; writes four pinned tables into <outdir>.
 *   node .../tools/c8-rows.mjs <corpus.jsonl> <outdir>
 * R5: the towns with no road: what each lacks (the households' and the houses' unmet needs) and holds (goods kept); food,
 *     salt, fuel each: made here, unmet (the account says so) or done without (a use: the account is silent); the services
 *     had over an open road. R3: the households' rows by tier and how each is met; the townsfolk's wear, fuel and metal
 *     goods where nothing is made here; what a thorp brings in. R6: the account's lists by tier (median, the ten longest),
 *     the kinds of what is sold and brought in, a thorp that sells a finished good, a city that brings nothing in. R10:
 *     every pair of a house's state and the kinds of its causes (or its unmet need, for strained), with its count.
 */
import { load, inc, desc, median, pin, TIERS } from './c-lib.mjs';
import { writeFileSync } from 'node:fs';

const [file, dir] = process.argv.slice(2);
const { head, towns } = load(file);
const kindOf = (t, g) => t.account.goods[g]?.kind;
// R5
{
  const closed = towns.filter((t) => t.account.road === 'closed');
  const byTier = new Map(); const lack = new Map(); const kept = new Map(); const ess = new Map(); const ex = new Map();
  for (const t of closed) {
    inc(byTier, t.tier);
    const hh = t.account.houses.households;
    for (const n of hh.needs) {
      if (['eat', 'salt', 'burn'].includes(n.key)) { const k = `${n.key}:${n.met}`; inc(ess, k); const e = ex.get(k) || []; if (e.length < 3) e.push(t.seed); ex.set(k, e); }
      if (n.met === 'unmet') inc(lack, `households:${n.key}`);
    }
    for (const [id, h] of Object.entries(t.account.houses)) if (id !== 'households' && h.state === 'short') for (const n of h.needs.filter((x) => x.met === 'unmet')) inc(lack, `${id}:${n.goods[0]}`);
    for (const [g, x] of Object.entries(t.account.goods)) if (x.ends.includes('kept')) inc(kept, g);
  }
  const over = new Map(); let overTowns = 0;
  for (const t of towns) { const s = Object.entries(t.account.goods).filter(([, x]) => x.ends.includes('overRoad')).map(([g]) => g); if (s.length) overTowns += 1; s.forEach((g) => inc(over, g)); }
  const body = [`Towns with no road: ${closed.length} (${desc(byTier).map(([k, n]) => `${k} ${n}`).join(', ')}).`, '', '| The essentials, with no road | Towns | Example towns |', '|---|---|---|'];
  for (const [k, n] of desc(ess)) body.push(`| ${k} | ${n} | ${(ex.get(k) || []).join(', ')} |`);
  body.push('', `What they lack (unmet needs, by house and first good, towns): ${desc(lack).map(([k, n]) => `${k} ${n}`).join('; ')}.`, '', `What they hold and keep (goods kept, towns): ${desc(kept).map(([k, n]) => `${k} ${n}`).join('; ')}.`, '', `Services had over an open road: ${overTowns} towns; by service (towns): ${desc(over).map(([k, n]) => `${k} ${n}`).join('; ')}.`);
  pin(`${dir}/r5-road.md`, 'R5: THE ROAD', head, 'c8-rows.mjs', body);
}
// R3
{
  const rows = new Map(); const none = new Map(); const thorpIn = new Map(); let thorps = 0;
  for (const t of towns) {
    const hh = t.account.houses.households;
    for (const n of hh.needs) inc(rows, `${t.tier}|${n.key}|${n.met}`);
    const open = t.account.road === 'open';
    const made = (gs) => gs.some((g) => (t.account.goods[g]?.makers || []).length > 0);
    if (!made(['clothing', 'cloth', 'fine_cloth', 'finished_cloth'])) inc(none, `${t.tier}|no cloth or clothing made${open ? '' : ' (no road)'}`);
    if (!made(['firewood', 'peat', 'charcoal', 'coal'])) inc(none, `${t.tier}|no fuel made${open ? '' : ' (no road)'}`);
    if (!made(['tools', 'metal_goods'])) inc(none, `${t.tier}|no tools or metal goods made${open ? '' : ' (no road)'}`);
    if (!made(['timber', 'sawn_timber', 'stone', 'cut_stone', 'bricks'])) inc(none, `${t.tier}|nothing to build with made${open ? '' : ' (no road)'}`);
    if (t.tier === 'thorp') { thorps += 1; for (const i of t.account.imports) inc(thorpIn, `${i.good} (${i.takers.join('/')})`); }
  }
  const body = ['| Tier | Row | Met (towns) |', '|---|---|---|'];
  for (const tier of TIERS) for (const key of ['eat', 'salt', 'metalGoods', 'buildingWood', 'wear', 'burn', 'alsoEat', 'drink', 'finished']) {
    const ms = [...rows].filter(([k]) => k.startsWith(`${tier}|${key}|`)).map(([k, n]) => `${k.split('|')[2]} ${n}`);
    if (ms.length) body.push(`| ${tier} | ${key} | ${ms.join('; ')} |`);
  }
  body.push('', '| Tier | Nothing of it made here | Towns |', '|---|---|---|');
  for (const [k, n] of [...none].sort()) { const [tier, what] = k.split('|'); body.push(`| ${tier} | ${what} | ${n} |`); }
  body.push('', `What the ${thorps} thorps bring in (good, takers: towns): ${desc(thorpIn).map(([k, n]) => `${k} ${n}`).join('; ')}.`);
  pin(`${dir}/r3-households.md`, 'R3: THE HOUSEHOLDS', head, 'c8-rows.mjs', body);
}
// R6
{
  const L = new Map(); const K = new Map(); const longest = []; let thorpFinished = 0; const tfEx = []; let cityNone = 0; const cnEx = [];
  for (const t of towns) {
    const a = t.account;
    const l = L.get(t.tier) || { i: [], e: [] }; l.i.push(a.imports.length); l.e.push(a.exports.length); L.set(t.tier, l);
    for (const x of a.exports) inc(K, `${t.tier}|sold|${kindOf(t, x.good)}`);
    for (const x of a.imports) inc(K, `${t.tier}|in|${kindOf(t, x.good)}`);
    for (const [, x] of Object.entries(a.goods)) if (x.ends.includes('overRoad')) inc(K, `${t.tier}|in|service`);
    longest.push([t.seed, t.tier, a.exports.length, a.imports.length]);
    if (t.tier === 'thorp' && a.exports.some((x) => kindOf(t, x.good) === 'finished')) { thorpFinished += 1; if (tfEx.length < 3) tfEx.push(`${t.seed}:${a.exports.filter((x) => kindOf(t, x.good) === 'finished').map((x) => x.good).join('/')}`); }
    if (['city', 'metropolis'].includes(t.tier) && a.imports.length === 0) { cityNone += 1; if (cnEx.length < 3) cnEx.push(t.seed); }
  }
  const body = ['| Tier | Median brought in | Median sold | Sold: raw / worked / finished | Brought in: raw / worked / finished / services over the road |', '|---|---|---|---|---|'];
  for (const tier of TIERS) { const l = L.get(tier); const g = (s, k) => K.get(`${tier}|${s}|${k}`) || 0; body.push(`| ${tier} | ${median(l.i)} | ${median(l.e)} | ${g('sold', 'raw')} / ${g('sold', 'worked')} / ${g('sold', 'finished')} | ${g('in', 'raw')} / ${g('in', 'worked')} / ${g('in', 'finished')} / ${g('in', 'service')} |`); }
  body.push('', `The ten longest lists of goods sold: ${[...longest].sort((x, y) => y[2] - x[2]).slice(0, 10).map(([s, ti, e]) => `${s} (${ti}) ${e}`).join('; ')}.`, '', `The ten longest lists brought in: ${[...longest].sort((x, y) => y[3] - x[3]).slice(0, 10).map(([s, ti, , i]) => `${s} (${ti}) ${i}`).join('; ')}.`, '', `Thorps that sell a finished good: ${thorpFinished} (e.g. ${tfEx.join(', ')}). Cities and metropolises that bring nothing in: ${cityNone}${cnEx.length ? ` (${cnEx.join(', ')})` : ''}.`);
  pin(`${dir}/r6-lists.md`, 'R6: THE LISTS BY TIER', head, 'c8-rows.mjs', body);
}
// R10
{
  const P = new Map(); const ex = new Map();
  for (const t of towns) for (const [id, h] of Object.entries(t.account.houses)) {
    let cause = '';
    if (h.state === 'short') cause = [...new Set(t.account.causes.filter((c) => c.house === id).map((c) => c.kind))].sort().join('+') + ` (cause ${h.cause})`;
    else if (h.state === 'strained') cause = `unmet, not carried: ${[...new Set(h.needs.filter((n) => n.met === 'unmet').flatMap((n) => n.goods.map((g) => t.account.goods[g]?.kind || 'condition')))].sort().join('+')}`;
    else if (h.state === 'sound') cause = (h.marks || []).length ? `marks: ${h.marks.join('+')}` : 'no mark';
    const k = `${id === 'households' ? 'households' : 'house'}|${h.state}|${cause}`;
    inc(P, k); const e = ex.get(k) || []; if (e.length < 2) e.push(`${t.seed}:${id}`); ex.set(k, e);
  }
  const body = ['| Taker | State | Cause (or marks) | Count | Examples |', '|---|---|---|---|---|'];
  for (const [k, n] of desc(P)) { const [w, s, c] = k.split('|'); body.push(`| ${w} | ${s} | ${c} | ${n} | ${(ex.get(k) || []).join(', ')} |`); }
  const own = towns.filter((t) => Object.entries(t.account.houses).some(([id, h]) => h.state === 'short' && t.account.causes.some((c) => c.house === id && (c.kind === 'noGround' || c.kind === 'groundSpent')))).length;
  body.push('', `Towns with a house short for want of its own ground (noGround or groundSpent among its causes): ${own}.`);
  pin(`${dir}/r10-states.md`, 'R10: EVERY PAIR OF STATE AND CAUSE', head, 'c8-rows.mjs', body);
}
console.log(`c8-rows: r5-road, r3-households, r6-lists, r10-states -> ${dir}`);
