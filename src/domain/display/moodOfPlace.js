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
  [/\bAn upper window glows faintly\b|\bA lamp that burns without oil\b|\bdone here that the air prickles\b|\bMagic is a trade in\b|\bMagic is still a trade in\b|\bSigils are scratched into door frames\b|\bwalk round a chalked circle\b|\btalk about spells as plainly\b/, ['strange']],
  [/\bThings still grow wrong on one patch\b|\bolder stones shimmer faintly\b|\ba tree twisted out of all shape\b/, ['strange']],
  // the law and the danger
  [/\band people stop talking near them\b|\bread aloud to a silent crowd\b|\bkeep their eyes down and speak low\b/, ['hushed']],
  [/\bPapers are checked at the edge of the settlement\b|\band watch anyone they do not know\b/, ['closed']],
  [/\bPeople walk quickly and do not stop to talk to anyone they do not know\b/, ['closed', 'hurried']],
  // the market a mother speaks of, in Daily life
  [/\bin the crowd at\b/, ['busy']],
  // the sentence of character
  [/\bpeople here still watch strangers and mind what they say\b/, ['closed', 'hushed']],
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
  [/People call greetings across the lane and ask after each other's families\./, ['voices', 'open'], 'Two neighbours clasp hands on a promise at the roadside, in front of a witness.'],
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

/** @typedef {{ tier?: unknown, stress?: unknown, arrivalScene?: unknown, economicState?: { safetyProfile?: { safetyLabel?: unknown } | null } | null, history?: { historicalCharacter?: unknown, currentTensions?: unknown } | null }} Record_ */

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

/**
 * The arrival scene as it prints: each sentence beside the rest of the scene and beside the record.
 * @param {string} scene the stored scene @param {Record_ | null | undefined} settlement @returns {string}
 */
export function arrivalShown(scene, settlement) {
  let out = scene;
  for (const [re, said] of SAID_NARROWER) out = out.replace(re, said);
  if (NO_DOG_BARKS.test(out)) for (const [re, said] of DOGS_MET) out = out.replace(re, said);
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
  const left = lines.filter((l) => !sidesClash(OUTSIDER_SIDES[l.id] || [], held));
  if (left.length || !lines.length) return left.length === lines.length ? lines : left;
  return branch === 'ordinary' ? [/** @type {L} */ (/** @type {unknown} */ (NO_SIDE_LINE))] : lines;
}
