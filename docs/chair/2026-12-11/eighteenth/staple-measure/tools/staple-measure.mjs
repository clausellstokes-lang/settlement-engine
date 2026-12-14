#!/usr/bin/env node
/**
 * staple-measure.mjs (STAPLE MEASURE 1; a reader's measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-measure/tools/staple-measure.mjs <dump.jsonl>
 *
 * Reads the per-birth food facts written by staple-dump.mjs over the 720 and prints, as markdown, the tables of
 * REPORT.md questions (2), (3) and (3b). Every rule it applies is a STARTING FIGURE of the chair's reading (E-142 and
 * the seating message of 22:38 UTC on 2026-12-12), stated beside its constant here; nothing in src reads this file.
 */
import { readFileSync } from 'node:fs';
import { TERRAIN_DATA } from '../../../../../../src/data/geographyData.js';
import { hasTradeRouteConnection } from '../../../../../../src/domain/tradeRouteSemantics.js';
import { grownShareOf, hinterlandShareOf } from '../../../../../../src/generators/economy/foodBaseNumbers.js';

const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const SMALL = TIERS.slice(0, 3);
const rank = (t) => TIERS.indexOf(t);
const has = (r, ...keys) => r.available.some((k) => keys.includes(k));
const src = (r) => (r.food.record?.foodSources ?? []);
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '-');

// ── THE LAND'S STAND-INS (no climate field: factsOf.js says climate and season have no record field) ──
// Wet ground, the chair's (B): a fertile floodplain, a riverside, a wet coastal lowland (coastal with marshlands).
const wetStrict = (r) => has(r, 'fertile_floodplain') || r.terrain === 'riverside' || (r.terrain === 'coastal' && has(r, 'marshlands'));
// The wider read: marshlands anywhere, or river_fish water on any terrain.
const wetWide = (r) => wetStrict(r) || has(r, 'marshlands');
const RICE_CULTURES = new Set(['east_asian', 'south_asian']);
// Gardens on workable ground (C): the terrain's agricultureCapacity at forest's 0.6 or more, or an oasis.
const workable = (r) => (TERRAIN_DATA[r.terrain]?.agricultureCapacity ?? 1) >= 0.6 || has(r, 'oasis_water', 'date_palms');
// Foraging adds to the plants in forest, riverside and coastal land (C), and where the land rolled foraging areas.
const forageLand = (r) => ['forest', 'riverside', 'coastal'].includes(r.terrain) || has(r, 'foraging_areas');
// Herds the food writer does not read today (foodLand.js reads grazing_land alone).
const herdsWide = (r) => has(r, 'alpine_pasture', 'camel_herds');
// Rich fishing: the land rolled a fishery (a fish row on water without one feeds a place but is not rich).
const richFish = (r) => has(r, 'fishing_grounds', 'river_fish');

// ── THE CEILINGS (C): the largest place a wild source can feed as the main food alone ──
const ceilingOf = (source, r) => ({ game: 'thorp', livestock: 'hamlet', fish: richFish(r) ? 'village' : 'hamlet', grain: 'metropolis', mill: 'metropolis' })[source];
const WILD = new Set(['game', 'livestock', 'fish']);

// ── BOUGHT FOOD, read off the import list where a route exists ──
const BOUGHT = { starch: /grain|rice|flour|bread|maize|hardtack/i, animal: /fish|meat|beef|pork|mutton|livestock|dairy|cheese|game\b|poultry|ghee/i, plants: /produce|vegetable|fruit|dates|olive oil|sesame oil/i };
const boughtKinds = (r) => {
  if (!hasTradeRouteConnection(r.route)) return new Set();
  const out = new Set();
  for (const x of r.imports) for (const [k, re] of Object.entries(BOUGHT)) if (re.test(x) && !/sacred|ritual|lamps|incense|undeclared|stolen/i.test(x)) out.add(k);
  // A town and above draws a share of its need from its hinterland (foodBaseNumbers.js): bought staple where it flows.
  if (rank(r.tier) >= 3 && (r.food.record?.normalImportPct ?? 0) > 0) out.add('starch');
  return out;
};
const ownKinds = (r, wide = false, fields = false) => {
  const s = src(r); const out = new Set();
  if (s.includes('grain') || s.includes('mill')) out.add('starch');
  // The sensitivity: the roster's field row (Subsistence farming, Farmland) on workable ground read as a starch, as
  // localSupplyEvidence.js already reads it as a local grain producer.
  if (fields && workable(r) && r.houses.some((h) => /^(Subsistence farming|Farmland)$/.test(h.name))) out.add('starch');
  if (s.some((x) => WILD.has(x)) || (wide && herdsWide(r))) out.add('animal');
  if (workable(r) || forageLand(r)) out.add('plants');
  return out;
};
const EXPECT = { thorp: 1, hamlet: 2, village: 3, town: 3, city: 3, metropolis: 3 };
const meets = (r, kinds) => kinds.size >= EXPECT[r.tier] && (rank(r.tier) < 3 || kinds.has('starch'));

// ── THE GROUP BY CEILING ──
const groupOf = (r) => {
  const s = src(r);
  if (s.includes('grain') || s.includes('mill')) return 'starch';
  if (!s.length) return 'none';
  return rank(ceilingOf(s[0], r)) >= rank(r.tier) ? 'wild-within' : 'wild-above';
};

// ── WHAT THE LAND GROWS WITHOUT THE GRAIN TERMS (foodLand.js's bonuses: grain .25, floodplain .10, mill .08) ──
const hasHouse = (r, re) => r.houses.some((h) => re.test(h.name));
const grownNoGrain = (r) => {
  const s = src(r);
  let eff = r.food.effectiveAgriculture;
  if (s.includes('grain')) eff -= 0.25 + (hasHouse(r, /^Farmland/) && has(r, 'fertile_floodplain') ? 0.10 : 0);
  if (s.includes('mill')) eff -= 0.08;
  return Math.round(100 * (1 - hinterlandShareOf(r.tier)) * grownShareOf(eff));
};
const bandCount = (list) => { const c = {}; for (const r of list) c[r.food.record?.band ?? '?'] = (c[r.food.record?.band ?? '?'] || 0) + 1; return Object.entries(c).sort().map(([k, v]) => `${k} ${v}`).join(', ') || '-'; };
const median = (xs) => { if (!xs.length) return '-'; const a = [...xs].sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };

const out = [];
const P = (s = '') => out.push(s);

// ── (2) RICE ──
P('## (2) Rice over the 720 (tool: staple-measure.mjs, section 2)');
P('');
P('| tier | births | wet (strict) | any rice: wet, strict | mostly rice: rice culture on wet, strict | rice culture on dry land | wet (wide) | mostly rice, wide |');
P('|---|---|---|---|---|---|---|---|');
const tot2 = { n: 0, w: 0, m: 0, d: 0, ww: 0, mw: 0 };
for (const t of TIERS) {
  const L = rows.filter((r) => r.tier === t);
  const w = L.filter(wetStrict).length; const m = L.filter((r) => wetStrict(r) && RICE_CULTURES.has(r.cultureKey)).length;
  const d = L.filter((r) => !wetStrict(r) && RICE_CULTURES.has(r.cultureKey)).length;
  const ww = L.filter(wetWide).length; const mw = L.filter((r) => wetWide(r) && RICE_CULTURES.has(r.cultureKey)).length;
  Object.assign(tot2, { n: tot2.n + L.length, w: tot2.w + w, m: tot2.m + m, d: tot2.d + d, ww: tot2.ww + ww, mw: tot2.mw + mw });
  P(`| ${t} | ${L.length} | ${w} | ${w} | ${m} | ${d} | ${ww} | ${mw} |`);
}
P(`| all | ${tot2.n} | ${tot2.w} | ${tot2.w} | ${tot2.m} | ${tot2.d} | ${tot2.ww} | ${tot2.mw} |`);
P('');
P('| culture | births | on wet ground (strict) | on wet ground (wide) |');
P('|---|---|---|---|');
for (const k of [...new Set(rows.map((r) => r.cultureKey))].sort()) {
  const L = rows.filter((r) => r.cultureKey === k);
  P(`| ${k}${RICE_CULTURES.has(k) ? ' (rice-leaning)' : k === 'mesoamerican' ? ' (its foodways name maize)' : ''} | ${L.length} | ${L.filter(wetStrict).length} | ${L.filter(wetWide).length} |`);
}
P('');
P('| wet ground by which land (strict) | births |');
P('|---|---|');
P(`| fertile_floodplain | ${rows.filter((r) => has(r, 'fertile_floodplain')).length} |`);
P(`| riverside terrain | ${rows.filter((r) => r.terrain === 'riverside').length} |`);
P(`| coastal with marshlands | ${rows.filter((r) => r.terrain === 'coastal' && has(r, 'marshlands')).length} |`);
P(`| (wide only) marshlands off those | ${rows.filter((r) => wetWide(r) && !wetStrict(r)).length} |`);
P(`| blended culture births ('mixed') | ${rows.filter((r) => r.cultureKey === 'mixed').length} |`);
P(`| births with grain land today (grain_fields or fertile_floodplain available) | ${rows.filter((r) => has(r, 'grain_fields', 'fertile_floodplain')).length} |`);
P(`| births whose food record names grain or mill as a source | ${rows.filter((r) => src(r).some((x) => x === 'grain' || x === 'mill')).length} |`);
P('');

// ── (3) THE SMALL PLACES AND THE ONE TEST ──
P('## (3) The one test on the small places (tool: staple-measure.mjs, section 3)');
P('');
P('The test: a thorp, a hamlet or a village needs no grain and no mill where (i) its record names no grain or mill source, (ii) its main source (the record\'s first, the writer\'s largest-first order) is a wild source whose ceiling reaches its tier, and (iii) its land without the grain terms grows 100% or more of its need (the writer\'s own `grownShareOf`, `hinterlandShareOf`).');
P('');
P('| tier | births | no grain source | (ii) main wild within ceiling | (iii) grows >= 100% w/o grain | FREED: all three | freed with grain imports today | freed with necessity "Grain" | freed on a port route | no source named (own plots) |');
P('|---|---|---|---|---|---|---|---|---|---|');
const freedOf = (r) => SMALL.includes(r.tier) && groupOf(r) === 'wild-within' && grownNoGrain(r) >= 100;
for (const t of SMALL) {
  const L = rows.filter((r) => r.tier === t);
  const ng = L.filter((r) => groupOf(r) !== 'starch');
  const ii = ng.filter((r) => groupOf(r) === 'wild-within');
  const iii = ng.filter((r) => grownNoGrain(r) >= 100);
  const F = L.filter(freedOf);
  P(`| ${t} | ${L.length} | ${ng.length} | ${ii.length} | ${iii.length} | ${F.length} | ${F.filter((r) => r.imports.some((x) => /grain/i.test(x))).length} | ${F.filter((r) => r.necessityImports.includes('Grain')).length} | ${F.filter((r) => r.route === 'port').length} | ${L.filter((r) => groupOf(r) === 'none').length} |`);
}
P('');
P('| tier | freed, by main source | freed: today\'s field row | freed: today\'s mill row | freed: band today |');
P('|---|---|---|---|---|');
for (const t of SMALL) {
  const F = rows.filter((r) => r.tier === t && freedOf(r));
  const bySrc = {}; for (const r of F) bySrc[src(r)[0]] = (bySrc[src(r)[0]] || 0) + 1;
  const field = F.filter((r) => hasHouse(r, /^(Subsistence farming|Farmland)/)).length;
  const mill = F.filter((r) => hasHouse(r, /^(Access to external mill|Mill)$/)).length;
  P(`| ${t} | ${Object.entries(bySrc).map(([k, v]) => `${k} ${v}`).join(', ') || '-'} | ${field} of ${F.length} | ${mill} of ${F.length} | ${bandCount(F)} |`);
}
P('');
P('Each term alone, small places with no grain source (to show what each term cuts):');
P('');
P('| tier | no grain source | main source wild | ...within ceiling | ...above ceiling | grows >= 100% w/o grain, any source |');
P('|---|---|---|---|---|---|');
for (const t of SMALL) {
  const ng = rows.filter((r) => r.tier === t && groupOf(r) !== 'starch');
  P(`| ${t} | ${ng.length} | ${ng.filter((r) => src(r).length).length} | ${ng.filter((r) => groupOf(r) === 'wild-within').length} | ${ng.filter((r) => groupOf(r) === 'wild-above').length} | ${ng.filter((r) => grownNoGrain(r) >= 100).length} |`);
}
P('');

// ── (3b) KINDS AND CEILINGS ──
P('## (3b) Kinds and ceilings over the 720 (tool: staple-measure.mjs, section 3b)');
P('');
P('Kinds: a starch (the record names grain or mill), an animal food (livestock, fish or game named), plants (gardens on workable ground, or foraging on forest, riverside or coastal land or foraging areas). Bought kinds count only where `hasTradeRouteConnection(route)`. Expected: thorp 1, hamlet 2, village 3, town and above 3 with a starch farmed or bought.');
P('');
P('| tier | births | meet, own land only | meet, own + bought | meet, own + bought + herds the writer misses | meet, own + bought, field row on workable ground as starch | median kinds own | starch own | animal own | plants own | bought any kind |');
P('|---|---|---|---|---|---|---|---|---|---|---|');
for (const t of TIERS) {
  const L = rows.filter((r) => r.tier === t);
  const own = L.filter((r) => meets(r, ownKinds(r))).length;
  const both = L.filter((r) => meets(r, new Set([...ownKinds(r), ...boughtKinds(r)]))).length;
  const wide = L.filter((r) => meets(r, new Set([...ownKinds(r, true), ...boughtKinds(r)]))).length;
  const fld = L.filter((r) => meets(r, new Set([...ownKinds(r, false, true), ...boughtKinds(r)]))).length;
  P(`| ${t} | ${L.length} | ${own} | ${both} | ${wide} | ${fld} | ${median(L.map((r) => ownKinds(r).size))} | ${L.filter((r) => ownKinds(r).has('starch')).length} | ${L.filter((r) => ownKinds(r).has('animal')).length} | ${L.filter((r) => ownKinds(r).has('plants')).length} | ${L.filter((r) => boughtKinds(r).size).length} |`);
}
P('');
P('| tier | group | births | bands today | median grown % | median gap % | median stores (months) |');
P('|---|---|---|---|---|---|---|');
for (const t of TIERS) {
  for (const g of ['starch', 'wild-within', 'wild-above', 'none']) {
    const L = rows.filter((r) => r.tier === t && groupOf(r) === g);
    if (!L.length) continue;
    P(`| ${t} | ${g} | ${L.length} | ${bandCount(L)} | ${median(L.map((r) => r.food.record?.grownPct ?? 0))} | ${median(L.map((r) => r.food.record?.gapPct ?? 0))} | ${median(L.map((r) => r.food.storageMonths ?? 0))} |`);
  }
}
P('');
P('| tier | meets kinds (own + bought): bands | misses kinds (own + bought): bands |');
P('|---|---|---|');
for (const t of TIERS) {
  const L = rows.filter((r) => r.tier === t);
  const k = (r) => new Set([...ownKinds(r), ...boughtKinds(r)]);
  P(`| ${t} | ${bandCount(L.filter((r) => meets(r, k(r))))} | ${bandCount(L.filter((r) => !meets(r, k(r))))} |`);
}
P('');
P('| tier | wild-above, by main source | of them single-source | of them with a route |');
P('|---|---|---|---|');
for (const t of TIERS) {
  const L = rows.filter((r) => r.tier === t && groupOf(r) === 'wild-above');
  const by = {}; for (const r of L) by[src(r)[0]] = (by[src(r)[0]] || 0) + 1;
  P(`| ${t} | ${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(', ') || '-'} | ${L.filter((r) => src(r).length === 1).length} | ${L.filter((r) => hasTradeRouteConnection(r.route)).length} |`);
}
P('');
P('| tier | kinds short of expected (own + bought): 0 | 1 | 2 | 3 |');
P('|---|---|---|---|---|');
for (const t of TIERS) {
  const L = rows.filter((r) => r.tier === t);
  const short = (r) => { const k = new Set([...ownKinds(r), ...boughtKinds(r)]); return Math.max(0, EXPECT[t] - k.size) + (rank(t) >= 3 && !k.has('starch') && k.size >= 3 ? 1 : 0); };
  P(`| ${t} | ${[0, 1, 2, 3].map((n) => L.filter((r) => short(r) === n).length).join(' | ')} |`);
}
P('');
P('| tier | no starch named, own | ...and none bought (no grain import, no hinterland share flowing) | ...of those, bands |');
P('|---|---|---|---|');
for (const t of TIERS.slice(3)) {
  const L = rows.filter((r) => r.tier === t && !ownKinds(r).has('starch'));
  const N = L.filter((r) => !boughtKinds(r).has('starch'));
  P(`| ${t} | ${L.length} | ${N.length} | ${bandCount(N)} |`);
}
P('');
P('| fact | births |');
P('|---|---|');
P(`| alpine_pasture or camel_herds available, record names no livestock | ${rows.filter((r) => herdsWide(r) && !src(r).includes('livestock')).length} |`);
P(`| foraging_areas available (read by no food writer today) | ${rows.filter((r) => has(r, 'foraging_areas')).length} |`);
P(`| date_palms or oasis_water available (read by no food writer today) | ${rows.filter((r) => has(r, 'date_palms', 'oasis_water')).length} |`);
P(`| land not workable by the 0.6 figure (mountain, desert without an oasis) | ${rows.filter((r) => !workable(r)).length} |`);
P(`| route connected (road, river, port, crossroads, mountain pass) | ${rows.filter((r) => hasTradeRouteConnection(r.route)).length} |`);
P(`| route isolated or none | ${rows.filter((r) => !hasTradeRouteConnection(r.route)).length} |`);

console.log(out.join('\n'));
