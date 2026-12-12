#!/usr/bin/env node
/**
 * b5-b6.mjs (FLOWS MEASURE 1, B5 the missing middle step and B6 the reasons' words; a reader's tool).
 *   node docs/chair/2026-12-11/eighteenth/flows-measure/tools/b5-b6.mjs <corpus.json>
 * B5. Five steps a raw good passes through to reach a house that needs its worked form (JUDGED, each named below with the
 * house words read on the roster's own names). A town is counted where it makes the raw good (a ground of its record gives
 * it), a house that needs the worked form stands, and no house that works it stands; then whether the raw good is on its
 * export list and the worked good on its import list today (names read by the words given).
 * B6. Every `upstreamNote` the record keeps, tested by the record's own facts: "Needs imported X: no local source" is false
 * where X's own ground (or a substitute ground of X) is in the town's record, available; "Upstream X chain is impaired" is
 * false where no line named is impaired (only vulnerable); the code table's two sentences ("Upstream supply chain impaired:",
 * "Dependent on stressed upstream:") are true by construction (READ: computeActiveChains.js L489-507) and counted apart.
 */
import { readFileSync } from 'node:fs';
import { SUPPLY_CHAIN_NEEDS } from '../../../../../../src/data/goods/chains.js';
import { RESOURCE_DATA } from '../../../../../../src/data/goods/identity.js';
import { resourceKeyForLabel } from '../../../../../../src/domain/resourceSemantics.js';
const towns = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const TABLE = new Map(); for (const n of Object.values(SUPPLY_CHAIN_NEEDS)) for (const c of n.chains) TABLE.set(c.id, c);
const STEPS = [
  { name: 'hides > tanner > leather > cobbler, saddler, leatherworker', raw: (g) => (RESOURCE_DATA[g]?.commodities || []).some((x) => /hide|fur/.test(x)), worker: /tann/i, user: /cobbler|saddler|leatherwork|cordwain|shoemaker/i, rawOut: /hide|fur|pelt/i, workedIn: /leather/i },
  { name: 'grain > grain mill > flour > bakers', raw: (g) => ['grain_fields', 'fertile_floodplain'].includes(g), worker: /^(mill|mills \(|watermill|windmill)/i, user: /baker/i, rawOut: /grain/i, workedIn: /flour|meal/i },
  { name: 'iron ore > smelter > iron > metalworkers, armourers', raw: (g) => g === 'iron_deposits', worker: /smelter|foundry|ironworks/i, user: /metalworker|armou?rer|weaponsmith|blacksmiths \(/i, rawOut: /iron ore/i, workedIn: /refined iron|iron bars|iron and metalwork|^iron$/i },
  { name: 'timber > sawmill > lumber > carpenters, yards, coopers', raw: (g) => ['managed_forest', 'mountain_timber', 'shipbuilding_timber'].includes(g), worker: /sawmill|lumber/i, user: /carpenter|shipyard|boatyard|cooper|joiner/i, rawOut: /timber|wood/i, workedIn: /lumber|plank|milled timber|sawn/i },
  { name: 'wool > weavers > cloth > tailors, dyers, fullers', raw: (g) => (RESOURCE_DATA[g]?.commodities || []).includes('wool'), worker: /weaver|textile/i, user: /tailor|dyer|fuller/i, rawOut: /wool/i, workedIn: /cloth|textile|linen/i },
];
const z = () => Object.fromEntries(TIERS.map((t) => [t, 0]));
const fmt = (o) => `${Object.values(o).reduce((a, b) => a + b, 0)} [${TIERS.map((t) => o[t]).join('/')}]`;
for (const s of STEPS) {
  const n = z(), rawOut = z(), workedIn = z(), both = z(), ex = [];
  for (const t of towns) {
    if (t.look) continue;
    const names = t.institutions.map((i) => i.name).filter((x) => !/^access to/i.test(x));
    if (!t.nearby.filter((g) => !t.depleted.includes(g)).some(s.raw) || !names.some((x) => s.user.test(x)) || names.some((x) => s.worker.test(x))) continue;
    n[t.size]++;
    const ro = t.econ.primaryExports.some((e) => s.rawOut.test(e)), wi = t.econ.primaryImports.some((e) => s.workedIn.test(e));
    if (ro) rawOut[t.size]++; if (wi) workedIn[t.size]++; if (ro && wi) both[t.size]++;
    if (ex.length < 3) ex.push(`${t.seed} (${names.filter((x) => s.user.test(x)).join(', ')}; raw sold ${ro ? 'yes' : 'no'}, worked bought ${wi ? 'yes' : 'no'})`);
  }
  console.log(`B5 ${s.name}: towns ${fmt(n)}; raw on exports ${fmt(rawOut)}; worked on imports ${fmt(workedIn)}; both ${fmt(both)} || ${ex.join(' | ')}`);
}
for (const seed of ['look-city', 'look-thorp']) {
  const t = towns.find((x) => x.seed === seed); const names = t.institutions.map((i) => i.name);
  console.log(`B5 ${seed}:`, STEPS.map((s) => `${s.name.split(' >')[0]}: raw ${t.nearby.some(s.raw) ? 'yes' : 'no'}, user ${names.filter((x) => s.user.test(x)).join('/') || 'none'}, worker ${names.filter((x) => s.worker.test(x)).join('/') || 'none'}`).join(' ; '));
}
// B6
const k = { needs: z(), needsFalse: z(), needsNoImport: z(), weak: z(), weakFalse: z(), code: z() }; const ex6 = { needsFalse: [], weakFalse: [], needsNoImport: [] };
const LABEL = { iron: 'Iron ore', fuel: 'Charcoal and fuel', grain: 'Grain and malt', livestock: 'Raw hides and animal products', textiles: 'Raw cloth', clay: 'Clay and raw materials', food_processing: 'Preserved provisions', smelting: 'Refined iron and metalwork', warehouse_logistics: 'Warehousing and logistics services', cartography: 'Route maps and intelligence', hunting: 'Raw furs and pelts', precious_metals_mining: 'Precious metals and bullion', stone: 'Cut stone and masonry' };
for (const t of towns) {
  if (t.look) continue;
  const avail = new Set(t.nearby.filter((g) => !t.depleted.includes(g)));
  for (const c of t.econ.activeChains) {
    const note = c.upstreamNote; if (!note) continue;
    if (note.startsWith('Needs imported')) {
      k.needs[t.size]++;
      const own = (c.upstreamMissing || []).filter((u) => { const f = TABLE.get(u); const keys = [f?.resource, ...(f?.resourceSubstitutes || [])].filter(Boolean).map(resourceKeyForLabel); return keys.some((x) => x && avail.has(x)); });
      if (own.length) { k.needsFalse[t.size]++; if (ex6.needsFalse.length < 3) ex6.needsFalse.push(`${t.seed}: ${c.chainId} "${note}" beside its own ${own.map((u) => TABLE.get(u).resource).join(', ')}`); }
      const missingLabel = (c.upstreamMissing || []).filter((u) => !t.econ.primaryImports.includes(LABEL[u]));
      if (missingLabel.length) { k.needsNoImport[t.size]++; if (ex6.needsNoImport.length < 3) ex6.needsNoImport.push(`${t.seed}: ${c.chainId} "${note}", import list without ${missingLabel.map((u) => LABEL[u]).join(', ')} (route ${t.route})`); }
    } else if (/^Upstream .* chain is impaired$/.test(note)) {
      k.weak[t.size]++;
      const named = (c.upstreamWeak || []).map((u) => t.econ.activeChains.find((x) => x.chainId === u)).filter(Boolean);
      if (!named.some((u) => u.status === 'impaired')) { k.weakFalse[t.size]++; if (ex6.weakFalse.length < 3) ex6.weakFalse.push(`${t.seed}: ${c.chainId} "${note}" over ${named.map((u) => `${u.chainId} ${u.status}`).join(', ')}`); }
    } else k.code[t.size]++;
  }
}
console.log(`B6 "Needs imported": ${fmt(k.needs)}, false beside the town's own source ${fmt(k.needsFalse)}, import label not on the list ${fmt(k.needsNoImport)} || ${ex6.needsFalse.join(' | ')} || ${ex6.needsNoImport.join(' | ')}`);
console.log(`B6 "Upstream X chain is impaired": ${fmt(k.weak)}, false (no named line impaired) ${fmt(k.weakFalse)} || ${ex6.weakFalse.join(' | ')}`);
console.log(`B6 code-table sentences (true by construction): ${fmt(k.code)}`);
