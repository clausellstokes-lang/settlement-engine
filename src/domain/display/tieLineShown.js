/**
 * domain/display/tieLineShown.js: THE LINE UNDER A TIE BETWEEN TWO POWERS, AS IT IS PRINTED (row 1079 of sheet 10, approved by
 * the owner's word of 2026-12-22). The Merchants' line was written with the pronoun of one ("The Merchants ... pay for a hearing
 * in the hall when it wants something"); its verb says how many they are, so the slip is mended where the line is printed and
 * nothing stored moves. A power that "pays" keeps "it wants".
 * NOBODY VOTES AGAINST A POWER THEY ARE BOUND TO: beside a tie that says so the pair votes together on trade alone, as a birth has it now
 * (`factionDynamics.js`); a settlement saved before holds the older line, so the other ties are asked here. Pure.
 * @enforced-by tests/domain/display/stabilityWords.test.js
 */

import { powerNameWithArticle } from '../../data/people/powerSentenceName.js';

const PAY_FOR_A_HEARING = /\bpay for a hearing in the hall when it wants something\b/g;

const VOTE_AGAINST = / vote together against (.+), then fight over who keeps the profit\.$/;
const BOUND = Object.freeze(['dependent', 'symbiotic']);
/** @typedef {{ pair?: unknown, type?: unknown }} Tie */
const pairOf = (/** @type {unknown} */ tie) => { const pair = /** @type {Tie | null | undefined} */ (tie)?.pair; return Array.isArray(pair) ? pair.map(String) : []; };

/** ROUND 3, crises (33): in a war the crown sends the soldiers its orders directly, as their own entry says (`generators/power/stressFactions.js`); beside it the hall does not command them alone. */
const CROWN_COMMANDS = /\bthe crown sends it orders directly\b/;
const HALL_COMMANDS = /^(.+?) gives? the orders and (.+?) carries them out, and both are stronger for it\.$/;
const HALL_DECIDES = /^(.+?) carries out what (.+?) decides?\.( The soldiers enforce the law and have no part in making it\.)?$/;
/** @param {string} line @param {unknown} tie @param {unknown} settlement @returns {string} */
function underTheCrown(line, tie, settlement) {
  const hall = HALL_COMMANDS.exec(line), decides = hall ? null : HALL_DECIDES.exec(line);
  if (!hall && !decides) return line;
  const powers = /** @type {{ powerStructure?: { factions?: unknown } } | null | undefined} */ (settlement)?.powerStructure?.factions;
  const pair = pairOf(tie);
  if (!(Array.isArray(powers) ? powers : []).some((f) => pair.includes(String(f?.faction)) && CROWN_COMMANDS.test(String(f?.desc ?? '')))) return line;
  const [soldiers, seat] = hall ? [hall[2], hall[1]] : [/** @type {RegExpExecArray} */ (decides)[1], /** @type {RegExpExecArray} */ (decides)[2]];
  return `${soldiers.replace(/^the /, 'The ')} still answers to ${seat.replace(/^The /, 'the ')}, but while the war lasts the crown's orders come first.`;
}

/**
 * @template T @param {T} line @param {unknown} [tie] the tie it stands under @param {unknown} [settlement] whose ties are asked
 * @returns {T | string}
 */
export function tieLineShown(line, tie, settlement) {
  if (typeof line !== 'string') return line;
  const against = VOTE_AGAINST.exec(line)?.[1];
  const ties = /** @type {{ powerStructure?: { factionRelationships?: unknown } } | null | undefined} */ (settlement)?.powerStructure?.factionRelationships;
  const voters = pairOf(tie);
  const bound = !!against && Array.isArray(ties) && ties.some((other) => BOUND.includes(String(/** @type {Tie} */ (other)?.type)) && pairOf(other).some((name) => voters.includes(name))
    && pairOf(other).some((name) => !voters.includes(name) && powerNameWithArticle(name) === against));
  return (bound ? underTheCrown(line, tie, settlement).replace(VOTE_AGAINST, ' vote together whenever trade is at stake, then fight over who keeps the profit.') : underTheCrown(line, tie, settlement))
    .replace(PAY_FOR_A_HEARING, 'pay for a hearing in the hall when they want something');
}
