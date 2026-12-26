/**
 * resentmentRules.js: WHAT PEOPLE MAY SAY AGAINST THEIR RULER, by the tests' own rule (R1 CRISIS, class 4). Written out here and not asked of
 * `dailyLife.js`, so that a line the page leaves out wrongly is seen as well as one it says wrongly.
 */
/** The words for a ruler's standing beside which people may be told to think ill of the ruler; a settlement with no word may be told so too. */
const DOUBTED = ['Contested', 'Legitimacy Crisis'];
/** The crises whose own pages say that orders go unheeded. */
const UNHEEDED = ['politically_fractured', 'insurgency', 'succession_void', 'slave_revolt'];
/** The two lines that say people do as they are told. */
const SAYS_OBEYED = /^People do as \{gov\}|^The lord's steward is obeyed/;

const standing = (/** @type {any} */ rec) => rec.powerStructure?.publicLegitimacy?.label;
/** @param {any} rec @returns {boolean} */
export const rulerIsDoubted = (rec) => !standing(rec) || DOUBTED.includes(standing(rec));

/** Does a power at open odds with the seat take no orders from it? The criminals whom the seat leaves alone, or hunts, are none. @param {any} rec */
function defied(rec) {
  const seat = (rec.powerStructure?.factions || []).find((/** @type {any} */ f) => f.isGoverning)?.faction;
  return (rec.powerStructure?.factionRelationships || []).some((/** @type {any} */ t) => t.pair?.includes(seat) && t.type === 'competitive' && t.captureState !== 'adversarial' && t.captureState !== 'none');
}
/** @param {any} rec @param {string} branch @param {ReadonlyArray<any>} pool the grievance's whole pool @returns {ReadonlyArray<any>} the lines that are true here */
export function grievancesTrueHere(rec, branch, pool) {
  const unheeded = defied(rec) || standing(rec) === 'Legitimacy Crisis' || [rec.stress].flat().some((/** @type {any} */ e) => UNHEEDED.includes(e?.type));
  return branch === 'legitimacy' && unheeded ? pool.filter((l) => !SAYS_OBEYED.test(l.text)) : pool;
}
