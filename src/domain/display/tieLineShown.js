/**
 * domain/display/tieLineShown.js: THE LINE UNDER A TIE BETWEEN TWO POWERS, AS IT IS PRINTED (row 1079 of sheet 10, approved by
 * the owner's word of 2026-12-22). The Merchants' line was written with the pronoun of one ("The Merchants ... pay for a hearing
 * in the hall when it wants something"); its verb says how many they are, so the slip is mended where the line is printed and
 * nothing stored moves. A power that "pays" keeps "it wants".
 * NOBODY VOTES AGAINST A POWER THEY ARE BOUND TO: beside a tie that says so the pair votes together on trade alone, as a birth has it now
 * (`factionDynamics.js`); a settlement saved before holds the older line, so the other ties are asked here.
 * A line of arrests, of orders or of taxes is asked of the ground it stands on (`seat/tieGround.js`). Pure.
 * @enforced-by tests/domain/display/stabilityWords.test.js
 */

import { powerNameWithArticle } from '../../data/people/powerSentenceName.js';
import { isMakersWords } from './makersWords.js';
import { tieOnGround } from '../seat/tieGround.js';

const PAY_FOR_A_HEARING = /\bpay for a hearing in the hall when it wants something\b/g;

/** In today's words, or in the older ones: two powers side together (R1 ties: neither has a vote). */
const VOTE_AGAINST = / (vote|side) together against (.+), then fight over who keeps the profit\.$/;
const BOUND = Object.freeze(['dependent', 'symbiotic']);
/** @typedef {{ pair?: unknown, type?: unknown }} Tie */
const pairOf = (/** @type {unknown} */ tie) => { const pair = /** @type {Tie | null | undefined} */ (tie)?.pair; return Array.isArray(pair) ? pair.map(String) : []; };

/**
 * @template T @param {T} line @param {unknown} [tie] the tie it stands under @param {unknown} [settlement] whose ties are asked
 * @returns {T | string}
 */
export function tieLineShown(line, tie, settlement) {
  if (typeof line !== 'string' || isMakersWords(settlement, line)) return line;
  const said = tieOnGround(line, tie, settlement);
  if (said !== line) return said;
  const against = VOTE_AGAINST.exec(line)?.[2];
  const ties = /** @type {{ powerStructure?: { factionRelationships?: unknown } } | null | undefined} */ (settlement)?.powerStructure?.factionRelationships;
  const voters = pairOf(tie);
  const bound = !!against && Array.isArray(ties) && ties.some((other) => BOUND.includes(String(/** @type {Tie} */ (other)?.type)) && pairOf(other).some((name) => voters.includes(name))
    && pairOf(other).some((name) => !voters.includes(name) && powerNameWithArticle(name) === against));
  return (bound ? line.replace(VOTE_AGAINST, ' $1 together whenever trade is at stake, then fight over who keeps the profit.') : line)
    .replace(PAY_FOR_A_HEARING, 'pay for a hearing in the hall when they want something');
}
