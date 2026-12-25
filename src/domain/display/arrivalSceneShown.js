/**
 * domain/display/arrivalSceneShown.js: THE ARRIVAL SCENE AS PRINTED. The scene is written once, at the birth, and stored. A settlement
 * saved before the scene asked how much magic is at hand (`magicAtHand.js`) can hold a line of plenty where little is: there that one
 * line gives way to the plainest of its own table (`data/arrivalProse.js`, the arcane sense). Every other line, and a scene the maker
 * wrote, prints as it is. The record is not touched.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/coherence/round1Magic.test.js
 */
import { churchLineShown } from './churchLinesElsewhere.js';
import { isMakersWords } from './makersWords.js';
import { magicAtHandOf } from '../magicAtHand.js';

/** The arrival lines that say magic is everywhere; each is the start of a sentence of the arcane sense. */
const EVERYWHERE = /So much spellwork is done here that the air prickles\.|People in the lanes of [^.]+ talk about spells as plainly as about the weather\.|Magic is a trade in [^.:]+ like any other: signs offer enchanting and identification by the hour\./;
const PLAINER = 'Sigils are scratched into door frames here and there. Some of them work.';

/** @template T @param {T} scene the stored scene @param {unknown} settlement @returns {T} */
export function arrivalSceneShown(scene, settlement) {
  const shown = churchLineShown(scene, /** @type {never} */ (settlement)); // first: that door knows the stored scene by its own words
  if (typeof shown !== 'string' || isMakersWords(/** @type {never} */ (settlement), scene)) return shown;
  const plainer = shown.replace(EVERYWHERE, PLAINER);
  return plainer === shown || magicAtHandOf(settlement) === 'plenty' ? shown : /** @type {T} */ (plainer);
}
