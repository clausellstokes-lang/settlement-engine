/**
 * domain/display/moodOfPlace.js: ONE PLACE KEEPS TO ONE SIDE (the four points of 2026-12-25, docs/chair/2026-12-25/slips/STATE-place.md).
 * The arrival scene, the sentence of character and Daily life are drawn each alone, and several of their lines speak of the same sense:
 * how loud the place is, how full its streets are, how clean it is, how it takes a stranger. Here each such line has its side, and two
 * lines on opposite sides are not both said: what a crisis, the law or a trade brings about stands, and the line that only gives colour
 * takes another line of its own table, without a draw.
 *
 * THE SIDES: `voices` (people loud in the open), `din` (a loud market, a loud road), `work` (a trade heard over the whole place), `busy`;
 * against them `hushed` (people speak low), `kept in` (the streets quiet because of fear or a ruler), `still` (the whole place quiet).
 * `hurried` and `unhurried` are its pace; `open` and `closed`, how strangers are met; `clean` and `foul`, the ground underfoot; `strange` and `ordinary`, what the eye meets.
 *
 * What a maker wrote is no line of these tables. Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/moodOfPlace.test.js
 */
import { standsToday } from './standsToday.js';

/** @typedef {'voices' | 'din' | 'work' | 'busy' | 'hushed' | 'kept in' | 'still' | 'open' | 'closed' | 'clean' | 'foul' | 'strange' | 'ordinary' | 'hurried' | 'unhurried'} Side */

/** Which sides cannot both be said of one place. @type {ReadonlyArray<readonly [Side, ReadonlyArray<Side>]>} */
const AGAINST = Object.freeze([
  ['voices', ['hushed', 'kept in', 'still']], ['din', ['kept in', 'still']], ['work', ['still']], ['busy', ['kept in', 'still']],
  ['open', ['closed']], ['clean', ['foul']], ['strange', ['ordinary']], ['hurried', ['unhurried']],
]);

/** @param {Iterable<Side>} mine @param {ReadonlySet<Side>} held @returns {boolean} whether a line of these sides denies one already said */
export function sidesClash(mine, held) {
  const own = [...mine];
  return AGAINST.some(([one, others]) => (own.includes(one) && others.some((o) => held.has(o))) || (held.has(one) && others.some((o) => own.includes(o))));
}

/** What a crisis makes of the place, as its own pages tell it. @type {Readonly<Record<string, ReadonlyArray<Side>>>} */
const CRISIS_SIDES = Object.freeze({
  famine: ['kept in'], occupied: ['kept in', 'hushed'], politically_fractured: ['hushed'], recently_betrayed: ['hushed', 'closed'],
  insurgency: ['kept in', 'hushed'], plague_onset: ['kept in', 'closed'], under_siege: ['hushed', 'closed'],
});

/** A line that stands, by enough of its words to be that line and no other. @type {ReadonlyArray<readonly [RegExp, ReadonlyArray<Side>]>} */
const STANDS = Object.freeze([
  // the road in, and the crises' own scenes
  [/'s market carries out to the road, all voices and animals\b/, ['din']],
  [/'s market day is noisy and crowded\b/, ['din', 'busy']],
  [/\bkeep their own fires low and their voices down\b/, ['hushed']],
  [/ is quiet and hungry\. Rationing markers\b/, ['kept in']],
  [/ is quieter than it should be\. People here have learned to be careful\b/, ['kept in', 'hushed']],
  [/\bwatch the street from their doorways and lower their voices as you pass\b/, ['hushed', 'closed']],
  [/\bthe market sounds busy\b|\bits market busy\b|\bThe market is busy enough\b/, ['busy']],
  [/'s streets are clean, its market\b|\bthe streets clean enough\b|\bthe streets are swept and the guards\b/, ['clean']],
  [/ is friendly\. Everyone you meet is helpful\b/, ['open']],
  // the trades
  [/\bHammering from the forges carries all over\b|\bthe anvils ring all day long\b|\bA smithy can be heard at work down most\b|\bHammering echoes throughout\b|\bThe ring of hammer on anvil carries over\b/, ['work']],
  [/\bSaws can be heard in one yard after another all day\b|\bthe workings can be heard all day\b|\bThe lowing of penned cattle carries across\b|\bcrowd the edge of the settlement, full and noisy\b/, ['work']],
  [/ is loud with horses being shod\b/, ['din']],
  [/\bHooves and wheels fill the road\b|\bPilgrims caught here by the siege crowd the stalls\b/, ['busy']],
  [/\bDownwind of the tanning pits the air turns sharp\b|\bYou smell the tannery long before\b|\bHides are drying on frames, and they stink\b|\bA sour reek drifts over the rooftops\b|\bThe reek of the tanning pits hangs\b|\beverything smells of the pits\b/, ['foul']],
  [/\bThe lane is all hoofprints and dung\b|\band the pens stink\b|\bA fine grey dust from the workings settles on every doorstep\b|\bthe dust of fired clay is on everything\b/, ['foul']],
  [/\bAn upper [w]indow glows faintly\b|\bA lamp that burns without oil\b|\bdone here that the air prickles\b|\bMagic is a trade in\b|\bMagic is still a trade in\b|\bSigils are scratched into door frames\b|\bwalk round a chalked circle\b|\btalk about spells as plainly\b|\bin a colour no lamp gives\b|\bscrubbed a chalked circle\b|\bA single sign offers enchanting\b|\bwhen somebody mentions a spell\b/, ['strange']],
  [/\bThings still grow wrong on one patch\b|\bolder stones shimmer faintly\b|\ba tree twisted out of all shape\b/, ['strange']],
  // the law and the danger
  [/\band people stop talking near them\b|\bread aloud to a silent crowd\b|\bkeep their eyes down and speak low\b/, ['hushed']],
  [/\bPapers are checked at the edge of the settlement\b|\band watch anyone they do not know\b/, ['closed']],
  [/\bPeople walk quickly and do not stop to talk to anyone they do not know\b/, ['closed', 'hurried']],
  // the market a mother speaks of, in Daily life
  [/\bin the crowd at\b/, ['busy']],
  // the sentence of character
  [/\bpeople here still watch strangers and mind what they say\b/, ['closed']],
  [/\bVisitors find the people here too cautious\b|\boutsiders take it for coldness\b/, ['closed']],
]);

/**
 * A line of the arrival scene that gives way: its whole sentence, its sides, and the line of the same table said in its place.
 * @type {ReadonlyArray<readonly [RegExp, ReadonlyArray<Side>, string]>}
 */
export const GIVES_WAY = Object.freeze([
  [/Stallholders call their wares over the noise of the market\./, ['din'], 'A child weaves between the stalls with a basket bigger than she is.'],
  [/The market is loud with haggling long before noon\./, ['din'], 'A child weaves between the stalls with a basket bigger than she is.'],
  [/Pilgrims crowd the road in, and every second stall sells candles, tokens or someone's blessing\./, ['busy'], 'Someone has left fresh flowers at a small shrine set into a wall.'],
  // the people, by culture
  [/People argue in the open, loudly, and seem to enjoy it\./, ['voices'], 'Two men shake hands on a bargain and then, to be sure, have it written down.'],
  [/People call greetings across the lane and ask after each other's families\./, ['voices'], 'Two neighbours clasp hands on a promise at the roadside, in front of a witness.'],
  [/A household is feeding passing travellers at its door, where everyone can see\./, ['open'], 'Two neighbours clasp hands on a promise at the roadside, in front of a witness.'],
  [/Travellers are offered water before anyone asks their business\./, ['open'], 'Two partners go over their accounts in a courtyard with a mediator sitting between them.'],
  [/People argue law in the open as freely as they trade\./, ['voices'], 'Several neighbours are up on a roof together, mending it.'],
  [/People stand about at the well, trading news\./, ['voices'], "A cup of water stands on a windowsill for the household's dead."],
  [/A work party heads out together, singing, with tools on their shoulders\./, ['voices'], "A cup of water stands on a windowsill for the household's dead."],
  [/The people who speak for each lane of stalls are all talking at once\./, ['voices'], 'Three generations of one family sit at the same work in one doorway, the youngest watching the oldest.'],
  [/A caravan broker shouts terms to a line of laden animals and the people leading them\./, ['voices'], 'A pair of pack animals stands in a yard, unladen, while their keeper mends a strap.'],
  [/A guest is handed a cup, and only then asked about business\./, ['open'], 'A pair of pack animals stands in a yard, unladen, while their keeper mends a strap.'],
  [/Two citizens argue a point of law loudly enough for the neighbours to stop and listen\./, ['voices'], 'A young man practises a speech under his breath as he walks, stopping now and then to try a line again.'],
  [/A patron is standing drinks for the whole room, loudly\./, ['voices'], 'A young man practises a speech under his breath as he walks, stopping now and then to try a line again.'],
  [/A singer stands at a compound's gate and calls out a family's praise names until someone inside sends out a gift\./, ['voices'], 'Kola nuts are broken and shared round before anyone speaks of business.'],
  // plenty
  [/Doorsteps are swept, shutters are painted, and the brass on more than one door has been polished\./, ['clean'], 'A new cart stands in a yard with its paint barely dry, and its owner is walking round it.'],
]);

/** The lines whose words claimed more than their own subject, said so that both hold. @type {ReadonlyArray<readonly [RegExp, string]>} */
const SAID_NARROWER = Object.freeze([
  [/People argue politics in the open, loudly, and seem to enjoy it\./, 'People argue in the open, loudly, and seem to enjoy it.'], // what they argue about is another page's: the politics nobody here speaks of
  [/The lanes are quiet, and nobody is hammering today\./, 'Nobody is hammering today.'],
  // R2 PERSONS, class 4: a crisis's scene says what a traveller meets, never that the whole place has none left
  [/There are no dogs in (.+?) any more, and nobody in the settlement will talk about it\./, 'No dog barks on the way into $1, and nobody in the settlement will talk about it.'],
  [/^(.+?)'s young men have left\. The stalls and the fields of .+? are worked by the old, /, "Most of $1's young men have left. The stalls and the fields are worked mostly by the old, "],
  [/^The horses in (.+?)'s paddocks are old, or lame, or foals\. Every sound animal of working age has a receipt where it used to be, /, "Most of the horses in $1's paddocks are old, or lame, or foals. Where the sound ones stood there is a receipt now, "],
]);

/** The scene in which no dog is heard, and the lines of the same page that meet one, each with the line of its own table said instead. */
export const NO_DOG_BARKS = /\bNo dog barks on the way into /;
/** @type {ReadonlyArray<readonly [RegExp, string]>} */
const DOGS_MET = Object.freeze([
  [/The dogs here still run to meet anyone coming up from the water, and get little for it these days\./, 'A gutting knife hangs by more than one doorway, and few of them have seen much use of late.'],
  [/Even the dogs here smell of fish\./, 'A gutting knife hangs by more than one doorway, and few of them have seen much use of late.'],
  [/A dog drives a handful of animals across the road, and you wait for them\./, 'You can smell the byres from here.'],
]);

/** The road in that calls the place ordinary, and the same said without it where the eye meets magic. */
const AN_ORDINARY_PLACE = /^(.+?) is an ordinary place\. People live there and work and argue and sleep\./;

/** The marks of a divided faith, each with what a place of one congregation shows. @type {ReadonlyArray<readonly [RegExp, string]>} */
const ONE_CONGREGATION = Object.freeze([
  [/Two congregations keep to their own sides of the lane on holy days\./, 'Someone points out two houses whose families once fell out over the faith.'],
  [/Symbols of two different observances are painted on neighbouring doors, each a little larger than the last\./, 'The sign of another observance still shows through the paint on an old door.'],
]);
const SHRINE_PAINTED = /A shrine has been scrubbed clean of one faith's marks and painted with another's\./;
const PILGRIMS_STILL = /Pilgrims still come through on the old route, and buy from the stalls along the road\./;

/** @typedef {{ tier?: unknown, stress?: unknown, arrivalScene?: unknown, economicState?: { safetyProfile?: { safetyLabel?: unknown } | null, incomeSources?: unknown } | null, config?: { tradeRouteAccess?: unknown } | null, history?: { historicalCharacter?: unknown, currentTensions?: unknown } | null }} Record_ */

/** @param {string} text @returns {Side[]} */
const sidesSaidIn = (text) => STANDS.flatMap(([re, sides]) => (re.test(text) ? [...sides] : []));

/** @param {unknown} rows @returns {string[]} the kinds of a list of the record's, or of its one row */
const kindsOf = (rows) => (Array.isArray(rows) ? rows : rows ? [rows] : []).map((x) => String(/** @type {{ type?: unknown } | null} */ (x)?.type ?? '')).filter(Boolean);

/** What the record itself makes of the place: its crises, its law, its character. @param {Record_ | null | undefined} s @returns {Set<Side>} */
function sidesOfRecord(s) {
  /** @type {Set<Side>} */
  const held = new Set();
  for (const kind of kindsOf(s?.stress)) for (const side of CRISIS_SIDES[kind] || []) held.add(side);
  if (/^controlled/i.test(String(s?.economicState?.safetyProfile?.safetyLabel ?? ''))) { held.add('kept in'); held.add('hushed'); held.add('closed'); }
  for (const side of sidesSaidIn(String(s?.history?.historicalCharacter ?? ''))) held.add(side);
  return held;
}

/** The income lines of a trade, by the trade the arrival scene speaks of. @type {Readonly<Record<string, RegExp>>} */
const INCOME_OF = Object.freeze({
  fish: /fish|catch|harvest of the (?:sea|river)/i, cloth: /wool|textile|cloth|silk|linen|dye/i, animals: /livestock|cattle|sheep|wool|dairy|herd|pastur/i, pilgrims: /pilgrim|shrine/i,
  stone: /stone|quarr|coal|ore\b|metal sales|gem|mining|marble/i, magic: /spell|enchant|arcane|magic|alchem|potion/i, metal: /iron|metal|arms|weapon|smith/i, ale: /ale\b|beer|brew|mead/i,
  hides: /hide|leather|tann|fur\b|pelt/i, wood: /timber|wood|lumber|plank/i, kilns: /potter|brick|glass|charcoal|clay|kiln|ceramic/i, horses: /horse|haul|cart|caravan|transit|toll/i, herbs: /herb|spice|medicin|remed/i,
});

/** Whether a trade is a large part of what the place lives on: one of the first two lines of its income, or a tenth of it. @param {string} trade @param {Record_ | null | undefined} settlement @returns {boolean} */
function livesBy(trade, settlement) {
  const rows = settlement?.economicState?.incomeSources;
  if (!Array.isArray(rows)) return true; // a record without its incomes answers nothing: the line stands
  const share = (/** @type {any} */ r) => Number(r?.percentage) || 0;
  const mine = [...rows].sort((x, y) => share(y) - share(x)).map((r, i) => ({ r, i })).filter(({ r }) => INCOME_OF[trade].test(String(r?.source ?? '')));
  return mine.some(({ i }) => i < 2) || mine.reduce((sum, { r }) => sum + share(r), 0) >= 10;
}

/**
 * The sentences that take one trade for the whole life of the place (round 1 of 2026-12-25, place.md class 5): each is said where the trade
 * is a large part of the income, and elsewhere the line beside it, which any place with the trade can bear.
 * @type {ReadonlyArray<readonly [string, RegExp, string]>}
 */
export const TRADE_FOR_THE_PLACE = Object.freeze([
  ['fish', /Racks of drying fish line the way in, and the smell of salt and catch is everywhere\./, 'A rack of drying fish stands beside the way in.'],
  ['fish', /Half of [^.]+? seems to be gutting, salting or selling fish\./, 'Someone is gutting fish in a doorway, and the gulls are watching.'],
  ['fish', /Half of ([^.]+?) has worked with fish all its life, and now there is almost none\./, 'Some people in $1 work with fish, and now there is almost none.'],
  ['fish', /Whatever people in ([^.]+?) are talking about, they end up talking about fish\./, 'Some people in $1 work with fish, and their clothes smell of it.'],
  ['fish', /Sooner or later people in [^.]+? talk about fish, and lately about how few there are\./, 'Someone is mending a net, and says that there are few fish to catch.'],
  ['fish', /A gutting knife hangs by more than one doorway, its blade worn thin with use\./, 'A gutting knife hangs by a doorway, its blade worn thin with use.'],
  ['fish', /A gutting knife hangs by more than one doorway, and few of them have seen much use of late\./, 'A gutting knife hangs by a doorway, and it has not seen much use of late.'],
  ['fish', /Even the dogs here smell of fish\./, 'A dog is asleep on a heap of fishing net.'],
  ['cloth', /Nearly every shutter in ([^.]+?) has a loom going behind it\./, 'A loom is going behind a shutter somewhere in $1.'],
  ['cloth', /Bolts of cloth hang drying in long bright strips across the yards\./, 'A few lengths of cloth hang drying in a yard.'],
  ['animals', /Drovers push their herds along the road, and the pens stink\./, 'A few animals stand in a pen beside the road.'],
  ['animals', /The lowing of penned cattle carries across ([^.]+?) at every hour\./, 'Only a few cattle low in the pens of $1.'],
  ['animals', /Hurdles and holding pens crowd the edge of the settlement, full and noisy\./, 'Hurdles and holding pens stand along the edge of the settlement, most of them empty.'],
  ['pilgrims', /Pilgrims crowd the road in, and every second stall sells candles, tokens or someone's blessing\./, 'A stall sells candles and tokens to anyone who has come to pray.'],
  ['pilgrims', /Pilgrims in travel-stained cloaks queue patiently for their turn at the holy places\./, 'A visitor in a travel-stained cloak is waiting to go in and pray.'],
  ['pilgrims', /Pilgrims caught here by the siege crowd the stalls for candles, tokens or someone's blessing\./, 'A pilgrim caught here by the siege is buying a candle at a stall.'],
  ['pilgrims', /Pilgrims the siege has kept from going home queue patiently for their turn at the holy places\./, 'A pilgrim the siege has kept from going home is waiting to go in and pray.'],
  ['stone', /Laden carts from the workings grind along the road one behind another\./, 'A laden cart or two comes down from the workings in a day, and no more.'],
  ['magic', /People in the lanes of [^.]+? talk about spells as plainly as about the weather\./, 'A lamp that burns without oil lights a doorway off the lane.'],
  ['magic', /Magic is a trade in ([^.:]+?) like any other: signs offer enchanting and identification by the hour\./, 'One sign in $1 offers enchanting by the hour.'],
  ['magic', /Magic is still a trade in ([^.:]+?): the signs still offer it by the hour, but the work is slow( and dear)? for want of what it takes\./, 'One sign in $1 still offers enchanting, but the work is slow for want of what it takes.'],
  ['magic', /So much spellwork is done here that the air prickles\./, 'Someone here works spells, and the air prickles outside the door.'],
  ['metal', /Hammering echoes throughout ([^.]+?), and most of it is blades being made\./, 'There is hammering at a forge in $1, where a blade is being made.'],
  ['ale', /(?<=^|[.!?] )([^.!?]+?) smells of malt from one end to the other\./, 'The sweet, heavy smell of malt hangs over the lane.'],
  ['ale', /Barrels are stacked by every doorway, and the carts on the road out are loaded with more\./, 'Barrels are stacked by the brewhouse door, and a cart is being loaded with more.'],
  ['ale', /Barrels are stacked by every doorway, all of them to be drunk here\./, 'Barrels are stacked by the brewhouse door, all of them to be drunk here.'],
  ['hides', /Frames of drying leather line the lanes, and everything smells of the pits\./, 'Hides are drying on frames, and they stink.'],
  ['wood', /Saws can be heard in one yard after another all day\./, 'Someone is sawing wood in a yard.'],
  ['wood', /The smell of sawn timber is everywhere in [^.]+?, and so is the sawdust\./, 'The rasp of a saw and the smell of fresh-cut wood come from a workshop yard.'],
  ['kilns', /The kilns are lit all day, and their heat is in every lane\./, 'You feel the heat of a kiln from across the lane.'],
  ['horses', /Hooves and wheels fill the road, and the yards are crowded with teams changing over\./, 'The smell of horses and hay comes from the stables.'],
  ['horses', /(?<=^|[.!?] )([^.!?]+?) is loud with horses being shod, sold, hired and fed at all hours\./, 'An ostler leads a tired horse past you towards the trough.'],
  ['herbs', /Every other doorway seems to sell a remedy for something\./, 'Someone is grinding something pungent behind an open shutter.'],
  ['herbs', /Spice and drying herbs scent every lane, and the stalls are piled with them\./, 'A few bundles of drying herbs hang by the stalls, and you can smell them from the lane.'],
]);
/** The crowd of pilgrims comes by a road: no place cut off from every route has one. */
const PILGRIMS_BY_ROAD = 'pilgrims';

/** The scene's lines that say what people here talk about. */
const TALK_OF_ONE_THING = /\bthey end up talking about fish\b|\btalk about fish, and lately\b|\btalk about spells as plainly\b/;
/** What a visitor says of the power that all the talk comes round to: not beside a scene in which the talk is of a trade. */
const TALK_OF_A_POWER = 'P14';

/**
 * The arrival scene as it prints: each sentence beside the rest of the scene and beside the record.
 * @param {string} scene the stored scene @param {Record_ | null | undefined} settlement @returns {string}
 */
export function arrivalShown(scene, settlement) {
  let out = scene;
  for (const [re, said] of SAID_NARROWER) out = out.replace(re, said);
  if (NO_DOG_BARKS.test(out)) for (const [re, said] of DOGS_MET) out = out.replace(re, said);
  for (const [trade, re, said] of TRADE_FOR_THE_PLACE) {
    if (re.test(out) && (!livesBy(trade, settlement) || (trade === PILGRIMS_BY_ROAD && settlement?.config?.tradeRouteAccess === 'isolated'))) out = out.replace(re, said);
  }
  const stands = standsToday(settlement);
  for (const [re, said] of ONE_CONGREGATION) if (re.test(out) && !stands('two congregations')) out = out.replace(re, said);
  if (SHRINE_PAINTED.test(out) && !stands('holy place')) out = out.replace(SHRINE_PAINTED, 'The sign of another observance still shows through the paint on an old door.');
  if (PILGRIMS_STILL.test(out) && !stands('holy place')) out = out.replace(PILGRIMS_STILL, 'Pilgrim badges are nailed above doorways, collected over years.');
  const held = sidesOfRecord(settlement);
  for (const side of sidesSaidIn(out)) held.add(side);
  if (held.has('strange')) out = out.replace(AN_ORDINARY_PLACE, 'People live in $1 and work and argue and sleep.');
  for (const [re, sides, instead] of GIVES_WAY) {
    if (!re.test(out)) continue;
    if (sidesClash(sides, held)) out = out.replace(re, () => instead);
    else for (const side of sides) held.add(side);
  }
  return out;
}

/** @type {WeakMap<object, Set<Side>>} */
const MEMO = new WeakMap();
/** The crises that nobody can see from the street; under any other no visitor finds the place an ordinary one. */
const UNSEEN_CRISES = Object.freeze(['infiltrated', 'indebted']);
/** The quarrel that is carried on in the open, each dispute louder than the last. */
const LOUD_QUARREL = 'popular_uprising';
/** A place of this size has no quiet streets by day. */
const BUSY_SIZES = Object.freeze(['city', 'metropolis']);

/** The sides the place is on: its record's, its size's and its arrival scene's, as printed. @param {Record_ | null | undefined} settlement @returns {ReadonlySet<Side>} */
export function sidesOfPlace(settlement) {
  if (!settlement || typeof settlement !== 'object') return new Set();
  const known = MEMO.get(settlement);
  if (known) return known;
  const held = sidesOfRecord(settlement);
  if (BUSY_SIZES.includes(String(settlement.tier))) held.add('busy');
  if (kindsOf(settlement.stress).some((kind) => !UNSEEN_CRISES.includes(kind))) held.add('strange');
  if (kindsOf(settlement.history?.currentTensions).includes(LOUD_QUARREL)) held.add('voices');
  if (typeof settlement.arrivalScene === 'string') {
    const scene = arrivalShown(settlement.arrivalScene, settlement);
    for (const side of sidesSaidIn(scene)) held.add(side);
    for (const [re, sides] of GIVES_WAY) if (re.test(scene)) for (const side of sides) held.add(side);
  }
  MEMO.set(settlement, held);
  return held;
}

/** What a visitor says of the place (`data/dailyLife/outsiderImpressions.js`), by the line's id and its side. @type {Readonly<Record<string, ReadonlyArray<Side>>>} */
export const OUTSIDER_SIDES = Object.freeze({
  O0: ['still', 'ordinary'], O1: ['still', 'ordinary', 'unhurried'], O2: ['ordinary'], O3: ['ordinary'], ES0: ['still'],
  US1: ['closed'], SI1: ['closed'], PL0: ['closed'], PL1: ['closed'], PL2: ['closed'],
});

/** Said where every ordinary line of the table is on the other side. */
export const NO_SIDE_LINE = Object.freeze({ id: 'O7', text: 'A visitor needs a day or two here to learn who is who.', needs: Object.freeze([]) });

/**
 * A branch's lines that keep to the place's side. The ordinary branch says its line without a side where none is left; any other keeps
 * its lines, which a danger or a want of the record brought about.
 * @template {{ id: string, text: string }} L
 * @param {ReadonlyArray<L>} lines @param {string} branch @param {Record_ | null | undefined} settlement
 * @param {string} [heard] what the other lines of Daily life have said already @returns {ReadonlyArray<L>}
 */
export function linesOnItsSide(lines, branch, settlement, heard = '') {
  const held = new Set([...sidesOfPlace(settlement), ...sidesSaidIn(heard)]);
  const scene = settlement?.arrivalScene;
  const talk = typeof scene === 'string' && TALK_OF_ONE_THING.test(arrivalShown(scene, settlement));
  const left = lines.filter((l) => !(talk && l.id === TALK_OF_A_POWER) && !sidesClash(OUTSIDER_SIDES[l.id] || [], held));
  if (left.length || !lines.length) return left.length === lines.length ? lines : left;
  return branch === 'ordinary' ? [/** @type {L} */ (/** @type {unknown} */ (NO_SIDE_LINE))] : lines;
}
