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
import { streetBesideExports } from './streetBesideExports.js';
import { isEdited } from '../userEdits.js';
import { casterHere, magicAtHandOf } from '../magicAtHand.js';
import { enchantingOfferedOf } from '../facts/sceneSupply.js';

/** A pattern's mark for "not followed by", spelt by its number: no line of the site holds the character. */
const NOT_AGAIN = String.fromCodePoint(33);
/** @param {string} words @returns {string} the words as a pattern of themselves */
const plainly = (words) => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * The pattern of the table's own lines, each written as the table writes it, with `{name}` where the settlement's name stands. A name may
 * hold a full stop ("St. Albans"): it is a short run of anything between the fixed words, and never runs over a second start of the line.
 * @param {ReadonlyArray<string>} lines @returns {RegExp}
 */
const saying = (...lines) => new RegExp(lines.map((line) => {
  const [before, after] = line.split('{name}').map(plainly);
  return after === undefined ? before : `${before}(?:(?${NOT_AGAIN}${before})[^\\n]){1,80}?${after}`;
}).join('|'));

const PRICKLES = 'So much spellwork is done here that the air prickles.';
const SPELLS_TALKED_OF = 'People in the lanes of {name} talk about spells as plainly as about the weather.';
const A_TRADE = 'Magic is a trade in {name} like any other: signs offer enchanting and identification by the hour.';
const PLAINER = 'Sigils are scratched into door frames here and there. Some of them work.';
/** The arrival lines that say magic is everywhere; each is a line of the arcane sense. */
const EVERYWHERE = saying(PRICKLES, SPELLS_TALKED_OF, A_TRADE);

/** Each arrival line that shows somebody's magic, and what stands where nobody works any: the table's own twin. @type {ReadonlyArray<readonly [RegExp, string]>} */
export const WHERE_NOBODY_WORKS_IT = Object.freeze([
  [saying('An upper window glows faintly, even at midday.', 'Shutters are drawn on an upper window where, they say, magic used to be worked.'), 'The upper windows here look like any others.'],
  [saying('A lamp that burns without oil lights a doorway off the lane.'), 'The lamps off the lane burn oil, as lamps do.'],
  [saying(PRICKLES, 'Little spellwork is done in {name} now. The stuff it takes is hard to get.', 'Now and then a window lights up in a colour no lamp gives.'), 'There is no spellwork to be seen from the lane.'],
  [saying(PLAINER), 'The door frames here have nothing scratched into them.'],
  [saying('People in {name} walk round a chalked circle on the ground as if it were a puddle.', 'Somebody has scrubbed a chalked circle off the ground, but the outline still shows.'), 'The ground here has nothing drawn on it.'],
  [saying(SPELLS_TALKED_OF, 'Talk stops for a moment when somebody mentions a spell.'), 'Talk in the lanes is of work and weather, and never of spells.'],
  [saying('The doors where magic is worked are shut. There is nothing to work it with.'), 'One door off the lane is shut, and nobody answers a knock.'],
  [saying(' What magic is worked here is worked inside its own houses.'), ''],
]);
/** The signs of the trade, in each of the ways the table says them. */
const SIGNS = saying(A_TRADE, 'Magic is still a trade in {name}: the signs still offer it by the hour, but the work is slow and dear for want of what it takes.', 'A single sign offers enchanting by the hour.');
const NO_SIGN = saying('No sign in {name} offers enchanting by the hour.');
/** Where a house of the maker's own sells enchanting and nobody works magic, the signs deny neither. */
const SIGNS_SAY_NO_MORE = 'The signs over the doors say what is sold inside, and no more.';

/** @param {string} scene @param {unknown} settlement @returns {string} the scene where nobody works magic */
function withoutWorkers(scene, settlement) {
  const plain = WHERE_NOBODY_WORKS_IT.reduce((said, [line, twin]) => said.replace(line, twin), scene);
  if (enchantingOfferedOf(settlement)) return plain.replace(SIGNS, SIGNS_SAY_NO_MORE).replace(NO_SIGN, SIGNS_SAY_NO_MORE);
  const name = String(/** @type {{ name?: unknown } | null | undefined} */ (settlement)?.name ?? '').trim();
  return plain.replace(SIGNS, () => `No sign${name ? ` in ${name}` : ''} offers enchanting by the hour.`);
}

/** @template T @param {T} scene the stored scene @param {unknown} settlement @returns {T} */
export function arrivalSceneShown(scene, settlement) {
  const said = churchLineShown(scene, /** @type {never} */ (settlement)); // first: that door knows the stored scene by its own words
  if (typeof said !== 'string' || isMakersWords(/** @type {never} */ (settlement), scene) || isEdited(/** @type {never} */ (settlement), 'arrivalScene')) return said;
  const shown = /** @type {T & string} */ (streetBesideExports(said, settlement)); // ROUND 2, wealth: what goes out is asked of the exports the page prints
  if (casterHere(settlement) === false) return /** @type {T} */ (withoutWorkers(shown, settlement));
  const plainer = shown.replace(EVERYWHERE, PLAINER);
  return plainer === shown || magicAtHandOf(settlement) === 'plenty' ? shown : /** @type {T} */ (plainer);
}
