/**
 * domain/display/powerSaysNeeds.js: WHAT A SPOKEN LINE NAMES THAT A PLACE MAY LACK. A thorpe and a hamlet have no house of worship of their
 * own, a wayside shrine at most, so where none stands no line speaks of the door, the doorway, the step, the roof, the bell, the altar or
 * the floor of the faithful, neither theirs nor another's about them: the choosing (`powerSays.js`) takes another line of the cell.
 *
 * THE RULE READS THE WORDS, so a line written later is held by it without being listed: in every line that the faithful say or that
 * is said of them, one of those words is taken for their house. `OTHERS_DOORS` names the lines where it is somebody else's.
 *
 * A CRAFT IS NAMED WHERE IT IS WORKED: what the artisans say, or is said of them, of boots, pots, carving, a hammer or a chair asks a house of
 * that craft. THE GRAVES BEHIND THE ENEMY ask a burying ground outside, as the crisis's own page has it (`data/crisisServices.js`).
 *
 * STREETS are a larger place's: a line that names them asks the size, as the cells for the small and the large do. Read and found in no
 * line (2026-12-25): a hall, a gate, a town wall, a market square, a watch house, a guild. Pure.
 * @enforced-by tests/domain/display/powerSaysNeeds.test.js
 */
import { faithReadingOf } from '../dossier/faithReading.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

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

/** Every craft at once: the guilds of the crafts. */
const ALL_CRAFTS = 'craft guilds?';
/** The words of a craft, and the houses that work it. @type {ReadonlyArray<Readonly<{ says: RegExp, house: RegExp }>>} */
const CRAFTS = Object.freeze([
  { says: /\b(?:shoes?|boots?)\b/i, house: new RegExp(`cobbler|${ALL_CRAFTS}`, 'i') },
  { says: /\b(?:pots|bowls|jug)\b/i, house: new RegExp(`potter|${ALL_CRAFTS}`, 'i') },
  { says: /\b(?:carv\w+|chairs?|stools?|shel(?:f|ves)|planing|tables?|floors)\b/i, house: new RegExp(`carpenter|woodcarver|sawmill|cooper|${ALL_CRAFTS}`, 'i') },
  { says: /\b(?:hammer\w*|nails?|hinges?|spears?|buckle)\b/i, house: new RegExp(`smith|metalworker|smelter|carpenter|bowyer|${ALL_CRAFTS}`, 'i') },
]);
/** Lines of the artisans, or about them, where the boots, the chair or the spear is nobody's work. */
export const NOBODYS_WORK = Object.freeze([
  'They get asked in with their boots on, and we have to wipe ours.',
  'They scrub their hands for prayers, and stand at the back because of their boots.',
  'Not one of them has a trade, and look at their boots.',
  'If we send for them they come with their boots half on.',
  'They give the orders all day and then come and sit in our kitchen with their shoes off.',
  'When the spears go by we all get very interested in our work.',
  "Their orders come with a please on the front. With all those spears they needn't bother.",
  'We tell them to leave the spears outside, and in they come with the spears.',
  'Spear or no spear, you wait your turn.',
]);
const NOBODYS = new Set(NOBODYS_WORK);

/** The graves of a place under siege, that lie beyond its walls. */
export const GRAVES_OUTSIDE = "The graves are out there, on their side. We're burying people in the gardens.";
const GROUND_OUTSIDE = /cemetery network|charnel house/i;
const GROUND = /burial|graveyard|cemetery|charnel/i;

/** Lines that say two powers hardly know each other. */
export const STRANGERS = Object.freeze([
  "They say it's raining further up, and then we don't see them for another month.",
  'None of us has a word to say against them. None of us could tell you their names, either.',
  "We've been going to that house for years and they get our name wrong, very kindly.",
  'We hardly see them except for bootlaces.',
  "One of them made this buckle, but we couldn't tell you which.",
  "We've never met whoever signs our orders.",
  "Nobody's ever quite learned their names. We only know them from the bills.",
  'They nod to our neighbours, and to us if we happen to be standing there.',
  "One of them's worked at the house for years. We really ought to know the name.",
  "They've been introduced to us over and over, and they're very pleased each time.",
]);
const OF_STRANGERS = new Set(STRANGERS);
/** Whether a line says the two hardly know each other. @param {string} line @returns {boolean} */
export const saysTheyAreStrangers = (line) => OF_STRANGERS.has(line);

/** Whether a line names streets. @param {string} line @returns {boolean} */
export const namesStreets = (line) => /\bstreets?\b/i.test(line);

/**
 * Whether a line may be said here.
 * @param {unknown} settlement @param {boolean} small whether it is of the small sizes @returns {(speaker: string, of: string | null, line: string) => boolean}
 */
export function mayBeSaidIn(settlement, small) {
  const stands = faithReadingOf(/** @type {Parameters<typeof faithReadingOf>[0]} */ (settlement)).hasChurch;
  const houses = (/** @type {Array<{ name?: unknown } | null>} */ (liveInstitutions(/** @type {never} */ (settlement)) || [])).map((house) => String(house?.name ?? ''));
  const has = (/** @type {RegExp} */ re) => houses.some((name) => re.test(name));
  // a record that lists no house at all refuses no craft: there is nothing to read
  const lacking = houses.length ? CRAFTS.filter((craft) => !has(craft.house)) : [];
  const gravesOutside = has(GROUND_OUTSIDE) || !has(GROUND);
  return (speaker, of, line) => (stands || !namesTheirHouse(speaker, of, line)) && !(small && namesStreets(line)) && (gravesOutside || line !== GRAVES_OUTSIDE)
    && !((speaker === 'artisans' || of === 'artisans') && !NOBODYS.has(line) && lacking.some((craft) => craft.says.test(line)));
}
