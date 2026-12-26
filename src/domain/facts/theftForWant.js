/**
 * domain/facts/theftForWant.js: WHETHER THE DEFENCE PAGE TELLS OF FOOD STOLEN BY PEOPLE WHO HAVE TOO LITTLE (ROUND 2, wealth; new vocabulary,
 * vetoable by the owner): the kind "Survival crime" among the kinds the record holds and the page prints (`display/crimeKindsShown.js`). A line
 * that says nobody goes without food presumes its absence. The figure behind the kind is not read.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Wealth.test.js
 */

/** @param {unknown} record @returns {boolean | undefined} undefined where there is no record */
export function theftForWantOf(record) {
  if (!record || typeof record !== 'object') return undefined;
  const kinds = /** @type {{ economicState?: { safetyProfile?: { crimeTypes?: unknown } | null } | null }} */ (record).economicState?.safetyProfile?.crimeTypes;
  return (Array.isArray(kinds) ? kinds : []).some((k) => k?.type === 'Survival crime');
}
