#!/usr/bin/env node
/**
 * u1-reader-720.mjs (STAPLE BUILD 1, unit U1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u1-reader-720.mjs <staple-dump.jsonl>
 *
 * Applies the built reader `stapleOf` to the 720 food facts STAPLE MEASURE 1's staple-dump.mjs writes, and prints the
 * reader's need, substitute, mix and kinds by tier, beside the measure's own figures (REPORT.md (2), (3), (3b)).
 */
import { readFileSync } from 'node:fs';
import { TERRAIN_DATA } from '../../../../../../src/data/geographyData.js';
import { hasTradeRouteConnection } from '../../../../../../src/domain/tradeRouteSemantics.js';
import { grownShareOf, hinterlandShareOf } from '../../../../../../src/generators/economy/foodBaseNumbers.js';
import { stapleOf } from '../../../../../../src/generators/stapleOf.js';

const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const read = (r) => stapleOf({
  tier: r.tier,
  foodSources: r.food.record?.foodSources ?? [],
  grownShareOfNeed: (1 - hinterlandShareOf(r.tier)) * grownShareOf(r.food.effectiveAgriculture),
  land: { terrain: r.terrain, agricultureCapacity: TERRAIN_DATA[r.terrain]?.agricultureCapacity ?? 1, available: r.available },
  culture: { key: r.cultureKey, sourceKeys: r.cultureSources },
  routeConnected: hasTradeRouteConnection(r.route),
  imports: r.imports,
  normalImportPct: r.food.record?.normalImportPct ?? 0,
  roster: r.houses.map((h) => h.name),
});
const out = [];
out.push('| tier | births | need farmed | need bought | need substitute (fish / livestock / game) | some rice | mostly rice | some maize | bread 0 | short 0 / 1 / 2 / 3 | lean |');
out.push('|---|---|---|---|---|---|---|---|---|---|---|');
const all = { n: 0, sub: 0, rice: 0, mrice: 0, maize: 0 };
for (const t of TIERS) {
  const L = rows.filter((r) => r.tier === t).map((r) => ({ r, s: read(r) }));
  const c = (f) => L.filter(f).length;
  const sub = L.filter((x) => x.s.need === 'substitute');
  const by = (k) => sub.filter((x) => x.s.substitute === k).length;
  all.n += L.length; all.sub += sub.length; all.rice += c((x) => x.s.mix.rice > 0); all.mrice += c((x) => x.s.mix.rice >= 0.5); all.maize += c((x) => x.s.mix.maize > 0);
  out.push(`| ${t} | ${L.length} | ${c((x) => x.s.need === 'farmed')} | ${c((x) => x.s.need === 'bought')} | ${sub.length} (${by('fish')} / ${by('livestock')} / ${by('game')}) | ${c((x) => x.s.mix.rice > 0)} | ${c((x) => x.s.mix.rice >= 0.5)} | ${c((x) => x.s.mix.maize > 0)} | ${c((x) => x.s.mix.bread_grain === 0)} | ${[0, 1, 2, 3].map((n) => c((x) => x.s.short === n)).join(' / ')} | ${c((x) => x.s.lean)} |`);
}
out.push(`| all | ${all.n} | | | ${all.sub} | ${all.rice} | ${all.mrice} | ${all.maize} | | | |`);
console.log(out.join('\n'));
