/**
 * Step 7: cascadePass
 *
 * Boosts chain-adjacent institutions after subsumption. Handles airship
 * overrides and re-runs subsumption on the expanded list.
 *
 * Cascade pass for the settlement generation pipeline.
 */

import { registerStep } from '../pipeline.js';
import { applyCascadeInstitutions } from '../cascadeGenerator.js'; import { stapleOfLand } from '../foodLand.js'; // U5's third cut (STAPLE BUILD 6), on the same line
import { applySubsumption } from './subsumptionPass.js';
import { collapseUpgradeChains, settlementDensity, settledStressTypes, shipFreeDesc, stapleWithholdsRow } from './assembleInstitutions.js'; import { stapleWithheldCause } from '../stapleOf.js'; // STAPLE BUILD 7: on the same line
import { drawInstitutionDesc } from './institutionDescDraw.js';
import { birthFactsOf } from '../../domain/facts/factsOf.js';
import { recordTrace } from '../../domain/trace.js';
import {
  nativeSemanticName,
  nativeSemanticResourceKeys,
} from '../../domain/content/customContentSemanticAuthority.js';

function instId(name) {
  return `institution.${String(name).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase()}`;
}

registerStep('cascadePass', {
  deps: ['subsumptionPass', 'buildGenerationContext'],
  reads: ['categoryToggles', 'culturalIdentity', 'effectiveConfig', 'generationContext', 'goodsToggles', 'institutionToggles', 'institutions', 'nearbyResources', 'neighbourProfile', 'population', 'terrainType', 'tier', 'tradeRoute'], // ctx keys this step consumes that another step produces (A+ generators.3 data-flow contract)
  provides: [],
  mutates: ['institutions'], scratch: ['_stapleWithheld'], // re-rolls/adds catalog entries on the roster in place (A+ P1.7); U5's third cut: a row the staple withholds after the cascade's draw joins the rows kept as drawn
  phase: 'institutions',
}, (ctx, rng) => {
  // terrainType comes from resolveConfig — the cascade re-rolls catalog
  // entries, so it must honour the same geography gates as assemble.
  const {
    institutions,
    tier,
    tradeRoute,
    terrainType,
    institutionToggles,
    generationContext,
    population,
  } = ctx;
  const { worldLaw } = generationContext;

  const cascadeAdditions = applyCascadeInstitutions(ctx._stapleWithheld?.length ? [...institutions, ...ctx._stapleWithheld] : institutions, tier, { // STAPLE BUILD 6: the cascade reads a row the staple withheld as it was drawn, so it rolls no second chance on it and no later draw moves
    tradeRoute,
    terrainType,
    institutionToggles,
    worldLaw,
    population: typeof population === 'number' ? population : null,
    // THE ONE DENSITY FACTOR (RUNG1B-F6): the settlement's own, read as assembleInstitutions reads it.
    density: settlementDensity(ctx),
    // B1(i) (RULING-R24, R24b): the native nearby resources the draw reads, so the cascade asks the land as the draw does.
    nearbyResources: nativeSemanticResourceKeys(ctx.effectiveConfig || {}, ctx.nearbyResources), stapleWithholds: (name) => stapleWithholdsRow(ctx._seed, stapleOfLand(tier, institutions, ctx.effectiveConfig || {}, tradeRoute, 0, undefined, ctx.culturalIdentity?.sourceKeys).mix, name), onStapleWithheld: (row) => { (ctx._stapleWithheld ||= []).push(row); const cause = stapleWithheldCause(tier, stapleOfLand(tier, institutions, ctx.effectiveConfig || {}, tradeRoute, 0, undefined, ctx.culturalIdentity?.sourceKeys)); if (cause) recordTrace(ctx, { targetType: 'institution', targetId: instId(row.name), step: 'cascadePass', result: 'withheld', causes: [cause] }); }, // U5's third cut (STAPLE BUILD 6, N-21 point 4): the staple asked as the roster step asks it; STAPLE BUILD 7 (N-25 point 3 (d)): the row the cascade withholds leaves its line, as the roster step's does
  });
  if (cascadeAdditions.length > 0) {
    // A-11 (chair ruling, round 3, 3b): an added row takes its ship-free text inland.
    if (worldLaw.portKind === 'none') for (const add of cascadeAdditions) add.desc = shipFreeDesc(add, tier, ctx._seed);
    institutions.push(...cascadeAdditions);

    // Tier 2.1 — emit a trace per cascade addition. Cascade additions
    // are chain-adjacent institutions: "you got a smelter, so you also
    // got a charcoal burner." The cause is the existence of whichever
    // institution triggered the chain — we surface that as a coarse
    // "supply chain demand" cause rather than the specific trigger,
    // because the cascade rules in cascadeGenerator don't currently
    // surface which one fired.
    for (const add of cascadeAdditions) {
      recordTrace(ctx, {
        targetType: 'institution',
        targetId:   instId(add.name),
        step:       'cascadePass',
        result:     'cascaded',
        causes: [
          { source: 'supplyChainCascade',
            effect: 'added',
            reason: `"${add.name}" was pulled in by the cascade pass: a chain-adjacent institution already on the roster created demand for this one.` },
        ],
        downstreamEffects: Array.isArray(add.tags)
          ? add.tags.slice(0, 3).map(t => ({ target: `tag.${t}`, effect: 'reinforced' }))
          : [],
      });
    }

    // Re-run subsumption on the expanded list — emit "subsumed_after_cascade"
    // traces for anything the post-cascade dedup removes. MUST go through the
    // shared guarded matcher: the rules table is only safe under exact lesser
    // matching, self-exclusion, and required/forced/custom protection.
    applySubsumption(institutions, ctx, { step: 'cascadePass', result: 'subsumed_after_cascade' });

    // The cascade must also obey the UPGRADE_CHAINS ladder assembly already
    // collapsed — the cascade tables are chain-adjacency, not scale-aware, so
    // without this a cascade routinely re-adds the LESSER member of a ladder
    // (a city listing both "Town hall" and "City hall"). Runs BEFORE the
    // airship override below: the docks/warehouse pair in the ladder must not
    // eat the override's aerial docks.
    for (const removedName of collapseUpgradeChains(institutions)) {
      recordTrace(ctx, {
        targetType: 'institution',
        targetId:   instId(removedName),
        step:       'cascadePass',
        result:     'upgrade_collapsed_after_cascade',
        causes: [
          { source: 'supplyChainCascade', effect: 'collapsed',
            reason: `Cascade-added "${removedName}" sits below an upgraded form already on the roster; the larger institution covers it.` },
        ],
      });
    }
  }

  // Airship override: if airship docking exists, maritime institutions are
  // permitted regardless of trade route. Airship docking is rolled in main
  // generation — independent of whether the cascade added anything — so this
  // must NOT sit inside the cascade-additions guard. Docks and the harbour
  // master's office are complementary infrastructure, not a scale ladder; no
  // subsumption rule may collapse one into the other.
  const hasAirship = institutions.some(i =>
    worldLaw.allowsInstitution(i)
    && nativeSemanticName(i).toLowerCase().includes('airship')
  );
  if (hasAirship && tradeRoute !== 'port' && tradeRoute !== 'river') {
    const MARITIME_INSTS = [
      { category: 'Economy', name: 'Docks/port facilities',
        desc: 'Airship-era dock facilities handling both aerial and surface freight.',
        tags: ['port','trade'], priorityCategory: 'economy', baseChance: 0.75 },
      { category: 'Economy', name: "Harbour master's office",
        desc: 'Regulates airship traffic, assigns mooring berths, collects anchorage fees.', // TAIL-DEFECON-3 (#16403, X9 11882): added only off the water (no port, no river): it regulates no port
        tags: ['law_enforcement','port'], priorityCategory: 'military', baseChance: 0.65 },
    ];
    const existingNames = new Set(
      institutions.map(nativeSemanticName).filter(Boolean),
    );
    MARITIME_INSTS.forEach(inst => {
      if (!worldLaw.allowsInstitution(inst)) return;
      if (!existingNames.has(inst.name) && rng.chance(inst.baseChance)) {
        institutions.push({ ...inst, source: 'generated' });
        // Trace the airship-triggered maritime additions.
        recordTrace(ctx, {
          targetType: 'institution',
          targetId:   instId(inst.name),
          step:       'cascadePass',
          result:     'airship_triggered',
          causes: [
            { source: 'institution.airship', effect: 'enables maritime',
              reason: `Airship docking is on the roster, so "${inst.name}" is permitted even without a port/river trade route.` },
          ],
        });
      }
    });
  }

  // W2-FIX-DATA-4 item 3 (REVIEW-W2-FIX-DATA F2; REVIEW-W2A-3 #502): A ROW THE CASCADE ADDS MEETS THE DECLARED DRAW.
  // The cascade's rows kept their catalogue text and never met the description draw's resolution, so a line the
  // record makes false printed as written: a customs house "via the port" in a road town with no docks, a river
  // boatyard's "river craft" in a coastal port with no river. Each addition still on the roster is resolved here,
  // at the step's end (after the airship override, which can add docks), through the same resolution the
  // assembler's rows take (`institutionDescDraw.js`): over a pool of one text the hash pick is that text, a refused
  // line takes its declared twin where the record admits it, else it stays. Draw-free: no rng is read.
  if (cascadeAdditions.length > 0) {
    let held = null;
    const facts = () => (held ??= birthFactsOf({ institutions, config: { ...(ctx.config || {}), stressTypes: settledStressTypes(ctx.effectiveConfig || {}, ctx.config || {}) }, tier }, worldLaw));
    for (const add of cascadeAdditions) {
      if (!institutions.includes(add) || typeof add.desc !== 'string') continue;
      add.desc = drawInstitutionDesc([add.desc], `${ctx._seed}:${add.name}`, facts, `${tier}|${add.category}|${add.name}`) ?? add.desc;
    }
  }

  return {};
});
