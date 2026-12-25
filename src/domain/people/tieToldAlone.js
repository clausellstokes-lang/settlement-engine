/**
 * domain/people/tieToldAlone.js: A TIE TOLD WHERE ITS CARD IS NOT (R2 PERSONS, class 8): the pressing line and the notable connection of the
 * Overview. Its second sentence stands alone where the row was read and marked so (`data/people/tensionsThatStandAlone.js`); else the first
 * sentence goes before it. Asked at the birth, after a change (`generators/power/settlementNarrative.js :: genRelNarrative`) and at every
 * print (`linesThatFit.js`), so that a settlement saved before is told so too.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Persons.test.js
 */
import { TENSIONS_ALONE } from '../../data/people/tensionsThatStandAlone.js';
import { tieIndexOf } from '../../data/npcData.js';

/** @typedef {{ archetypeKey?: unknown, proseVariant?: unknown, description?: unknown, tension?: unknown, npc1Name?: unknown, npc2Name?: unknown }} Told */

/** Whether the tie's second sentence says all that it means by itself. @param {Told} tie @returns {boolean} */
export function tensionStandsAlone(tie) {
  const kind = String(tie?.archetypeKey ?? '');
  const marks = Object.hasOwn(TENSIONS_ALONE, kind) ? TENSIONS_ALONE[kind] : '';
  return marks !== '' && typeof tie.proseVariant === 'number' && marks[tieIndexOf(tie.proseVariant) % marks.length] === 'y';
}

/** The tie as it is told away from its card. @param {Told} tie @returns {string} */
export const tieToldAlone = (tie) => (tensionStandsAlone(tie) || !String(tie.description ?? '').trim() ? String(tie.tension) : `${tie.description} ${tie.tension}`);

/**
 * A line that was stored as a tie's second sentence alone, or after the two names and the kind of their tie, told as it should be.
 * @param {string} line @param {ReadonlyArray<Told>} ties the settlement's, as the page says them @returns {string}
 */
export function lineOfATieAlone(line, ties) {
  const tie = ties.find((t) => typeof t?.tension === 'string' && t.tension !== '' && line.endsWith(t.tension) && !(typeof t.description === 'string' && t.description !== '' && line.includes(t.description)));
  if (!tie || tensionStandsAlone(tie)) return line;
  const before = line.slice(0, -String(tie.tension).length);
  return before === '' || (before.startsWith(`${tie.npc1Name} and ${tie.npc2Name} `) && before.endsWith('. ')) ? tieToldAlone(tie) : line;
}
