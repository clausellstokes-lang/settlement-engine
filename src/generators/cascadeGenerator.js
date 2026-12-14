// cascadeGenerator.js — Supply chain cascade pass
// Gives chain-adjacent institutions a boosted second chance after main generation.
// Shared cascade helpers for the settlement generation pipeline.

import { random as _rng } from '../kernel/rngContext.js';
import { institutionalCatalog, institutionRowGuardsPass } from '../data/institutionalCatalog.js';
import { densityFactor, isDensityExempt, scaleChance } from '../data/institutionBudget.js';
import { institutionToggleFor } from './institutionToggleReader.js';
import { SUPPLY_CHAIN_NEEDS } from '../data/goods/chains.js';
import { landWithholdsHouse } from '../domain/landWithholding.js'; import { depositWithholdsHouse } from '../domain/supply/depositWithholding.js'; // ENGINE STEP 1 unit 2: the deposits (E-115 point 3 (g)), on the same line
import {
  nativeSemanticName,
} from '../domain/content/customContentSemanticAuthority.js';

// The grouping ("shelf") keys the cascade walks, in iteration order. Order is
// behaviourally significant — it is the order cascade candidates are evaluated
// under the rng sequence and the per-tier cap — so it is a fixed list, NOT
// derived/sorted. 'Essential' is reserved: no catalog tier populates it today,
// so iterating it is a no-op (a documented superset of the live groupings).
// categoryGovernance.test.js pins that every live catalog grouping is reachable
// through this list. See src/data/categoryVocabulary.js for the axis model.
export const CASCADE_GROUPING_ORDER = Object.freeze([
  'Essential', 'Economy', 'Crafts', 'Religious', 'Government',
  'Infrastructure', 'Defense', 'Magic', 'Adventuring', 'Criminal', 'Entertainment', 'Exotic',
]);

// ══ Supply Chain Cascade Pass ════════════════════════════════════════════════
// Builds institution-to-institution adjacency from supply chain data, then
// gives chain-neighbouring institutions a boosted second chance to appear.

function _buildCascadeMap() {
  const map = {};
  const mk  = n => n.toLowerCase().slice(0, 16);
  Object.values(SUPPLY_CHAIN_NEEDS).forEach(need => {
    need.chains.forEach(chain => {
      const procs = chain.processingInstitutions || [];
      if (procs.length < 2) return;
      procs.forEach((proc, idx) => {
        const key = mk(proc);
        if (!map[key]) map[key] = { up: [], down: [] };
        for (let d = 1; d <= 2 && idx + d < procs.length; d++) {
          const nk = mk(procs[idx + d]);
          if (!map[key].down.find(x => x.mk === nk))
            map[key].down.push({ mk: nk, dist: d });
        }
        for (let u = 1; u <= 2 && idx - u >= 0; u++) {
          const nk = mk(procs[idx - u]);
          if (!map[key].up.find(x => x.mk === nk))
            map[key].up.push({ mk: nk, dist: u });
        }
      });
    });
  });
  return map;
}

// Memoised — cascade map is static after module load
let _cachedCascadeMap = null;
function getCascadeMap() {
  if (!_cachedCascadeMap) _cachedCascadeMap = _buildCascadeMap();
  return _cachedCascadeMap;
}

function _cascadeBoost(dir, dist) {
  // Upstream demand pull slightly stronger than downstream supply push
  if (dir === 'up')   return dist === 1 ? 1.55 : 1.20;
  if (dir === 'down') return dist === 1 ? 1.40 : 1.15;
  return 1.0;
}

function applyCascadeInstitutions(institutions, tier, opts = {}) {
  // tradeRoute/terrainType gate cascade candidates exactly like the assemble
  // path. When a caller omits them (headless/unit use) the gates are
  // permissive — there is no settlement geography to violate.
  const {
    tradeRoute = null,
    terrainType = null,
    institutionToggles = null,
    worldLaw = null,
    population = null,
    density: settlementFactor = null,
    nearbyResources = null, stapleWithholds = null, onStapleWithheld = null, // U5's third cut (STAPLE BUILD 6, N-21 point 4): does the staple withhold a drawn row, and where a withheld row is kept as drawn
  } = opts;
  const TIER_ORD  = ['thorp','hamlet','village','town','city','metropolis'];
  const tierIdx   = TIER_ORD.indexOf(tier);
  // Same exclusion semantics as assembleInstitutions' toggle sweep (cascade
  // candidates are never required/forced, so only the exclude side applies).
  const toggleExcluded = (name, cat, catalogTier) => {
    if (!institutionToggles) return false;
    // Two tier candidates here, not one: this pass reads the rolled tier AND the catalog
    // tier it drew the entry from. The ladder is the reader's; the candidate list is ours.
    const toggle = institutionToggleFor(institutionToggles, [tier, catalogTier], cat, name);
    if (!toggle) return false;
    return toggle.forceExclude === true || toggle.allow === false;
  };
  const mk        = n => n.toLowerCase().slice(0, 16);
  const cascadeMap = getCascadeMap();
  // THE INSTITUTION BUDGET (X-46 car 3): the same density factor assembleInstitutions applies,
  // read once before the first draw: the pipeline hands the settlement's own factor in
  // (`settlementDensity`, RUNG1B-F6); a headless call reads the bare curve. 1 with no population.
  const density = typeof settlementFactor === 'number' ? settlementFactor : densityFactor(tier, population);

  // What's already present (match keys)
  const nativeNames = institutions
    .map(nativeSemanticName)
    .filter(Boolean);
  const existingMKs = new Set(nativeNames.map(mk));
  // Exact names + exclusive groups already seated on the roster — the
  // cascade may only re-roll institutions the settlement could still
  // legally generate.
  const existingNames = new Set(nativeNames);
  const takenGroups = new Set(
    institutions
      .filter(institution => nativeSemanticName(institution))
      .map(institution => institution.exclusiveGroup)
      .filter(Boolean),
  );

  // Collect max boost per target match-key
  const boosts = {};
  institutions.forEach(inst => {
    const semanticName = nativeSemanticName(inst);
    if (!semanticName) return;
    const entry = cascadeMap[mk(semanticName)];
    if (!entry) return;
    [
      ...entry.up.map(n  => ({ ...n, dir: 'up'   })),
      ...entry.down.map(n => ({ ...n, dir: 'down' })),
    ].forEach(({ mk: targetMK, dist, dir }) => {
      if (existingMKs.has(targetMK)) return;
      const w = _cascadeBoost(dir, dist);
      if (w > (boosts[targetMK] || 1.0)) boosts[targetMK] = w;
    });
  });

  if (!Object.keys(boosts).length) return [];

  const CATS = CASCADE_GROUPING_ORDER;

  const added = [];
  // B1(i) (RULING-R24, R24b): a house the land withholds is drawn as before and then not taken; it still fills its slot
  // under the cap and is marked rolled, so every later candidate meets the same draw it met before.
  let taken = 0;
  // Tier-appropriate cap on total cascade additions
  // Prevents cascade from overwhelming naturally-generated institutions
  const CASCADE_CAPS = {
    thorp: 1, hamlet: 3, village: 6, town: 9, city: 11, metropolis: 13,
  };
  const cascadeCap = CASCADE_CAPS[tier] || 8;

  // Only cascade into institutions from the settlement's OWN tier. Until 2026-09-30 this read
  // the tier below as well, because a city block lacked most town trades; the urban band made
  // every tier block complete (ODQ §934.86), so the tier below holds only lesser scale rungs,
  // ceiling-bound families and (village -> town) a different kind. Reading it leaked them:
  // Warden's Lodge in 26 of 200 cities past its declared town ceiling, a town's
  // 'Merchant guilds (3-8)' in 8 cities, a city's Black market in 56 of 200 metropolises.
  const minCascadeTierIdx = tierIdx;

  // Search relevant tiers only
  TIER_ORD.slice(minCascadeTierIdx, tierIdx + 1).forEach(t => {
    const tierCat = institutionalCatalog[t];
    if (!tierCat) return;
    CATS.forEach(cat => {
      const catInsts = tierCat[cat];
      if (!catInsts) return;
      Object.entries(catInsts).forEach(([name, data]) => {
        const nameMK  = mk(name);
        const boost   = boosts[nameMK];
        if (!boost || boost <= 1.0) return;
        if (existingMKs.has(nameMK))  return; // already present
        if (added.some(a => mk(a.name) === nameMK)) return; // already cascade-added

        // Geography/exclusivity gates — same contract as assembleInstitutions:
        // a cascade boost cannot legalise an institution the settlement's
        // trade route, terrain, or exclusive-group seating would have refused.
        if (tradeRoute && data.tradeRouteRequired) {
          const routeOk   = data.tradeRouteRequired.includes(tradeRoute);
          const terrainOk = !!(terrainType && data.terrainAccess?.includes(terrainType));
          if (!routeOk && !terrainOk) return;
        }
        if (tradeRoute && data.forbiddenTradeRoutes?.includes(tradeRoute)) return;
        if (terrainType && data.terrainRequired && !data.terrainRequired.includes(terrainType)) return;
        if (data.exclusiveGroup && takenGroups.has(data.exclusiveGroup)) return;
        if (data.exclusionConditions?.some(ex => existingNames.has(ex)) ) return;
        // minTier floor: a catalog entry can sit in a lower tier's catalog while
        // declaring a higher floor — the cascade must not seat it below that floor.
        if (data.minTier && TIER_ORD.indexOf(data.minTier) > tierIdx) return;
        // The registry's row guards (a stated population floor, a named prerequisite): a
        // second chance cannot seat what the first roll's guards refused.
        if (!institutionRowGuardsPass(t, name, { population, presentNames: existingNames })) return;
        // User toggles: a DM's explicit exclusion survives the cascade — the
        // second-chance roll must not resurrect what the user turned off.
        if (toggleExcluded(name, cat, t)) return;
        // The cascade is a second chance, never a second source of world truth.
        // In pipeline use worldLaw is mandatory; the null fallback preserves
        // permissive direct calls that have no settlement context to evaluate.
        if (worldLaw && !worldLaw.allowsInstitution({
          category: cat,
          name,
          ...data,
        })) return;

        // Catalog probability field is `baseChance` — institutionalCatalog
        // defines no `p` field, so any other read silently yields 0.
        const d            = isDensityExempt(t, name) ? 1 : density;
        const baseChance   = d === 1 ? (data.baseChance || 0) : scaleChance(data.baseChance || 0, d);
        // Cap: cascade gives a second chance but can't guarantee appearances
        // Lower cap means cascades supplement rather than dominate generation
        const cascadeChance = Math.min(baseChance * boost, 0.45);
        if (taken >= cascadeCap) return; // cap reached
        if (_rng() < cascadeChance) {
          taken++;
          const landHolds = landWithholdsHouse({ terrainType, tradeRoute, nearbyResources }, name) || depositWithholdsHouse({ nearbyResources }, name); const stapleHolds = !landHolds && stapleWithholds !== null && stapleWithholds(name); if (stapleHolds && onStapleWithheld) onStapleWithheld({ name, category: cat, tier: t, ...data, required: false, source: 'cascade', cascadeAdded: true, cascadeBoost: boost }); if (landHolds || stapleHolds) { // U5's third cut: a row the staple withholds is withdrawn after its draw, as the land withholds a house, and kept as drawn // ENGINE STEP 1 unit 2: a deposit house with no ground of its own named is withheld after its draw, its place under the cap taken
            existingMKs.add(nameMK);
            existingNames.add(name);
            if (data.exclusiveGroup) takenGroups.add(data.exclusiveGroup);
            return;
          }
          // Carry the full catalog def (desc/tags/priorityCategory/...) like
          // the assemble path does — downstream passes classify by tags, and
          // the subsistence strip treats untagged institutions as trade.
          added.push({
            name, category: cat, tier: t, ...data,
            // The source catalog's `required` is scoped to the tier that declares
            // it; a cascade addition is a probabilistic second chance, never THIS
            // tier's contract (owner-ratified 2026-07-26). Non-roster readers
            // (institution lifecycle, calamity) read the flag straight off the
            // record, so the record must carry the truth — the override sits
            // after `...data` so it wins over the borrowed value.
            required: false,
            source: 'cascade', cascadeAdded: true, cascadeBoost: boost,
          });
          existingMKs.add(nameMK); // prevent re-rolling the same target
          existingNames.add(name);
          if (data.exclusiveGroup) takenGroups.add(data.exclusiveGroup);
        }
      });
    });
  });

  return added;
}
// ═════════════════════════════════════════════════════════════════════════════


export { applyCascadeInstitutions };
