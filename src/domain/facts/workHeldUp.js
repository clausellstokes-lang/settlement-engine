/**
 * domain/facts/workHeldUp.js: HOW THE WORK OF A PLACE GOES, BY THE MARKS ITS OWN PAGES PRINT (ROUND 2, wealth; new vocabulary, vetoable by the owner).
 *
 *   workHeldUpOf(record)   `work held up`: more than a third of the institutions are short of a good, or have stopped
 *   handsIdleOf(record)    `hands idle`: one institution has stopped, or a ground is given up that only new work opens again, whose hands the
 *                          Resources page tells as idle or gone elsewhere
 *   lackedMostOf(record)   the nouns of the goods most of them lack, two at the most, in the order of how many lack them
 *
 * A line that says the work goes well, or that nobody is missed, asks the first; a line that says everybody is in work asks the second, which the
 * smallest exception makes true. What is short stands on the record (`accountMarks.js`), and a mine or a quarry
 * whose ground is worked out is told by its ground, as its page tells it (`houseInputAtHand.js :: diggingLackOf`); a house a siege stops is read as its page reads it
 * (`tradeAtWork.js :: houseStoppedBySiege`). A record with no account of goods is read by the siege and the grounds alone.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Wealth.test.js
 */
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { accountMarksOf } from './accountMarks.js';
import { diggingLackOf } from './houseInputAtHand.js';
import { houseStoppedBySiege } from './tradeAtWork.js';

/** From this part of the houses on, the work of the place is held up. */
const A_THIRD = 1 / 3;

/** @param {unknown} record @returns {{ held: Set<string>, stopped: Set<string>, all: number }} */
function read(record) {
  const marks = accountMarksOf(record) ?? [];
  const houses = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)).filter((h) => !/^access to/i.test(String(h?.name ?? '')));
  const bySiege = houses.filter((h) => houseStoppedBySiege(/** @type {never} */ (record), /** @type {never} */ (h))).map((h) => String(h.name));
  const dug = houses.flatMap((h) => { const lack = diggingLackOf(record, h); return lack ? [{ state: lack.state, house: String(h.name) }] : []; }); // a mine or a quarry with nothing left to dig, or little
  const held = new Set([...marks.filter(({ state }) => state !== 'bought').map(({ house }) => house), ...bySiege, ...dug.map(({ house }) => house)]);
  return { held, stopped: new Set([...marks.filter(({ state }) => state === 'stopped').map(({ house }) => house), ...bySiege, ...dug.filter(({ state }) => state === 'stopped').map(({ house }) => house)]), all: houses.length };
}

/** @param {unknown} record @returns {boolean | undefined} undefined where there is no record */
export function workHeldUpOf(record) {
  if (!record || typeof record !== 'object') return undefined;
  const { held, all } = read(record);
  return all > 0 && held.size / all > A_THIRD;
}

/** @param {unknown} record @returns {boolean | undefined} undefined where there is no record */
export function handsIdleOf(record) {
  if (!record || typeof record !== 'object') return undefined;
  if (read(record).stopped.size > 0) return true;
  const conditions = /** @type {{ resourceAnalysis?: { resourceConditions?: unknown } | null }} */ (record).resourceAnalysis?.resourceConditions;
  return (Array.isArray(conditions) ? conditions : []).some((c) => c?.condition === 'depleted' && c?.recoveryMode === 'manual');
}

/** @param {unknown} record @returns {string[]} */
export function lackedMostOf(record) {
  /** @type {Map<string, number>} */ const by = new Map();
  for (const { state, nouns } of accountMarksOf(record) ?? []) if (state !== 'bought') for (const noun of nouns) by.set(noun, (by.get(noun) ?? 0) + 1);
  return [...by].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([noun]) => noun);
}
