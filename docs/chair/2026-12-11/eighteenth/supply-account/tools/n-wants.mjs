// n-wants.mjs (SUPPLY 3, unit N; a measure, it changes nothing under src or tests): old beside new by the wants alone.
// "Old" is the merged tables with each recipe's wants put back as the use [candles, incense] they replaced (K-tables 1's
// rows, by the diff d95705a9df..da24980bda). Run: node docs/chair/2026-12-11/eighteenth/supply-account/tools/n-wants.mjs
const R = new URL('../../../../../../', import.meta.url).href;
const { generateSettlementPipeline } = await import(R + 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import(R + 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await import(R + 'src/store/configSlice.js');
const { censusPlan, configOf } = await import(R + 'tests/components/pageCensusWalk.shared.mjs');
const { supplyTownInputs } = await import(R + 'src/domain/supply/supplyTownInputs.js');
const { supplyAccount, SUPPLY_TABLES } = await import(R + 'src/domain/supply/supplyAccount.js');
const { supplyLaws } = await import(R + 'src/domain/supply/supplyLaws.js');
await loadGenerationLawPayloads();
const oldRecipes = {};
for (const [id, r] of Object.entries(SUPPLY_TABLES.recipes)) {
  if (!r.wants) { oldRecipes[id] = r; continue; }
  const { wants, ...rest } = r;
  oldRecipes[id] = { ...rest, uses: [['candles', 'incense'], ...(r.uses || [])] };
}
const OLD = { ...SUPPLY_TABLES, recipes: oldRecipes };
const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const lawO = new Map(), lawN = new Map(), thingD = new Map(), stO = new Map(), stN = new Map(), impD = new Map(), expD = new Map();
const lensO = new Map(), lensN = new Map(); const tiers = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
let towns = 0, moved = 0; const sameBytes = { yes: 0, no: 0 };
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const { input } = supplyTownInputs(s);
  const aN = supplyAccount(input), aO = supplyAccount(input, OLD);
  towns += 1;
  const lN = supplyLaws(s, aN), lO = supplyLaws(s, aO, OLD);
  const key = (b) => `${b.law}|${b.cls ?? 'BREACH'}|${b.thing}`;
  const cN = new Map(), cO = new Map();
  for (const b of lN) { inc(cN, key(b)); inc(lawN, `${b.law}|${b.cls ?? 'BREACH'}`); }
  for (const b of lO) { inc(cO, key(b)); inc(lawO, `${b.law}|${b.cls ?? 'BREACH'}`); }
  for (const k of new Set([...cN.keys(), ...cO.keys()])) { const d = (cN.get(k) || 0) - (cO.get(k) || 0); if (d) inc(thingD, k, d); }
  for (const h of Object.values(aN.houses)) inc(stN, h.state);
  for (const h of Object.values(aO.houses)) inc(stO, h.state);
  const iN = new Set(aN.imports.map((i) => i.good)), iO = new Set(aO.imports.map((i) => i.good));
  for (const g of iN) if (!iO.has(g)) inc(impD, `+${g}|${input.tier}`);
  for (const g of iO) if (!iN.has(g)) inc(impD, `-${g}|${input.tier}`);
  const eN = new Set(aN.exports.map((i) => i.good)), eO = new Set(aO.exports.map((i) => i.good));
  for (const g of eN) if (!eO.has(g)) inc(expD, `+${g}`);
  for (const g of eO) if (!eN.has(g)) inc(expD, `-${g}`);
  if (!lensO.has(input.tier)) { lensO.set(input.tier, []); lensN.set(input.tier, []); }
  lensO.get(input.tier).push(aO.imports.length); lensN.get(input.tier).push(aN.imports.length);
  if (iN.size !== iO.size || [...iN].some((g) => !iO.has(g)) || eN.size !== eO.size || [...eN].some((g) => !eO.has(g))) moved += 1;
}
const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : 0; };
console.log(`towns ${towns}; towns whose lists moved ${moved}`);
console.log('LAW|CLASS old new'); for (const k of [...new Set([...lawO.keys(), ...lawN.keys()])].sort()) if ((lawO.get(k) || 0) !== (lawN.get(k) || 0)) console.log(k, lawO.get(k) || 0, lawN.get(k) || 0);
console.log('LAW|CLASS|THING delta'); for (const [k, d] of [...thingD].sort()) console.log(k, d);
console.log('STATES old', JSON.stringify([...stO].sort()), 'new', JSON.stringify([...stN].sort()));
console.log('IMPORTS delta (good|tier towns)'); for (const [k, d] of [...impD].sort()) console.log(k, d);
console.log('EXPORTS delta'); for (const [k, d] of [...expD].sort()) console.log(k, d);
console.log('IMPORT MEDIANS old/new'); for (const t of tiers) if (lensO.has(t)) console.log(t, median(lensO.get(t)), median(lensN.get(t)));
