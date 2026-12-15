// ENGINE STEP 11, unit 2 (N-29 point 7 (d) to (f)): THE FIVE PRODUCERS, A MEASURE FOR THE CHAIR'S TABLE. Changes nothing
// under src or tests. The 720 births of the corpus `r2` (as `u7-lent-writers.mjs`), born by the tip. For every export
// entry of the five goods ("Alchemical reagents", "Planar trade access", "Rare texts", "Precious metals", "Raw
// gemstones"; any trailing mark), a PRODUCER per keyed good (the kernel's `buildProducers`):
//   - THE WRITERS: each house of the town that ALONE makes the writer write the entry (the town's own
//     `deriveExportsFromChains` rebuilt from its record with that one house as the whole roster; a service entry: every
//     house its service map row matches), so "one of several" is named house by house;
//   - THE HOUSE'S OWN CHAINS: every chain of the chain table (`SUPPLY_CHAIN_NEEDS`) whose processing patterns (its
//     by-resource variants included) match the house, with whether it stands in the town's `activeChains` with that
//     house matched, and if not, why (tier, resource, the magic dial, no processor);
//   - THE KERNEL TODAY: `countProducingChains` at the tip (keyed) and at `292af9ebaa` (the tip before (a2), read loose:
//     the rate the entry held before the goods were keyed), each chain it counts by its house;
//   - THE RULE'S COUNT (N-29 point 7 (d)): today's keyed count, plus one for each writing house whose own chain it does
//     not already count ("once for each such house"); and the count a chain-table datum would give (a chain shared by
//     two writing houses counts once).
// Run from the repository root: node <this file> <tip-tree> <old-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [tree, oldTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const CAC = await at(tree, 'src/generators/computeActiveChains.js');
const { goodsOnlyRefusedChainsMake } = await at(tree, 'src/domain/chainYield.js');
const { SUPPLY_CHAIN_NEEDS } = await at(tree, 'src/data/supplyChainData.js');
const { resourceKeyForLabel } = await at(tree, 'src/domain/resourceSemantics.js');
const KN = await at(tree, 'src/domain/worldPulse/supplyKernel.js');
const KO = await at(oldTree, 'src/domain/worldPulse/supplyKernel.js');
const { normalizeGood } = await at(oldTree, 'src/domain/region/goodsCatalog.js');
const { catalogueGoodsOfEntry } = await at(tree, 'src/domain/supply/listEntryGoods.js');
const { canonExports } = await at(tree, 'src/domain/canonicalAccessors.js');
const { productionRateFor } = await at(tree, 'src/domain/spatial/commodityFlow.js');
const { generateSettlementPipeline } = await at(tree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(tree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(tree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(tree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const FIVE = ['Alchemical reagents', 'Planar trade access', 'Rare texts', 'Precious metals', 'Raw gemstones'];
const MARKS = [' (transit)', ' (taxed by occupation)', ' (naval route only)'];
const peel = (entry) => { let b = String(entry); for (let again = true; again;) { again = false; for (const m of MARKS) if (b.endsWith(m)) { b = b.slice(0, -m.length); again = true; } } return b; };
const lower = (list) => new Set((list || []).map((e) => peel(e).toLowerCase()));
const nameOf = (i) => String(i?.name || i?.id || '?');
const rate = (n) => productionRateFor({ producingChainCount: n });
const SHIP = (g) => g && g.kind === 'good' && !['food', 'service', 'transport'].includes(String(g.category));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const keyedIds = (v) => (v == null ? [] : catalogueGoodsOfEntry(v).map((g) => g.id));
const countsFor = (c, id) => (c?.outputs || []).some((o) => keyedIds(o).includes(id)) || (!!c?.exportable && keyedIds(c?.resource).includes(id));

// Every chain of the table, with every pattern it can match a house by.
const TABLE = [];
for (const [needKey, need] of Object.entries(SUPPLY_CHAIN_NEEDS)) {
  for (const ch of need.chains) {
    const pats = new Map(); // pattern -> resource variant ('' for the default list)
    for (const p of ch.processingInstitutions || []) pats.set(p, '');
    for (const [rk, list] of Object.entries(ch.processingInstitutionsByResource || {})) for (const p of list) if (!pats.has(p)) pats.set(p, rk);
    TABLE.push({ id: `${needKey}.${ch.id}`, chainId: ch.id, ch, pats });
  }
}
const ownChainsOf = (inst) => TABLE.filter((t) => [...t.pats.keys()].some((p) => CAC.institutionMatchesProcessor(inst, p)))
  .map((t) => ({ ...t, viaPattern: [...t.pats].filter(([p]) => CAC.institutionMatchesProcessor(inst, p)).map(([p, rk]) => (rk ? `${p} (only on ${rk})` : p)) }));

const rows = []; // one per producer
let towns = 0;
for (const row of censusPlan('r2')) {
  if (towns >= limit) break;
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  towns += 1;
  const sid = String(row.seed);
  const eco = s.economicState || {}; const cfg = s.config || {};
  const chains = eco.activeChains || []; const insts = s.institutions || [];
  const nearby = cfg.nearbyResourcesNative || cfg.nearbyResources || [];
  const depleted = cfg.nearbyResourcesNativeDepleted || cfg.nearbyResourcesDepleted || [];
  const stresses = (cfg.stressTypes || []).concat(cfg.intendedStressTypes || []);
  const food = eco.foodSecurity?.foodRecord ?? null;
  const derive = (houses) => lower(CAC.deriveExportsFromChains([], nearby, s.tier, cfg.tradeRouteAccess, stresses, {}, depleted, houses, null, food));
  const svcDefs = CAC.deriveInstitutionalServices(insts);
  const svc = new Set(CAC.deriveServiceExports(svcDefs, goodsOnlyRefusedChainsMake(chains)).map((e) => e.toLowerCase()));
  const presentKeys = new Set(nearby.map((r) => resourceKeyForLabel(r) || r));
  const magic = cfg.magicPriority ?? cfg.magicLevel ?? null;
  for (const entry of canonExports(s) || []) {
    const base = peel(entry);
    if (!FIVE.includes(base)) continue;
    const k = base.toLowerCase();
    let writers; let how;
    if (svc.has(k)) {
      how = 'service';
      writers = insts.filter((i) => CAC.deriveInstitutionalServices([i]).some((d) => d.exportLabel?.toLowerCase() === k));
    } else {
      how = 'resource';
      writers = insts.filter((i) => derive([i]).has(k));
    }
    const goodO = normalizeGood(entry);
    const cO = goodO ? KO.countProducingChains(s, goodO.id) : 0;
    for (const g of catalogueGoodsOfEntry(entry)) {
      if (!SHIP(g)) continue;
      const cN = KN.countProducingChains(s, g.id);
      const counted = chains.filter((c) => countsFor(c, g.id));
      const W = writers.map((h) => {
        const own = ownChainsOf(h).map((t) => {
          const act = chains.find((c) => c.chainId === t.chainId && `${c.needKey}.${c.chainId}` === t.id);
          const matchedHere = !!act && (act.processingInstitutions || []).some((p) => CAC.institutionMatchesProcessor(h, p));
          let why = '';
          if (!matchedHere) {
            const why1 = [];
            if (TIERS.indexOf(s.tier) < TIERS.indexOf(t.ch.minTier || 'thorp')) why1.push(`tier ${s.tier} < ${t.ch.minTier}`);
            const rk = t.ch.resource ? resourceKeyForLabel(t.ch.resource) : null;
            const subs = (t.ch.resourceSubstitutes || []).map(resourceKeyForLabel).filter(Boolean);
            if (rk && !presentKeys.has(rk) && !subs.some((x) => presentKeys.has(x))) why1.push(`no ${rk}${subs.length ? ` (nor ${subs.join(', ')})` : ''}`);
            if (act && !matchedHere) why1.push('active by another house; this house not its processor on the ground in use');
            if (!why1.length) why1.push(act ? 'active' : 'not active (other gate)');
            why = why1.join('; ');
          }
          return { id: t.id, via: t.viaPattern, active: matchedHere, counts: matchedHere && countsFor(act, g.id), why, outputs: act?.outputs || null, label: t.ch.label };
        });
        return { name: nameOf(h), own };
      });
      // The rule's count: today's keyed count plus one per writing house none of whose own active chains is counted.
      const extraHouses = W.filter((w) => !w.own.some((o) => o.counts)).length;
      const rule = cN + extraHouses;
      rows.push({ sid, tier: s.tier, magic, entry, base, gid: g.id, how, cO, cN, counted: counted.map((c) => `${c.chainId} (${(c.processingInstitutions || []).join(', ')})`), W, rule });
    }
  }
}

const L = ['# ENGINE STEP 11, unit 2: the five producers, measured (tool `tools/u8-five-producers.mjs`; nothing changed)', '',
  `The corpus \`r2\`: ${towns} births. Producers (an export entry of the five, per keyed good): ${rows.length}. Tip \`${tree}\`; before keying \`${oldTree}\`.`, ''];
for (const base of FIVE) {
  const R = rows.filter((r) => r.base === base);
  L.push(`## "${base}": ${R.length} producers in ${new Set(R.map((r) => r.sid)).size} towns`, '');
  // writers by set
  const sets = new Map();
  for (const r of R) { const key = r.W.map((w) => w.name).sort().join(' + ') || '(none alone)'; sets.set(key, (sets.get(key) || 0) + 1); }
  L.push('| The writing houses (each alone writes it) | Producers |', '|---|---|', ...[...sets].sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n} |`), '');
  // own chains by house
  const own = new Map();
  for (const r of R) for (const w of r.W) for (const o of w.own) {
    const key = `${w.name} | ${o.id} (${o.label}; by ${o.via.join(', ')}) | ${o.active ? (o.counts ? 'ACTIVE, COUNTS' : `ACTIVE, does not count (outputs ${JSON.stringify(o.outputs)})`) : `not active: ${o.why}`}`;
    own.set(key, (own.get(key) || 0) + 1);
  }
  L.push('| House | Its own chain in the table | In the town | Producers |', '|---|---|---|---|',
    ...[...own].sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n} |`), '');
  const noOwn = R.flatMap((r) => r.W.filter((w) => !w.own.length).map((w) => w.name));
  if (noOwn.length) L.push(`HOUSES WITH NO CHAIN OF THEIR OWN IN THE TABLE: ${[...new Set(noOwn)].join(', ')} (${noOwn.length} producer-houses).`, '');
  // rates
  const rates = new Map();
  for (const r of R) { const key = `${rate(r.cO)} | ${rate(r.cN)} | ${rate(r.rule)}`; rates.set(key, (rates.get(key) || 0) + 1); }
  L.push('| Rate before keying (`292af9ebaa`) | Rate today (keyed) | Rate by the rule | Producers |', '|---|---|---|---|',
    ...[...rates].sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n} |`), '');
  const counted = new Map();
  for (const r of R) for (const c of r.counted) counted.set(c, (counted.get(c) || 0) + 1);
  if (counted.size) L.push(`CHAINS THE KEYED KERNEL COUNTS TODAY: ${[...counted].map(([c, n]) => `${c} ${n}`).join('; ')}.`, '');
  const rise = R.filter((r) => rate(r.rule) > rate(r.cO));
  L.push(`RISES ABOVE BEFORE KEYING (by the rule): ${rise.length}${rise.length ? ':' : '.'}`, '');
  for (const r of rise) L.push(`- ${r.sid} (${r.tier}) "${r.entry}" ${r.gid}: before ${rate(r.cO)}, today ${rate(r.cN)}, by the rule ${rate(r.rule)} (writers ${r.W.map((w) => w.name).join(', ')})`);
  if (rise.length) L.push('');
  L.push('<details><summary>Every producer</summary>', '', '| Town | Tier | Entry | Good | Writers | Count before / today / rule |', '|---|---|---|---|---|---|',
    ...R.map((r) => `| ${r.sid} | ${r.tier} | ${r.entry} | ${r.gid} | ${r.W.map((w) => w.name).join(', ') || '(none alone)'} | ${r.cO} / ${r.cN} / ${r.rule} |`), '', '</details>', '');
}
writeFileSync(out, L.join('\n'));
console.log(`towns ${towns}, producers ${rows.length}`);
