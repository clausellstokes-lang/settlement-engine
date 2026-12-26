/**
 * domain/display/forceTruths.js: WHAT THE LINES ON ORDER AND DEFENCE PRESUME OF A FORCE, READ ONCE (ROUND 2, force, 2026-12-25;
 * docs/chair/2026-12-25/round-2/force.md). A line that names organized crime, or a hall that sends out fighters, asks one of these where it
 * is printed. Each reads the record as the page is handed it, so a page that withholds a house names nothing by it.
 *
 * Pure: no randomness, no clock, no write. The stored lines stay as drawn.
 * @enforced-by tests/domain/coherence/round2Force.test.js
 */
import { criminalStructureKeyOf } from '../facts/criminalStructureKey.js';
import { standingDefenseForces } from '../institutions/defenseInstitutionBuckets.js';
import { crisisOf } from '../facts/crisisKind.js';
import { lawBandOf } from '../facts/lawBand.js';
import { defenseFactsOf } from '../defense/defenseFacts.js';
import { tooFewHands } from '../facts/worksManned.js';
import { institutionDisplayNameShownIn } from './institutionDisplayNameShown.js';

// ── 3: IS CRIME HERE ORGANIZED ──
/** Whether the page says that crime here is organized, in one ring or loosely; chance thieves and a lone fence are not. @param {any} r @returns {boolean} */
export const organizedCrimeStands = (r) => ['organized', 'semi-organized'].includes(String(criminalStructureKeyOf(r)));

/** The stored sentences that presume a ring, and what each says where none stands. @type {ReadonlyArray<readonly [string, string]>} */
const NAMES_A_RING = Object.freeze([
  Object.freeze(/** @type {const} */ (['Residents protect themselves through community networks or tribute paid to whoever controls their street.', 'Residents protect themselves through community networks.'])),
  Object.freeze(/** @type {const} */ (['Residents protect themselves through their neighbours, or by paying whoever is strongest.', 'Residents protect themselves through their neighbours.'])),
  Object.freeze(/** @type {const} */ (['The mercenary company behaves like one more gang.', 'The mercenary company behaves like a gang.'])),
  Object.freeze(/** @type {const} */ ([' With a working court, organized crime treads carefully.', ' There is a working court, and thieves know it.'])),
]);
/** And the one that says no ring has taken hold, beside one that has. */
const NO_HOLD = ' Offenders are tried at the court, and that keeps organized crime from taking hold.';
const HOLD_TAKEN = ' Offenders are tried at the court, though that has not kept organized crime out.';

/** @template T @param {T} text @param {any} r @returns {T} */
export function crimeNamedAsItStands(text, r) {
  if (typeof text !== 'string') return text;
  /** @type {string} */ let out = text;
  if (out.includes(NO_HOLD)) return /** @type {T} */ (/** @type {unknown} */ (organizedCrimeStands(r) ? out.replace(NO_HOLD, HOLD_TAKEN) : out));
  if (NAMES_A_RING.some(([was]) => out.includes(was)) && !organizedCrimeStands(r)) for (const [was, is] of NAMES_A_RING) out = out.replace(was, is);
  return /** @type {T} */ (/** @type {unknown} */ (out));
}

// ── 7: A HALL THAT SENDS OUT FIGHTERS ──
/** The clauses that name a charter hall, said only where one stands: a hireling hall hires out torchbearers and porters. */
const HALL_CLAUSES = Object.freeze(/** @type {RegExp[]} */ ([
  / The adventurers' charter hall handles threats the watch cannot\./, / The adventurers' charter hall takes the jobs that need hunters\./,
  / The charter hall deals with threats from outside and leaves this alone\./,
]));
/** The guard's line where the hall was taken for the force that keeps order, whatever the purse made of it. */
const HALL_KEEPS_ORDER = /^The adventurers' charter hall (?:sends people out against threats\. It deals with monsters and serious trouble, but seldom with ordinary crime\.|takes [^.]+\.)/;
/** The writer's own lines of a place with no force: with a court house, under an occupation (its first sentences), and with neither. @param {any} r @returns {string} */
const nobodyKeepsOrder = (r) => (crisisOf(r).has('occupied') ? 'Nobody from here is paid to keep order; the occupiers see to that themselves.'
  : defenseFactsOf(r).hasCourthouse ? 'There is no watch, only a court.' : 'There is no watch and nobody in charge of order; people look after themselves and their own.');

/** @template T @param {T} text @param {any} r @returns {T} */
export function hallAsItStands(text, r) {
  if (typeof text !== 'string' || !/charter hall/.test(text) || standingDefenseForces(r).charter.present) return text;
  const out = HALL_CLAUSES.reduce((said, re) => said.replace(re, ''), String(text)).replace(HALL_KEEPS_ORDER, () => nobodyKeepsOrder(r))
    .replace(/\bOffenders the adventurers' charter hall catches\b/, 'Offenders who are caught');
  return /** @type {T} */ (/** @type {unknown} */ (out));
}

/** Whether anybody from here is under arms: a garrison, a militia, a watch or a hired company. @param {any} r @returns {boolean} */
const forceKept = (r) => { const f = standingDefenseForces(r); return f.garrison.present || f.militia.present || f.watch.present || defenseFactsOf(r).hasMercenary; };

/**
 * THE GUARD THAT IS NOT THERE: the writer takes walls, a citadel or a hireling hall for an armed house, and where no force stands beside them its
 * line speaks of "the local guard". Nobody keeps order there, and the line says so.
 * @template T @param {T} text @param {any} r @returns {T}
 */
export function guardAsItStands(text, r) {
  if (typeof text !== 'string' || !/\blocal guard\b/.test(text) || forceKept(r)) return text;
  return /** @type {T} */ (/** @type {unknown} */ (nobodyKeepsOrder(r)));
}
/** The first words of every line for a place with no watch, with a court alone, or with a quarrel that nobody paid settles, as drawn or as the law's band leaves them. */
const NO_WATCH = /^(?:There is no watch\b|Nobody (?:here|from here) is paid to keep order\b)/;
const KNOWN_THIEF = ' A thief is known by name within a day, and everyone shuns them until they make it right.';
const QUARREL = ' A quarrel goes to the heads of the oldest families, and most are settled before they come to blows.';
/**
 * No watch, beside occupiers who keep order (`safetyLineTruth.js :: NO_WATCH_OCCUPIED`): that sentence stands for the old families', the neighbours' and
 * the court's. What people do about a thief they know, and whom they take a quarrel to, is said after it in a small place while the law answers a wrong.
 * @param {string} text @param {any} r @returns {string}
 */
function noWatchUnderOccupiers(text, r) {
  const small = ['thorp', 'hamlet', 'village'].includes(String(r?.tier)) && !/court/.test(text) && lawBandOf(r) !== 'collapsed';
  const blows = /though many come to blows first\./.test(text) || /^(?:Dangerous|Critical|Desperate)\b/.test(String(r?.economicState?.safetyProfile?.safetyLabel ?? ''));
  return `${nobodyKeepsOrder(r)}${!small ? '' : text.includes(KNOWN_THIEF) ? KNOWN_THIEF : blows ? QUARREL.replace('and most are settled before they come to blows', 'though many come to blows first') : QUARREL}`;
}
/** The militia alone, whose two lines never asked for the occupiers; each in the writer's words for a force under them. */
const MILITIA_ALONE = /^The (citizen militia) (?:is well organized and willing, because its people are defending their own homes\. They are not practised at patrolling, but they know every lane\.|musters when it is needed but cannot patrol every day\. Its volunteers have other work\. They turn up in a crisis, but not for everyday crime\.)/;
/**
 * THE GUARD WHERE OCCUPIERS KEEP ORDER: whoever of the place is under arms walks the rounds they allow, in the writer's words for an occupation
 * (`safetyLineTruth.js :: patrolTwin`), and where nobody is, the occupiers see to order themselves. A siege beside the occupation was asked first, so its line
 * had the place's own force held for the defence. The clause on the gates is answered last of all, by `gatesAsTheyStand`.
 * @template T @param {T} text @param {any} r @returns {T}
 */
export function guardUnderOccupiers(text, r) {
  if (typeof text !== 'string' || !crisisOf(r).has('occupied')) return text;
  if (NO_WATCH.test(text)) return /** @type {T} */ (/** @type {unknown} */ (noWatchUnderOccupiers(text, r)));
  return /** @type {T} */ (/** @type {unknown} */ (text
    .replace(/\b(is|are) held for the defence, and few patrols can be spared from it\./, (_, /** @type {string} */ be) => `${be === 'are' ? 'walk' : 'walks'} only the rounds the occupiers allow.`)
    .replace(MILITIA_ALONE, 'The $1 walks only the rounds the occupiers allow.')));
}
/** The clauses that have a force of the place keep the gates or stand in a smuggler's way there, and each as the works stand without it. */
const GATES_HELD = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  [/ The gates are shut against the siege, and the [^.]+? holds? them\./, ' The gates are shut against the siege.'],
  [/ The [^.]+? keeps? the gates, but smugglers\b/, ' There are gates, but smugglers'],
  [/ Everyone comes and goes by the gates, so smugglers have to get past the [^.]+\./, ' Everyone comes and goes by the gates.'],
  [/ The walls leave few ways in, so smugglers have to get past the [^.]+\./, ' The walls leave few ways in.'],
  [/\bgates, where the guard sees them\./, 'gates.'],
]));
/** What public order says of whoever keeps it in a siege, a famine or a sickness, by the words the writer names them with (`safetyProfile.js`), as the page prints them once the stores are left out. */
const ORDER_KEPT_BY = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  [/\bNo one is set to keep order here, and it frays\b/, 'Those holding the place keep order, and harshly'],
  [/\bThe garrison keeps order, and harshly\b/, 'Those holding the place keep order, and harshly'],
  [/\bThe military command has taken charge of the streets, and its rule grows harsher\b/, 'Those holding the place have taken charge of the streets, and their rule grows harsher'],
  [/\bThe (?:garrison|military command) holds out, but\b/, 'Those holding the place hold out, but'],
  [/\b(?:The garrison holds the quarantine lines|The watch keeps the quarantine|Neighbours keep the quarantine among themselves), but\b/, 'There is a quarantine, but'],
  [/\bThe garrison spends its days guarding the food\./, 'Whoever controls the food now has the say.'],
]));
/** Public order beside occupiers, who keep it: the writer's own words for those who do, whoever of the place is under arms. @param {string} text @param {any} r @returns {string} */
export const orderUnderOccupiers = (text, r) => (crisisOf(r).has('occupied') ? ORDER_KEPT_BY.reduce((out, [was, is]) => out.replace(was, is), text) : text);

/** The guard that is not there, or that occupiers keep from the gates, in the clause on them, said last, after the page has answered it for the houses it shows. @param {string} text @param {any} r @returns {string} */
export function gatesAsTheyStand(text, r) {
  if (crisisOf(r).has('occupied')) return GATES_HELD.reduce((out, [was, is]) => out.replace(was, is), text);
  if (!/\bgates, where the guard sees them\.|The guard keeps the gates, /.test(text) || forceKept(r) || standingDefenseForces(r).charter.present) return text;
  return text.replace(/\bgates, where the guard sees them\./, 'gates.').replace('The guard keeps the gates, but', 'There are gates, but');
}

// ── 4: THE DANGER IN FORCE, SAID AS IT IS ──
/** The body that would meet a danger, as a sentence names it, the paid before the unpaid; null where nobody is under arms. @param {any} r @returns {string | null} */
function defendersOf(r) {
  const f = standingDefenseForces(r);
  return f.garrison.present ? 'the garrison' : f.militia.present ? 'the militia' : f.watch.present ? 'the watch' : defenseFactsOf(r).hasMercenary ? 'a hired company' : null;
}
/** @param {string} s @returns {string} */
const headed = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** A work of masonry that runs round the place; a palisade, an earthwork, a gate and a citadel are none. @param {string} name @returns {boolean} */
const wallOfStone = (name) => /wall/i.test(name) && !/^gates\b|palisade|earthwork/i.test(name);
/** The citadel as this place prints its house: a castle, an acropolis, a stronghold or a hillfort among some peoples. @param {any} r @returns {string} */
const citadelOf = (r) => String(institutionDisplayNameShownIn('Citadel', r) || 'citadel').toLowerCase();
/** @param {string} name @returns {string} */
const one = (name) => `${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name}`;
/** The works as the page calls them: walls of masonry before anything, then a citadel by its printed name, whatever palisade stands beside it. @param {any} r @returns {{ stand: boolean, name: string, many: boolean, citadel: boolean }} */
function worksOf(r) {
  const walls = standingDefenseForces(r).walls;
  const citadel = walls.names.includes('Citadel') && !walls.names.some(wallOfStone);
  const palisade = !citadel && defenseFactsOf(r).wallKind === 'palisade';
  return { stand: walls.present, name: citadel ? citadelOf(r) : palisade ? 'palisade' : 'walls', many: !citadel && !palisade, citadel };
}

/**
 * INVASION AND WAR, WHILE THE SIEGE OR THE OCCUPATION IS IN FORCE: what stands against it now, never what an army would find. Null where neither
 * is in force, and where a siege meets an open place with nobody under arms (the row's own line says so). The occupiers are named before the siege:
 * whoever lies outside, the works are theirs.
 * @param {any} r @returns {string | null}
 */
export function invasionNow(r) {
  const crisis = crisisOf(r);
  const w = worksOf(r);
  if (crisis.has('occupied')) return w.stand ? `The occupiers already hold the place, and the ${w.name} with it.` : 'The occupiers already hold the place.';
  if (!crisis.has('under_siege')) return null;
  const who = defendersOf(r);
  if (!who) return w.stand ? `The ${w.name} ${w.many ? 'are' : 'is'} held against the siege by people nobody has trained.` : null;
  if (!w.stand) return `There are no walls, so ${who} has to hold off the siege in the open.`;
  const few = tooFewHands(r);
  return `${headed(who)} is holding the ${w.name} against the siege${!few.walls ? '' : w.citadel ? ', with too few people to man it' : `, with too few people for ${w.many ? 'their' : 'its'} length`}.`;
}

/**
 * BEASTS AND MONSTERS, WHILE CREATURES PRESS ON THE PLACE: who meets them, and where. Null where no such crisis is in force. Under an occupation the
 * works and the arms are the occupiers', so the danger alone is said: the creatures that press, or else what the country is, outside settled
 * country, whose own line names nobody.
 * @param {any} r @returns {string | null}
 */
export function beastsNow(r) {
  const pressing = crisisOf(r).has('monster_pressure');
  if (crisisOf(r).has('occupied')) {
    const country = r?.config?.monsterThreat || 'frontier'; // as the row itself reads it (`threatAssessment.js`)
    return pressing ? 'Creatures are pressing on the place now.' : country === 'plagued' ? 'An embattled region, with creatures always at its edges.'
      : country === 'frontier' ? 'Frontier country, with creatures in the wild around it.' : null;
  }
  if (!pressing) return null;
  const w = worksOf(r);
  const who = defendersOf(r);
  const hall = standingDefenseForces(r).charter.present;
  const met = who ? (w.stand ? `${headed(who)} meets them from the ${w.name}.` : `There are no walls, so ${who} has to meet them in the open.`)
    : w.stand ? `The ${w.name} ${w.many ? 'stand' : 'stands'}, but nobody is organized to man ${w.many ? 'them' : 'it'}.`
      : hall ? 'There are no walls.' : 'There are no walls, and nobody is organized to meet them.';
  return `Creatures are pressing on the place now. ${met}${hall ? ' The charter hall sends specialists against the worst of them.' : ''}`;
}

// ── 6 AND 13: COULD THE PEOPLE HERE MAN THE WORKS ──
/** Invasion and war, where the walls or the garrison are too great for the people there are; null where they are not. @param {any} r @returns {string | null} */
export function invasionTooFew(r) {
  const few = tooFewHands(r);
  if (!few.any) return null;
  const w = worksOf(r);
  const garrisoned = few.soldiers && standingDefenseForces(r).garrison.present;
  if (few.walls && w.citadel) return `There is ${one(w.name)}${garrisoned ? ' and a garrison' : ''}, but too few people live here to ${garrisoned ? 'man them' : 'hold it'}.`;
  if (few.walls && w.stand) return `There are walls${garrisoned ? ' and a garrison' : ''}, but too few people live here to man walls of this length.`;
  if (!garrisoned) return null;
  return w.stand ? `There ${w.many ? 'are walls' : `is ${one(w.name)}`} and a garrison, but too few people live here to fill the garrison\u2019s posts.` : 'There is a garrison, but too few people live here to fill its posts.';
}
/** Beasts and monsters, the same question. @param {any} r @returns {string | null} */
export function beastsTooFew(r) {
  const few = tooFewHands(r);
  if (!few.any) return null;
  const w = worksOf(r);
  if (few.walls && w.citadel) return `There is ${one(w.name)} against the creatures, but too few people live here to hold it.`;
  return few.walls && w.stand ? 'There are walls against the creatures, but too few people live here to watch their whole length.'
    : few.soldiers && standingDefenseForces(r).garrison.present ? 'There is a garrison against the creatures, but too few people live here to fill its posts.' : null;
}
