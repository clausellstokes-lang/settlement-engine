/**
 * domain/display/magicNoteShown.js: THE MAGIC NOTE AS A CHAIN CARD PRINTS IT, in the words of the town's culture. A leaf
 * of its own, so that magicProvisionShown.js (read by facts/factsOf.js) does not import churchLinesElsewhere.js (which
 * reads factsOf.js): the three made a ring of imports (tests/architecture/layerBoundaries.test.js).
 */
import { magicNoteStanding } from './magicProvisionShown.js';
import { magicWorksOutside } from '../facts/tradeAtWork.js';
import { churchLineShown } from './churchLinesElsewhere.js';

/**
 * @param {{ magicNote?: unknown, resourceKey?: unknown, resourceInputKey?: unknown } | null | undefined} chain
 * @param {unknown} record the settlement record
 * @returns {unknown} the note as the card prints it, '' where the card claims nothing, or a siege keeps the magic from
 *   the ground it works outside the walls
 */
export function magicNoteShown(chain, record) {
  if (magicWorksOutside(chain, record)) return '';
  return churchLineShown(magicNoteStanding(chain, record), /** @type {never} */ (record)); // SOUTH ASIAN BUILD 2, U1b (3): the druid's words in a town of the five
}
