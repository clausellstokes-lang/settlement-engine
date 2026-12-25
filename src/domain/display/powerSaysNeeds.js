/**
 * domain/display/powerSaysNeeds.js: WHAT A SPOKEN LINE NAMES THAT A PLACE MAY LACK. A thorpe and a hamlet have no house of worship of their
 * own, a wayside shrine at most, so where none stands no line speaks of the door, the doorway, the step, the roof, the bell, the altar or
 * the floor of the faithful, neither theirs nor another's about them: the choosing (`powerSays.js`) takes another line of the cell.
 *
 * THE RULE READS THE WORDS, so a line written later is held by it without being listed: in every line that the faithful say or that
 * is said of them, one of those words is taken for their house. `OTHERS_DOORS` names the lines where it is somebody else's.
 *
 * STREETS are a larger place's: a line that names them asks the size, as the cells for the small and the large do. Read and found in no
 * line (2026-12-25): a hall, a gate, a town wall, a market square, a watch house, a guild. Pure.
 * @enforced-by tests/domain/display/powerSaysNeeds.test.js
 */
import { faithReadingOf } from '../dossier/faithReading.js';

const THEIR_HOUSE = /\b(?:doors?|doorways?|doorsteps?|steps?|roofs?|bells?|altars?|floors?)\b/i;

/** Lines of the faithful, or about them, where the door or the step is not theirs, or no house's at all. */
export const OTHERS_DOORS = Object.freeze([
  'People will stand and listen to them for longer than it takes to hang a door.',
  'You see them going door to door in all weathers. Does anybody let them in?',
  'They come and pray at our door for us to go away, so we take them out something hot.',
  'They borrow books at our back door, and bring them back with a page or two pinned shut.',
  "They make us cover the cart on prayer days, and they're at the door for the dues the morning after.",
  "Is there a door here that stays shut to them? Ours doesn't.",
  'Whenever we send them a bill, half the {place} comes and stands on our step being disappointed.',
  "When we're told to count everybody they come round the doors with us, and the doors open.",
  "We're only sent about dues. When a door stops answering we tell them, and they go and see.",
  'Everyone steps off the road for them. Us they stop, to talk about their knees.',
  "They're not paid much, and they still carry for us at every burial, all in step.",
  'They run things from behind a shut door. It opens when we knock.',
  "There are doors that only open for them, and they've opened a few for us.",
  "There's always a line outside their door, and nobody leaves it to come to prayers.",
  "Streets we've never walked down shut their doors when we say it's a holy day.",
  "Most things here get settled on a doorstep, by us, while somebody's supper goes cold.",
  "Who'd want anybody else? That's what we hear on every doorstep.",
]);
const NOT_THEIRS = new Set(OTHERS_DOORS);

/** Whether a line names the house of the faithful. @param {string} speaker @param {string | null} of the one spoken of in `pairs` @param {string} line as it is written @returns {boolean} */
export const namesTheirHouse = (speaker, of, line) => (speaker === 'religion' || of === 'religion') && THEIR_HOUSE.test(line) && !NOT_THEIRS.has(line);

/** Whether a line names streets. @param {string} line @returns {boolean} */
export const namesStreets = (line) => /\bstreets?\b/i.test(line);

/**
 * Whether a line may be said here.
 * @param {unknown} settlement @param {boolean} small whether it is of the small sizes @returns {(speaker: string, of: string | null, line: string) => boolean}
 */
export function mayBeSaidIn(settlement, small) {
  const stands = faithReadingOf(/** @type {Parameters<typeof faithReadingOf>[0]} */ (settlement)).hasChurch;
  return (speaker, of, line) => (stands || !namesTheirHouse(speaker, of, line)) && !(small && namesStreets(line));
}
