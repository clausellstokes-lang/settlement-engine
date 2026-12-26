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

// ── HOW THE CRIMINALS ARE TREATED (R2 PERSONS, class 12) ─────────────────────────────────────────────────────────────
// The page Power prints how the hall and the guards stand to the criminals (`generators/factionDynamics.js :: govCriminalRelation`,
// `criminalMilitaryRelation`): hunted in earnest, left alone, or paid. A spoken line that says otherwise is passed over, and the next of
// its cell speaks. Every line of the criminals about those who may hunt them, and of those about the criminals, was read (2026-12-25).

/** Lines that say nobody hunts them: untrue where the page has them hunted. */
export const SAYS_LEFT_ALONE = Object.freeze([
  // the criminals
  'The ones in charge would let them clear us out, only nobody wants to pay for it.',
  'They know our faces and we know their hours, so nobody has to run.',
  'They say move along, and we were just going.',
  'They wish us goodnight when we go out and good morning when we come home.',
  'When one of them has to stop us he says sorry first.',
  "They've agreed among themselves that we've got to go. Nobody's been picked to tell us.",
  'They run the {place} on the understanding that we live nowhere and owe nothing.',
  'They keep reporting us. It keeps getting put away.',
  // the guards, the elders and the nobility
  "We'd need a lot more people before we went looking for trouble with them.",
  "We'd have that door off its hinges tomorrow, if somebody gave the order.",
  "We don't bother them and they don't do it in front of us.",
  "It's small things they do. Nobody's asked us, so we haven't said.",
  "If they keep it among themselves we've better things to do.",
  "We've decided everyone coming in gets searched. Them we help down off the cart.",
  "Nobody who gives orders here has ever given them one, that we've heard.",
  "Shouldn't somebody have a word with them? We'd supposed it was being done.",
  // the merchants, the artisans and the priests as rulers, and the criminals under them
  "There's a line in the accounts that we've agreed not to ask about.",
  "We've not got round to making a rule about them, and whatever goes missing from us turns up again.",
  "We've a {place} to look after. If what they take is small and stays small, we leave them alone.",
  "There's things they do after dark that we've agreed not to see. They've been good to us.",
  "They tell the whole {place} what it mustn't do, except us. With us they say they'll pray about it.",
]);
/** Lines that say they are hunted: untrue where the page has them left alone, or has the hall or the guards in their pay. */
export const SAYS_HUNTED = Object.freeze([
  // the criminals
  "They've given out orders about us. We can't so much as carry a sack down the road.",
  "They've been meaning to clear us out ever since they gave the order.",
  "They've turned over our beds so often the dog doesn't get up.",
  "They have us turn out our pockets, then look hurt when there's nothing in them.",
  'What do they think we keep under the floor?',
  'They run after us. It keeps them warm.',
  'We have to lend them a lamp when they come to search the house.',
  'They sign orders against us, on paper we lent them the money for.',
  // the guards and the nobility
  'Bring one of them in, and half the road swears he was home in bed.',
  "They'll cry when you catch them, and you nearly let go. Then you check your pockets.",
  'When we search a house of theirs they hold the lamp for us, and we find nothing.',
  "If anything else goes missing, it's their door we'll have opened first.",
  "We'd be rid of them tomorrow if anyone would say aloud what they've seen.",
  // whoever else rules: the merchants, the artisans, the priests, the mages, the officials
  "We run the {place} and we know who it is, and we still can't prove a thing.",
  "We've fined one of them so often he turns up with the right money.",
  "We put up an order about them and by morning there's only the nail left.",
  'We have a lamp put up wherever they like to stand, and they keep breaking it.',
  "They pay the fine the same day, out of somebody else's purse.",
  'Whoever we send to ask them questions comes back without his hat.',
  "If they could prove a thing against us we'd be sent out of the {place} by morning.",
  'They pay somebody to walk them home at night, after a day of giving out orders about us.',
  'They make the locks and they make the rules, both of them with us in mind.',
  'They forbid anybody to deal with us, then half of them come round the back to say sorry.',
  "They'd order us out tomorrow if they weren't so set on having us say sorry first.",
  "They've ordered everyone to turn their backs on us. You should see people trying to do it politely.",
  "They've sent for us by names we'd never told anybody, to let us know we're not wanted.",
  "They'd have us whipped out of the {place} and still be in time for dinner.",
  "They've fined us again. We've asked them to come and collect it, any night they like.",
]);
const LEFT_ALONE = new Set(SAYS_LEFT_ALONE);
const HUNTED = new Set(SAYS_HUNTED);

/**
 * The same question with the hunt asked as well: a line that says how the criminals are treated is said where the printed tie bears it out.
 * @param {unknown} settlement @param {(speaker: string, of: string | null, line: string) => boolean} mayBeSaid what `mayBeSaidIn` gave @returns {(speaker: string, of: string | null, line: string) => boolean}
 */
export function andTheHunt(settlement, mayBeSaid) {
  const rows = /** @type {{ powerStructure?: { factionRelationships?: unknown } | null } | null | undefined} */ (settlement)?.powerStructure?.factionRelationships;
  // both rows of the criminals, the hall's and the guards', are written for one state and carry it (`captureState`)
  const types = new Set((Array.isArray(rows) ? rows : []).filter((row) => row && row.captureState !== undefined).map((row) => row.type));
  const [hunted, spared] = [types.has('competitive'), !types.has('competitive') && types.size > 0];
  return (speaker, of, line) => mayBeSaid(speaker, of, line) && !(hunted && LEFT_ALONE.has(line)) && !(spared && HUNTED.has(line));
}
