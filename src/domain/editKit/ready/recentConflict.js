/**
 * domain/editKit/ready/recentConflict.js: THE RECENT CONFLICT (QUILLS 2, pool 4), asked of its own writer
 * (power/governanceNarrative.js :: buildGovernanceLabels): the ladder says one sentence, the first whose cause stands, so a cause it
 * has spoken of is passed over and it is asked again; every sentence it says rests on a cause that does stand here. After them the
 * house's own lines (data/readyLines/recentConflicts.js): those of each crisis in force, those true of any place, and those of a kind of
 * power that stands here.
 */
import { RECENT_CONFLICT_LINES, RECENT_CONFLICT_LINES_BY_POWER } from '../../../data/readyLines/recentConflicts.js';
import { buildGovernanceLabels } from '../../../generators/power/governanceNarrative.js';
import { governanceLabelRosterOf } from '../../../generators/power/governanceLabelRoster.js';
import { seatAsTold } from '../../../generators/power/tiesToday.js';
import { boycottReadsRelation } from '../../../generators/factionDynamics.js';
import { getPriorities } from '../../../generators/helpers.js';
import { CRISIS_BODY_SIBLINGS } from '../../../data/powerSiblings.js';
import { factsOf } from '../../facts/factsOf.js';
import { seatPowerOf } from '../../seat/governmentRecord.js';
import { powerOfRow } from '../../seat/majorPowers.js';
import { ruledByTheGrid } from '../../seat/seatLaw.js';
import { resolveSibling } from '../../facts/drawDeclared.js';
import { pricedText } from '../../display/priceLines.js';
import { asWords, bare, linesHere } from './handful.js';
import { kindOfPower } from './power.js';

/** The ladder's causes in its own order, each left out of what it is handed. @type {ReadonlyArray<(facts: any) => any>} */
const PASSED_OVER = Object.freeze([
  (f) => f,
  (f) => ({ ...f, stressFlags: {} }),
  (f) => ({ ...f, instFlags: { ...f.instFlags, criminalEffective: 0 } }),
  (f) => ({ ...f, priorities: { ...f.priorities, military: 0 } }),
  ...['militaryEffective', 'religionInfluence', 'economyOutput'].map((cause) => (/** @type {any} */ f) => ({ ...f, instFlags: { ...f.instFlags, [cause]: 0 } })),
  (f) => ({ ...f, config: { ...f.config, monsterThreat: 'frontier' } }),
  (f) => ({ ...f, instNames: f.instNames.filter((/** @type {string} */ name) => !/market|fair/.test(name)) }),
]);

/** The house's own lines that are true here. @param {any} settlement @returns {string[]} */
function ownLines(settlement) {
  const tables = /** @type {ReadonlyArray<readonly [Readonly<Record<string, any>>, ReadonlyArray<string>]>} */ ([
    [RECENT_CONFLICT_LINES, [...factsOf(settlement).crisis.kinds, 'any']],
    [RECENT_CONFLICT_LINES_BY_POWER, [...new Set(settlement.powerStructure.factions.map((/** @type {any} */ power) => String(kindOfPower(power, settlement.tier))))]],
  ]);
  return tables.flatMap(([table, keys]) => keys.filter((key) => Object.hasOwn(table, key)).flatMap((key) => linesHere(settlement, table[key], `recentConflicts:${key}`)));
}

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, houses, field }) {
  const power = settlement.powerStructure;
  if (!Array.isArray(power?.factions)) return [];
  const config = settlement.config || {};
  const crises = [settlement.stress].flat().filter(Boolean);
  const roster = governanceLabelRosterOf(config, houses, settlement.economicState);
  const facts = {
    factions: power.factions, config, priorities: getPriorities(config), tier: settlement.tier, neighbourRelationship: null,
    governingFaction: seatPowerOf(settlement), stressTypes: config.stressTypes || [], stressEntries: crises, fallbackStressType: config.stressType ?? null,
    seat: power.seat ? seatAsTold(settlement) : null, // the settlement's own government under occupiers; the war and the split of faith by the story their summaries tell
    failedFoodSource: settlement.economicState?.foodSecurity?.foodRecord?.failedSource ?? null,
    ...roster,
  };
  const saidOf = (/** @type {Record<string, unknown>} */ over) => buildGovernanceLabels(/** @type {any} */ ({ ...facts, ...over })).recentConflict;
  // a crisis tells of itself, each in force in its turn; in a calm place the ladder is asked again with what it spoke of passed over
  const sentences = facts.stressTypes.length ? facts.stressTypes.map((/** @type {string} */ type) => saidOf({ stressTypes: [type] }))
    : PASSED_OVER.map((_, i) => saidOf(PASSED_OVER.slice(0, i + 1).reduce((/** @type {any} */ was, pass) => pass(was), facts)));
  const opts = { facts: () => factsOf(settlement), poolId: 'powerSiblings:CRISIS_BODY_SIBLINGS', surface: 'power', drawKind: /** @type {const} */ ('T') };
  const small = ['thorp', 'hamlet', 'village'].includes(settlement.tier);
  const merchants = ruledByTheGrid(settlement) ? power.factions.find((/** @type {any} */ row) => powerOfRow(row) === 'merchants')?.faction ?? null : null;
  const sentencesOf = (/** @type {unknown} */ text) => String(text ?? '').split(/(?<=[.!?])\s+/).map(bare).filter(Boolean);
  const stands = new Set(sentencesOf(power.recentConflict));
  const own = asWords(field, ownLines(settlement));
  return asWords(field, sentences.filter(Boolean).map((/** @type {string} */ said) => String(boycottReadsRelation(said, power.factionRelationships, seatPowerOf(settlement), merchants))
    .split(/(?<=[.!?])(\s+)/).map((part) => resolveSibling(part, CRISIS_BODY_SIBLINGS, opts)).join('')).map((/** @type {string} */ said) => pricedText(said, settlement))
    // the same conflict told of the government that stood before is no other text; a field's quarrel is a small place's
    .filter((/** @type {string} */ said) => !sentencesOf(said).some((s) => stands.has(s)) && (small || !/\b(?:village|field rotation|two seasons)\b/.test(said)))).concat(own);
}
