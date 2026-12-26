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
 * A FORCE THAT IS PAID AND GOES ROUND (`speaksOfKeptForce`) asks one of the roster: where no garrison, watch, militia or hired company stands,
 * those who speak for the defence are the ones who would take up arms, so nobody tells of their rounds, their nights, their pay, their posts,
 * their searches or whom they catch. The words are read here too; `KEPT_FORCE_TOO` names the lines that tell of it in other words, and
 * `NO_KEPT_FORCE` those where the night, the pay or the round is somebody else's. A record that lists no house refuses none.
 *
 * STREETS are a larger place's: a line that names them asks the size, as the cells for the small and the large do. Read and found in no
 * line (2026-12-25): a hall, a gate, a town wall, a market square, a watch house, a guild. Pure.
 * @enforced-by tests/domain/display/powerSaysNeeds.test.js
 */
import { faithReadingOf } from '../dossier/faithReading.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { defenceOf } from '../facts/defence.js';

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

/** The words of a force that is kept: its rounds and its nights, its pay, its posts, whom it stops, searches, chases and catches, how it marches. */
const KEPT_FORCE = /\b(?:nights?|goodnight|tonight|dark|pays?|paid|unpaid|paying|wages|dues|rounds?|patrol\w*|guard\w*|posts?|duty|search\w*|catch|caught|chas\w+|arrest\w*|march\w*|drill\w*|salut\w+|in step|move (?:them )?along|(?:out|up) before (?:light|dawn))\b/i;
/** Lines that tell of such a force in other words. */
export const KEPT_FORCE_TOO = Object.freeze([
  "We're counted in and counted out again, like sheep.",
  "When it's raining they go through our carts twice.",
  "They tell us the road's clear. We ask the drivers as well.",
  "There's always a fire lit for when they get back. It's us that sends them out.",
  "They mostly stand where it's dry.",
  'They run things, and one of them still sits up by our door so we can sleep.',
  "Mothers ask us to talk their sons out of joining them. We don't often manage it.",
  "They stop the cart when we hold a hand up. We've wondered what we'd do if they didn't.",
  "They'd sell a spear to anyone, so we've made it a rule that every sack gets looked under.",
  "They've had a quiet word with the people in charge about what we cost.",
  'A look in the cart and off they go.',
  "They hang a bell on the cart so we'll know it's them. We know it's them.",
  "They have the say, and we're in the accounts somewhere under rope.",
  "They'll explain it all to you, even when you've been walking all day.",
  "They're always so pleased when the rain brings us in.",
  "Nothing starts until they've come, so we stand about in the rain and wait.",
  "You could stand at their door all winter and they'd hang a coat on you.",
  "Tell them the road's closed and they'll tell you who they are. It's still closed.",
  "They run the {place} from behind a book. One of us stands at the door and says they're busy.",
  "Whatever we take off them, they won't say what it is, and we don't like to open it.",
  "If one of them's worth all of us, one of them can stand out in the rain.",
  'What they send for looks odd when it comes, but we let it through.',
  'They send us out, and they say where not to look.',
  "When we come by they're all sweeping. We've only ever seen the one broom.",
  'Bring one of them in, and half the road swears he was home in bed.',
  "People we're meant to keep an eye on shouldn't be the ones holding a door open for us.",
  'When something goes missing, folk ask them about it first and us afterwards.',
  "Whenever we turn up they've all just gone out.",
  "There's an old man on their step all day. He starts singing when we turn the corner.",
  "They've no idea what we're talking about, they say, and one of them's wearing our gloves.",
  "They walk slower when we're behind them.",
  "There's always a light in there till we knock.",
  'Some of the neighbours thank us for being out in the wet. Not all at once.',
  'The door they gave us to stand at is a back door.',
  "Doors open when we knock, and shut the moment we've gone.",
  "Everyone's got something worth taking now, so we don't get much sleep.",
  "It's quiet while one of us is standing there. We can't stand there for ever.",
  'Everyone asks us how many more are coming. We only walk the road.',
  "They've turned over our beds so often the dog doesn't get up.",
  "We can't stand about in the road like other people without being asked what we're waiting for.",
  "They have us turn out our pockets, then look hurt when there's nothing in them.",
  'One of them follows us about all day. When it rains we wait for him.',
  'What do they think we keep under the floor?',
  'They know our faces and we know their hours, so nobody has to run.',
  'They run after us. It keeps them warm.',
  'When one of them has to stop us he says sorry first.',
  "They move our bench so they can see down the road. They've been spoken to about it.",
  "You can't stand in a field picking things without one of them coming over to see.",
  'Why do people feel safer when they go past, and call the children in when we do?',
  "They ask if all's well, and they're back on the road before we've thought about it.",
  'They always go past our house in twos.',
  "Who's going to tell them not to shout at first light? We've only just gone to bed.",
  'They stop us on our own road and ask our name. They know our name.',
  "Somebody's forgotten they're out there. We see them from the window, stamping their feet.",
  "They've asked for more blankets than they've got beds.",
  "They've been told to hand their lists in to us, so they hand them in wet.",
  'One of them always draws a duck when he signs for his bread.',
  "Their reports are all blots, and we've never sent one back, because somebody's really tried.",
]);
/** Lines where the night, the pay or the round is somebody else's, or nobody's work. */
export const NO_KEPT_FORCE = Object.freeze([
  "We send their orders round with somebody's mother. They're always polite to her.",
  "They send somebody's nephew round to ask, when they could just give us orders.",
  'If they wanted the {place} they could have it by supper. They come round and chop our wood.',
  'Like anybody else they wait their turn and pay, and they run the {place}.',
  "There's always something they've lost and want us to pay for. How do you lose a ladder?",
  'They could walk off without paying and they never have.',
  "When something we've sold them breaks, they all come round together to show us.",
  "They warn us what's running short before it runs out, and we're not hard on them over dues.",
  'They bring the dues, we count them, they go home.',
  "Boots first, then orders. They've got it the right way round.",
  'In a bad winter we forget their dues and they forget our bill.',
  "They do our mending first, and when the bill's from them it gets paid.",
  "If their work blocks the road, it's us who have to go the long way round.",
  'Sometimes they pay us to come along while they ask for their money.',
  'If we want it done without grumbling, they go round and ask for us.',
  "When they ask us to be gentle with someone, we are. They've sat all night with our dying.",
  "They'll sit up all night with a drunk we'd have left where he was.",
  "They want the road cleared for them, and we've told them to go round.",
  'We were brought up to get out of their way, and now they go round us.',
  "They tell us what's round the bend before they send us there.",
  "They're not to light anything after dark without asking. They think that's funny.",
  "When there's a smell we go round and open their windows for them.",
  'People leave a gap round them, so one of us walks in it.',
  "Are they dangerous? They've always paid for what they broke.",
  'Nobody ever saw a thing. Then one of them says good night to you by name.',
  'We walk round them when they start talking about some old agreement.',
  'When they send a paper round, we send somebody big round with it.',
  'When the dogs start barking at night, the neighbours look over at our door.',
  "When we say how it's going to be, all the neighbours come round to talk about it.",
  "Visitors step round us to get to whoever matters, and we're the ones in charge.",
  'When we shout in the night, doors open.',
  "Somebody's grandmother told us off for not saluting them properly.",
  "They go about on their own at night, and they've never needed us along.",
  "We're sent round to see it's been done for them, and it was done yesterday.",
  "If they wanted a crowd they'd have to send us round to fetch one.",
  'Folk salute them with their mouths full.',
  "Everybody's giving orders at once, and not one of them can say who's paying.",
  'They march well. We hate that they march well.',
  'They come to teach our boys the sword, and they go round by the kitchen.',
  'The most exciting thing all night was an owl.',
  'We put a notice up and wait round the corner to see if any of them stop.',
  'Nobody asks them what they think. When we do, they look round first.',
]);
const KEPT_TOO = new Set(KEPT_FORCE_TOO);
const NOT_KEPT = new Set(NO_KEPT_FORCE);
/** Whether a line tells of a force that is kept and paid. @param {string} speaker @param {string | null} of the one spoken of in `pairs` @param {string} line as it is written @returns {boolean} */
export const speaksOfKeptForce = (speaker, of, line) => (speaker === 'military' || of === 'military') && (KEPT_TOO.has(line) || (KEPT_FORCE.test(line) && !NOT_KEPT.has(line)));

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
  const force = defenceOf(/** @type {Parameters<typeof defenceOf>[0]} */ (settlement));
  const kept = !houses.length || force.garrison || force.watch || force.militia || force.mercenary;
  const gravesOutside = has(GROUND_OUTSIDE) || !has(GROUND);
  return (speaker, of, line) => (stands || !namesTheirHouse(speaker, of, line)) && !(small && namesStreets(line)) && (gravesOutside || line !== GRAVES_OUTSIDE)
    && (kept || !speaksOfKeptForce(speaker, of, line))
    && !((speaker === 'artisans' || of === 'artisans') && !NOBODYS.has(line) && lacking.some((craft) => craft.says.test(line)));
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
