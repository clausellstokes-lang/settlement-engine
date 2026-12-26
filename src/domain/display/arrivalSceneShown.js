/**
 * domain/display/arrivalSceneShown.js: THE ARRIVAL SCENE AS PRINTED. The scene is written once, at the birth, and stored. A settlement
 * saved before the scene asked who works magic, and how much is at hand (`magicAtHand.js`), can hold a line of magic that the record no
 * longer bears; so can one whose last worker of magic was taken out since. There that one line gives way to its own table's twin
 * (`data/arrivalProse.js`, the arcane sense). Every other line, and a scene the maker wrote, prints as it is. The record is not touched.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/coherence/round1Magic.test.js
 */
import { churchLineShown } from './churchLinesElsewhere.js';
import { isMakersWords } from './makersWords.js';
import { casterHere, magicAtHandOf } from '../magicAtHand.js';

/** The arrival lines that say magic is everywhere; each is the start of a sentence of the arcane sense. */
const EVERYWHERE = /So much spellwork is done here that the air prickles\.|People in the lanes of [^.]+ talk about spells as plainly as about the weather\.|Magic is a trade in [^.:]+ like any other: signs offer enchanting and identification by the hour\./;
const PLAINER = 'Sigils are scratched into door frames here and there. Some of them work.';

/** Each arrival line that shows somebody's magic, and what stands where nobody works any: the table's own twin. @type {ReadonlyArray<readonly [RegExp, string]>} */
export const WHERE_NOBODY_WORKS_IT = Object.freeze([
  [/An upper window glows faintly, even at midday\./, 'The upper windows here look like any others.'],
  [/A lamp that burns without oil lights a doorway off the lane\./, 'The lamps off the lane burn oil, as lamps do.'],
  [/So much spellwork is done here that the air prickles\.|Little spellwork is done in [^.]+ now\. The stuff it takes is hard to get\.|Now and then a window lights up in a colour no lamp gives\./, 'There is no spellwork to be seen from the lane.'],
  [/Sigils are scratched into door frames here and there\. Some of them work\./, 'The door frames here have nothing scratched into them.'],
  [/People in [^.]+ walk round a chalked circle on the ground as if it were a puddle\.|Somebody has scrubbed a chalked circle off the ground, but the outline still shows\./, 'The ground here has nothing drawn on it.'],
  [/People in the lanes of [^.]+ talk about spells as plainly as about the weather\.|Talk stops for a moment when somebody mentions a spell\./, 'Talk in the lanes is of work and weather, and never of spells.'],
  [/The doors where magic is worked are shut\. There is nothing to work it with\./, 'One door off the lane is shut, and nobody answers a knock.'],
  [/ What magic is worked here is worked inside its own houses\./, ''],
]);
/** The signs of the trade, in each of the ways the table says them. */
const SIGNS = /Magic is a trade in [^.:]+ like any other: signs offer enchanting and identification by the hour\.|Magic is still a trade in [^.:]+: the signs still offer it by the hour, but the work is slow and dear for want of what it takes\.|A single sign offers enchanting by the hour\./;

/** @param {string} scene @param {unknown} settlement @returns {string} the scene where nobody works magic */
function withoutWorkers(scene, settlement) {
  const name = String(/** @type {{ name?: unknown } | null | undefined} */ (settlement)?.name ?? '').trim();
  return WHERE_NOBODY_WORKS_IT.reduce((said, [line, plain]) => said.replace(line, plain), scene)
    .replace(SIGNS, () => `No sign${name ? ` in ${name}` : ''} offers enchanting by the hour.`);
}

/** @template T @param {T} scene the stored scene @param {unknown} settlement @returns {T} */
export function arrivalSceneShown(scene, settlement) {
  const shown = churchLineShown(scene, /** @type {never} */ (settlement)); // first: that door knows the stored scene by its own words
  if (typeof shown !== 'string' || isMakersWords(/** @type {never} */ (settlement), scene)) return shown;
  if (casterHere(settlement) === false) return /** @type {T} */ (withoutWorkers(shown, settlement));
  const plainer = shown.replace(EVERYWHERE, PLAINER);
  return plainer === shown || magicAtHandOf(settlement) === 'plenty' ? shown : /** @type {T} */ (plainer);
}
