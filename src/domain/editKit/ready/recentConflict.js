/**
 * domain/editKit/ready/recentConflict.js: THE RECENT CONFLICT (QUILLS 2, pool 4): every sentence of the ladder that is true here, and
 * under a crisis that of each crisis in force (power/governanceNarrative.js :: buildGovernanceLabels, `every`).
 */
import { buildGovernanceLabels } from '../../../generators/power/governanceNarrative.js';
import { governanceLabelRosterOf } from '../../../generators/power/governanceLabelRoster.js';
import { boycottReadsRelation } from '../../../generators/factionDynamics.js';
import { getPriorities } from '../../../generators/helpers.js';
import { CRISIS_BODY_SIBLINGS } from '../../../data/powerSiblings.js';
import { factsOf } from '../../facts/factsOf.js';
import { resolveSibling } from '../../facts/drawDeclared.js';
import { asWords, bare } from './six.js';

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, field }) {
  const power = settlement.powerStructure;
  if (!Array.isArray(power?.factions)) return [];
  const config = settlement.config || {};
  const crises = [settlement.stress].flat().filter(Boolean);
  const { sentences = [] } = buildGovernanceLabels(/** @type {any} */ ({
    factions: power.factions, config, priorities: getPriorities(config), tier: settlement.tier, neighbourRelationship: null,
    governingFaction: power.governingName ?? '', stressTypes: config.stressTypes || [], stressEntries: crises, fallbackStressType: config.stressType ?? null,
    seat: power.seat ? { name: power.seat.name ?? null, way: power.seat.way ?? null, schism: crises.find((e) => e.type === 'religious_conversion')?.schism } : null,
    failedFoodSource: settlement.economicState?.foodSecurity?.foodRecord?.failedSource ?? null, every: true,
    ...governanceLabelRosterOf(config, settlement.institutions || [], settlement.economicState),
  }));
  const opts = { facts: () => factsOf(settlement), poolId: 'powerSiblings:CRISIS_BODY_SIBLINGS', surface: 'power', drawKind: /** @type {const} */ ('T') };
  const small = ['thorp', 'hamlet', 'village'].includes(settlement.tier);
  const sentencesOf = (/** @type {unknown} */ text) => String(text ?? '').split(/(?<=[.!?])\s+/).map(bare).filter(Boolean);
  const stands = new Set(sentencesOf(power.recentConflict));
  return asWords(field, /** @type {string[]} */ (sentences).map((said) => String(boycottReadsRelation(said, power.factionRelationships, power.governingName))
    .split(/(?<=[.!?])(\s+)/).map((part) => resolveSibling(part, CRISIS_BODY_SIBLINGS, opts)).join(''))
    // the same conflict told of the government that stood before is no other text; a field's quarrel is a small place's
    .filter((said) => !sentencesOf(said).some((s) => stands.has(s)) && (small || !/\b(?:village|field rotation|two seasons)\b/.test(said))));
}
