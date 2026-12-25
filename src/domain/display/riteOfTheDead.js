/**
 * domain/display/riteOfTheDead.js: WHAT THIS PLACE DOES WITH ITS DEAD, by the names its own houses print. A house of cremation burns its dead,
 * a burial ground buries them; a place that has both, or neither, says neither thing of itself, and every line stands.
 *
 *   burnsItsDead(settlement)   true where the houses for the dead that stand here are named for burning, and none for burial
 *   speaksOfGraves(line)       whether a line speaks of burying, of graves, or of lying in the ground
 *
 * Read by whatever chooses a line for this place: what every power says (`powerSaysNeeds.js`), who tells a rumour (`rumors/rumorWords.js`),
 * a quote (`voices/voicePlan.js`). The people's own names for their houses are `data/houseNamesByCulture.js`.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1VoicesRite.test.js
 */
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { institutionHouseLabelShownIn } from './institutionDisplayNameShown.js';

const BURNS = /\b(?:cremation|burning ground)/i;
const BURIES = /\b(?:burial|graves?|graveyard|cemetery|charnel)\b/i;
const OF_GRAVES = /\b(?:bur(?:y|ied|ies|ying|ials?)|graves?|gravedigger|graveside|graveyard|gravestones?|headstones?|coffins?|cemetery)\b/i;

/** @type {WeakMap<object, boolean>} */
const MEMO = new WeakMap();

/** @param {unknown} settlement @returns {boolean} */
export function burnsItsDead(settlement) {
  if (!settlement || typeof settlement !== 'object') return false;
  const held = MEMO.get(settlement);
  if (held !== undefined) return held;
  const names = (/** @type {unknown[]} */ (liveInstitutions(/** @type {never} */ (settlement)) || [])).map((house) => institutionHouseLabelShownIn(house, /** @type {never} */ (settlement)));
  const burns = names.some((name) => BURNS.test(name)) && !names.some((name) => BURIES.test(name));
  MEMO.set(settlement, burns);
  return burns;
}

/** @param {string} line @returns {boolean} */
export const speaksOfGraves = (line) => OF_GRAVES.test(line);
