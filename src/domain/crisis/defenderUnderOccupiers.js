/**
 * domain/crisis/defenderUnderOccupiers.js: WHO LEADS A DEFENCE WHILE OCCUPIERS HOLD THE PLACE (round 2 of 2026-12-25, force, class 4;
 * docs/chair/2026-12-25/round-2/force.md). A siege's cast names a person or a house that defends, and an occupation may be in force beside the
 * siege. The works and the arms are the occupiers' then, so the part is told as one that its holder would have. The stored cast stays as it is.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2ForceChanged.test.js
 */
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { CRISIS_ROLE_LABEL } from './crisisCast.js';

/** Is an occupation in force? @param {unknown} record @returns {boolean} */
export const occupiersHold = (record) => !!record && typeof record === 'object' && activeCrisisTypes(record).includes('occupied');

/** The defender's part as a clause naming its holder. VETOABLE wording. @param {string} holder @returns {string} */
export const wouldLeadTheDefence = (holder) => `${holder} would lead the defence if the occupiers allowed it`;

/** The same as the reason a person stands on tonight's sheet. @param {string} it the crisis in a sentence @returns {string} */
export const wouldLeadIn = (it) => `Would lead the defence in ${it} if the occupiers allowed it.`;

/** A part's label on the crisis page. @param {string} role @param {unknown} record @returns {string} */
export const roleLabelHere = (role, record) => (role === 'defender' && occupiersHold(record) ? 'would defend' : /** @type {Record<string, string>} */ (CRISIS_ROLE_LABEL)[role] || role);
