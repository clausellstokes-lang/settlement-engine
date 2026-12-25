/**
 * power/tiesToday.js: WHAT THE POWERS ARE TO EACH OTHER TODAY (the coherence pass of 2026-12-24): the ties between them, the word for
 * stability and the recent conflict, each asked again of its own writer over the record as it stands.
 *
 * The power step writes the three on its own figures. The houses, the crisis, the ruler's place and the unity of the powers' people move
 * those figures after it, and so does every change to a settlement. A birth asks for the ties and the word once more when its figures are
 * final (generateSettlementPipeline.js); a change asks for all three at the end of each step (domain/townEdit/powerTiesAnew.js).
 *
 * Under the grid's law alone. No draw: every writer asked here is a reading of the record, and gives a birth exactly what it stored.
 * @enforced-by tests/generators/power/tiesToday.test.js
 */
import { CRISIS_BODY_SIBLINGS } from '../../data/powerSiblings.js';
import { defenseFactsOf } from '../../domain/defense/defenseFacts.js';
import { pricedText } from '../../domain/display/priceLines.js';
import { tierNounFor } from '../../domain/display/stateProse/weaveBlock.js';
import { activeCrisisTypes } from '../../domain/facts/crisisKind.js';
import { courtHoldersOf } from '../../domain/facts/defence.js';
import { resolveSibling } from '../../domain/facts/drawDeclared.js';
import { factsOf } from '../../domain/facts/factsOf.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { powerOfRow } from '../../domain/seat/majorPowers.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { boycottReadsRelation, computeFactionRelationships, withCaptureRelations, withConflictRelations } from '../factionDynamics.js';
import { getInstFlags, getPriorities } from '../helpers.js';
import { faithStoryTold, wartimeGoesWell } from '../stressNarrative.js';
import { conflictAtFinalPowers } from './churchCourtLine.js';
import { governanceLabelRosterOf } from './governanceLabelRoster.js';
import { buildGovernanceLabels } from './governanceNarrative.js';
import { ownLinesToday } from './ownLines.js';
import { presenceOf, settleStandingToRoster, standingForceOf, standingRosterOf } from './rosterText.js';
import { stabilityAsItStands } from './stabilityUnderLegitimacy.js';

/** @typedef {Record<string, any>} Rec */

/** The word the ties' writer finds each power by, whatever name its maker gave it. @type {Readonly<Record<string, string>>} */
const FOUND_BY = Object.freeze({ merchants: 'merchant guilds', artisans: 'craft guild', religion: 'religious', military: 'military', nobility: 'noble', crime: 'criminal' });

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const rowsOf = (/** @type {Rec} */ s) => list(s.powerStructure?.factions);
const rulerOf = (/** @type {Rec} */ s) => rowsOf(s).find((row) => row.isGoverning === true) ?? null;

/** Does this record hold ties the grid's law keeps? @param {Rec | null | undefined} s @returns {boolean} */
export const keepsTies = (s) => Boolean(s && ruledByTheGrid(s) && s.powerStructure?.seat && Array.isArray(s.powerStructure.factionRelationships));

/** The ties between the powers, on the figures, the crises, the houses and the quarrels as they stand. @param {Rec} s @returns {Rec[]} */
export function tiesOf(s) {
  const ps = s.powerStructure;
  const houses = liveInstitutions(s);
  const flags = getInstFlags(s.config || {}, houses);
  const powers = rowsOf(s).map((row) => {
    const found = FOUND_BY[String(powerOfRow(row))];
    return found ? { ...row, category: found } : row;
  });
  const rows = computeFactionRelationships(powers, s.tier,
    { ...flags.inst, economyOutput: flags.economyOutput, safetyRatio: flags.militaryEffective / Math.max(8, flags.criminalEffective) },
    ps.publicLegitimacy ?? {}, activeCrisisTypes(s), defenseFactsOf({ institutions: houses }), courtHoldersOf({ institutions: houses }).length > 0, s.config);
  // the rows of the criminals read the record's one state of the hall
  const read = { ...ps, factionRelationships: rows };
  return withConflictRelations(ps.criminalCaptureState ? withCaptureRelations(read, ps.criminalCaptureState) : read, list(s.conflicts)).factionRelationships;
}

/**
 * The government as the sentences on a conflict speak of it, and the crises as the page tells them: under occupiers the settlement's own,
 * which they set aside; the split of faith and the war by the story their own summaries tell.
 * @param {Rec} s @returns {{ name: string | null, way: string | null, schism?: number, warPays?: boolean }}
 */
export function seatAsTold(s) {
  const { seat } = s.powerStructure;
  const government = (seat.kind === 'occupation' && seat.standing?.government) || seat;
  return { name: government.name ?? null, way: government.way ?? null, schism: faithStoryTold(s.stress) ?? undefined, warPays: wartimeGoesWell(s.stress) ?? undefined };
}

/** What the levy's sentence reads: the ruler's tie with the merchants, and whether they rule themselves. @param {Rec} s @param {unknown} said @param {Rec[]} ties */
const levySaid = (s, said, ties) => boycottReadsRelation(said, ties, rulerOf(s)?.faction, rowsOf(s).find((row) => powerOfRow(row) === 'merchants')?.faction ?? null);

/** The writer's lines on a small place call it a village: told for the size this one has. @param {unknown} line @param {unknown} tier */
const atItsSize = (line, tier) => (typeof line === 'string' ? line.replace(/\b([Tt]he) village\b/g, `$1 ${tierNounFor(tier) ?? 'village'}`) : line);

/**
 * The word for stability and the recent conflict as their writer gives them of this record (power/governanceNarrative.js), the conflict as
 * the assembly settles it (steps/assembleSettlement.js), on the prices the record holds (settlePriceLines.js). A neighbour's quarrel is
 * not asked for: a record that holds one keeps it.
 * @param {Rec} s @param {Rec[]} ties @returns {{ stability: string, recentConflict: unknown }}
 */
function labelsOf(s, ties) {
  const ps = s.powerStructure;
  const { stability, recentConflict } = buildGovernanceLabels(/** @type {any} */ ({
    factions: rowsOf(s), config: s.config || {}, priorities: getPriorities(s.config || {}), tier: s.tier, neighbourRelationship: null,
    governingFaction: rulerOf(s)?.faction, stressTypes: activeCrisisTypes(s), stressEntries: [s.stress].flat().filter(Boolean), fallbackStressType: null,
    seat: seatAsTold(s),
    failedFoodSource: s.economicState?.foodSecurity?.foodRecord?.failedSource ?? null, defenseLabel: s.defenseProfile?.readiness?.label ?? null, militaryGate: s.defenseProfile?.economicGates?.military ?? null,
    ...governanceLabelRosterOf(s.config || {}, liveInstitutions(s), s.economicState),
  }));
  const word = stabilityAsItStands(stability, { ...ps, factionRelationships: ties });
  if (typeof recentConflict !== 'string') return { stability: word, recentConflict };
  const opts = { facts: () => factsOf(s), poolId: 'powerSiblings:CRISIS_BODY_SIBLINGS', surface: 'power', drawKind: /** @type {const} */ ('T') };
  const told = String(levySaid(s, recentConflict, ties));
  const said = conflictAtFinalPowers(told, ps).split(/(?<=[.!?])(\s+)/).map((part) => resolveSibling(part, CRISIS_BODY_SIBLINGS, opts)).join('');
  return { stability: word, recentConflict: pricedText(atItsSize(said, s.tier), s) };
}

/** The three, as this record's writers give them. @param {Rec} s @returns {{ ties: Rec[], stability: string, recentConflict: unknown }} */
export function saidOfPowers(s) {
  const ties = tiesOf(s);
  return { ties, ...labelsOf(s, ties) };
}

/**
 * A BIRTH'S LAST WORD ON ITS POWERS: the ties on the final figures, with the word for stability and the levy's sentence that read them, and
 * every card as a change would lay it (townEdit/powerCards.js): its own line on the seat as it is, its place on who stands here.
 * Under an older law the rows stay as the power step wrote them and take their quarrels alone, as before.
 * @param {Rec} s the settlement @param {{ held?: boolean }} [opts] `held`: a power structure its maker pinned @returns {Rec} its power structure
 */
export function powersAtTheEnd(s, { held = false } = {}) {
  const ps = s.powerStructure;
  if (held || !keepsTies(s)) return withConflictRelations(ps, s.conflicts);
  const ties = tiesOf(s);
  // a card's word on arrests follows the ties as they are now: a ruler or a force the criminals have bought since the words were written hunts nobody
  const next = settleStandingToRoster({ ...ps, factionRelationships: ties }, standingRosterOf(ps.factions), standingForceOf(s.institutions), ps.factionRelationships, presenceOf(liveInstitutions(s), s.npcs));
  return { ...next, factions: ownLinesToday(s, rowsOf({ powerStructure: next })), stability: stabilityAsItStands(ps.stability, next), recentConflict: atItsSize(levySaid(s, ps.recentConflict, ties), s.tier) };
}
