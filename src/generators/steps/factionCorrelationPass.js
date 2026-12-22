/**
 * Step 12: factionCorrelationPass
 *
 * Faction-institution correlation feedback loop. A dominant non-governing
 * faction can pull one signature institution onto the roster; the pull is
 * followed by the SAME subsumption + upgrade-ladder collapse the cascade
 * pass applies, so a faction can never seat a lesser alongside its greater.
 * Also runs the arcane institution strip for no-magic worlds.
 *
 * Ordering note (Wave 4b): this pass genuinely needs powerStructure (faction
 * powers derive from the economy via generatePower), so it cannot run before
 * generateEconomy. Instead it records whether it changed the roster
 * (_rosterChangedAfterEconomy); economyReconcilePass then re-derives the
 * economy/services/spatial from the FINAL roster so faction-pulled
 * institutions join chains, income, and services. The next bounded power
 * reconcile refreshes economy-dependent power projections from the original
 * power intent; it never calls this institution-producing pass again. Demand
 * imports moved to economyReconcilePass for the same reason.
 */

import { registerStep } from '../pipeline.js';
import { deriveFactionBoosts, applyFactionInstitutionBoosts } from '../factionCorrelation.js';
import { settlementDensity } from './assembleInstitutions.js';
import { cullPlanarWithoutCircle } from '../isolationGenerator.js';
import { applySubsumption } from './subsumptionPass.js';
import { collapseUpgradeChains } from './assembleInstitutions.js';
import { recordTrace } from '../../domain/trace.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
// Shared phrases hoisted once (train EM-T16's worker buy-back, judgment 214c): each is spelled here and referenced below; every emitted value is byte-identical.
const FACTIONCORRELATIONPASS = 'factionCorrelationPass';


function instId(name) {
  return `institution.${String(name).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase()}`;
}

// The step's OWN NAME stays spelled here as a literal, never hoisted to the const above:
// tests/helpers/generationForkCensus.js :: declaredSymbols counts a step declaration by
// the form /^[ \t]*registerStep[ \t]*\([ \t]*['\"`]/ and reads the name back from the RAW
// source between those quotes, so a bound identifier here resolves to no declaration at all
// (CI run 35826251599: 20 of 22).
registerStep('factionCorrelationPass', {
  deps: ['neighbourFactions', 'generateEconomy', 'buildGenerationContext'],
  reads: ['categoryToggles', 'effectiveConfig', 'generationContext', 'goodsToggles', 'institutionToggles', 'institutions', 'nearbyResources', 'neighbourProfile', 'population', 'powerStructure', 'tier', 'tradeRoute'], // ctx keys this step consumes that another step produces (A+ generators.3 data-flow contract)
  provides: [],
  mutates: ['institutions'],                 // re-correlates roster vs factions in place (A+ P1.7)
  scratch: ['_rosterChangedAfterEconomy'],   // internal flag for downstream steps
  phase: 'power',
}, (ctx) => {
  const {
    institutions, tier, effectiveConfig,
    institutionToggles, categoryToggles,
    powerStructure, generationContext, population,
  } = ctx;
  const { worldLaw } = generationContext;

  // Snapshot so economyReconcilePass knows whether the economy (computed at
  // step 9 from the pre-pull roster) must be re-derived.
  const beforeRoster = institutions.map(i => i.name);

  // Faction-institution correlation loop
  const factionBoosts = deriveFactionBoosts(powerStructure?.factions || [], tier, { seatIsAPower: ruledByTheGrid(effectiveConfig) });
  if (factionBoosts.length > 0) {
    const boostCandidates = applyFactionInstitutionBoosts(
      factionBoosts, institutions, tier, effectiveConfig,
      institutionToggles, categoryToggles,
      typeof population === 'number' ? population : null,
      // THE ONE DENSITY FACTOR (RUNG1B-F6): the settlement's own, read as assembleInstitutions reads it.
      settlementDensity(ctx),
    );
    // Faction pressure may raise an eligible institution's odds; it cannot
    // manufacture a function the world's resolved laws prohibit.
    const boostAdditions = boostCandidates.filter(
      institution => worldLaw.allowsInstitution(institution),
    );
    if (boostAdditions.length > 0) {
      institutions.push(...boostAdditions);
      // Tier 2.1 — trace each faction-boost addition. The cause is the
      // dominant faction that pulled the institution into existence.
      // Powers the "why is this institution here?" answer when the
      // root cause is a sociopolitical fit rather than a base roll.
      for (const add of /** @type {Array<any>} */ (boostAdditions)) {
        const triggerFaction = add.boostedBy || add.factionTrigger ||
          add.factionSource ||
          (factionBoosts[0]?.factionName || 'A dominant power'); // F11: it opens the trace reason
        recordTrace(ctx, {
          targetType: 'institution',
          targetId:   instId(add.name),
          step:       FACTIONCORRELATIONPASS,
          result:     'faction_pulled',
          causes: [
            { source: `faction.${String(triggerFaction).toLowerCase().replace(/\s+/g, '_')}`,
              effect: 'pulled in',
              reason: `${triggerFaction} had enough power + the right archetype to demand "${add.name}" as an institutional ally.` },
          ],
        });
      }

      // Re-run subsumption on the expanded list — a faction pull must obey
      // the same redundancy rules as every other addition path (a faction
      // pulling "Mages' guild" absorbs an existing "Wizard's tower"; a pulled
      // lesser is absorbed by an existing greater). MUST go through the
      // shared guarded matcher.
      applySubsumption(institutions, ctx, {
        step: FACTIONCORRELATIONPASS, result: 'subsumed_after_faction_pull',
      });

      // A faction pull can seat a planar institution on a roster with no
      // teleportation circle — re-apply the same prerequisite cull
      // isolationPass ran.
      for (const removedName of cullPlanarWithoutCircle(institutions)) {
        recordTrace(ctx, {
          targetType: 'institution',
          targetId:   instId(removedName),
          step:       FACTIONCORRELATIONPASS,
          result:     'requires_teleportation_circle',
          causes: [
            { source: instId('Teleportation circle'), effect: 'missing prerequisite',
              reason: `"${removedName}" trades with other planes through a permanent teleportation circle. No circle exists here, so the institution cannot operate.` },
          ],
        });
      }

      // ...and the UPGRADE_CHAINS ladder the assembly + cascade already
      // collapsed — without this a pull can re-list a lesser scale tier.
      for (const removedName of collapseUpgradeChains(institutions)) {
        recordTrace(ctx, {
          targetType: 'institution',
          targetId:   instId(removedName),
          step:       FACTIONCORRELATIONPASS,
          result:     'upgrade_collapsed_after_faction_pull',
          causes: [
            { source: 'factionInstitutionBoost', effect: 'collapsed',
              reason: `"${removedName}" sits below an upgraded form already on the roster; the larger institution covers it.` },
          ],
        });
      }
    }
  }

  // Final institution safety-net. This closes every later addition path
  // (including priority-zero worlds, which the old `magicExists === false`
  // strip missed) against the same law assembly and cascade already used.
  const beforeStrip = new Set(institutions.map(i => i.name));
  for (let index = institutions.length - 1; index >= 0; index -= 1) {
    if (!worldLaw.allowsInstitution(institutions[index])) {
      institutions.splice(index, 1);
    }
  }
  const afterStrip = new Set(institutions.map(i => i.name));
  for (const name of beforeStrip) {
    if (!afterStrip.has(name)) {
      recordTrace(ctx, {
        targetType: 'institution',
        targetId:   instId(name),
        step:       FACTIONCORRELATIONPASS,
        result:     'world_law_stripped',
        causes: [
          { source: 'world.generationLaw', effect: 'removed',
            reason: `"${name}" is not permitted by this world's resolved laws or generated-content boundaries.` },
        ],
      });
    }
  }

  const afterRoster = institutions.map(i => i.name);
  const rosterChanged = beforeRoster.length !== afterRoster.length
    || beforeRoster.some((n, i) => n !== afterRoster[i]);

  return { _rosterChangedAfterEconomy: rosterChanged };
});
