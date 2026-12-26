/**
 * domain/seat/tieGround.js: A TIE BETWEEN TWO POWERS IS ASKED OF THE GROUND IT STANDS ON (round 1 and round 2 of the readings, who rules).
 *
 * The forge chooses a tie's line from two shares and from the one state of the hall (`generators/factionDynamics.js`). Neither says whether anybody here can
 * arrest or hold a person, whether the crime is worth a hunt, whether somebody sits in the seat, or whether command still holds. The record's line stays as it
 * was written; where a page prints it, it is asked here, so a birth, a changed settlement and one saved before say the same:
 *   ORDER    a line of arrests, patrols or a hunt needs a force that keeps order (`facts/patrols.js`), and a hunt somewhere to try or to hold people;
 *   WEIGHT   a crime of next to no weight is not hunted in earnest, but where a gang or a guild of thieves stands, or the two are in open conflict;
 *   THE SEAT a line of orders, rules or taxes needs somebody who governs, a regent among them (`people/seatKeeper.js :: nobodyGoverns`);
 *   COMMAND  the soldiers obey, the merchants keep the rules and the faith is believed only while no split, rising or revolt has broken the rule; soldiers under
 *            the occupiers' command obey them all the same.
 * The same is asked of the sentences a power's own card holds on arrests (`cardOnGround`). What a maker wrote stays. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/seat/tieGround.test.js, tests/domain/coherence/round1Power.test.js
 */
import { powerNameWithArticle, powerVerb } from '../../data/people/powerSentenceName.js';
import { isMakersWords } from '../display/makersWords.js';
import { somebodyPatrols } from '../facts/patrols.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { defenceOf } from '../facts/defence.js';
import { powerOfRow } from './majorPowers.js';
import { isCriminalPower } from '../people/allegiance.js';
import { nobodyGoverns } from '../people/seatKeeper.js';
import { noGangHere, smallDealingKind } from '../display/defenceTruths.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {{ kept: boolean, held: boolean, empty: boolean, broken: string | null, occupied: boolean }} TieGround */
/** @typedef {'routes' | 'goods' | 'gambling' | 'other'} SmallKind */

/** Below this share a crime is no power to hunt (the hall's own state reads it so: `factionDynamics.js :: computeCriminalCaptureState`). */
const LEAST_TO_HUNT = 5;

/** What has broken the rule, as a line says it; the first that stands. */
const BROKEN = Object.freeze([
  ['politically_fractured', 'since the split'],
  ['slave_revolt', 'since the revolt'],
  ['insurgency', 'while the rising lasts'],
  ['succession_void', 'with the succession open'],
]);

/** @param {unknown} settlement @returns {TieGround} what the ties are asked of */
export function tieGroundOf(settlement) {
  const s = /** @type {Rec} */ (settlement && typeof settlement === 'object' ? settlement : {});
  const crises = activeCrisisTypes(/** @type {never} */ (s));
  const { court, prison } = defenceOf(s);
  return {
    // a record that carries no institutions denies nothing
    kept: somebodyPatrols(s),
    held: !Array.isArray(s.institutions) || court || prison,
    occupied: s.powerStructure?.seat?.kind === 'occupation', // soldiers of their own: they need no watch of the place, and nowhere of its to hold people
    empty: nobodyGoverns(s),
    broken: BROKEN.find(([type]) => crises.includes(type))?.[1] ?? (s.powerStructure?.publicLegitimacy?.isLegitimacyCrisis === true ? 'now that people no longer follow the seat' : null),
  };
}

const say = (/** @type {string} */ name) => powerNameWithArticle(name);
const opens = (/** @type {string} */ line) => line.charAt(0).toUpperCase() + line.slice(1);
const they = (/** @type {string} */ name) => powerVerb(name, 'it', 'they');

/** One line of the forge: how it is known, and what it says on a ground that denies it (null where it stands). `a` and `b` are the pair as the row holds it.
 * @typedef {readonly [RegExp, (a: string, b: string, at: TieGround, small: SmallKind | null) => string | null]} Row */

/** What the few people of a small dealing do, of many and of one. */
const THE_FEW = Object.freeze(/** @type {const} */ ({ goods: ['deal in stolen goods', 'deals in stolen goods'], routes: ['smuggle', 'smuggles'], gambling: ['live by gambling', 'lives by gambling'], other: ['live by crime', 'lives by crime'] }));

/** The ruler and the crime [the ruler, the crime]. @type {ReadonlyArray<Row>} */
const RULER_AND_CRIME = Object.freeze([
  [/^.+ (?:is|are) hunting .+ in earnest but not catching all of it; .+ pulls back and regroups, and does not go away\.$/, (gov, crime, at, small) => {
    if (small) return `${say(gov)} ${powerVerb(gov, 'keeps', 'keep')} an eye on the few who ${THE_FEW[small][0]}, and ${powerVerb(gov, 'does', 'do')} little more.`;
    if (at.empty) return at.kept ? `The hunt for ${say(crime)} goes on, but nobody holds the seat to lead it.` : `Nobody holds the seat to order a hunt, and ${say(crime)} goes about its business.`;
    if (at.occupied) return null;
    if (!at.kept) return `${say(gov)} ${powerVerb(gov, 'knows', 'know')} who works for ${say(crime)} and ${powerVerb(gov, 'wants', 'want')} them gone, and ${powerVerb(gov, 'has', 'have')} nobody to send.`;
    if (!at.held) return `${say(gov)} ${powerVerb(gov, 'has', 'have')} those who work for ${say(crime)} driven out whenever they are caught, and some of them come back.`;
    return null;
  }],
  [/^.+ leaves? .+ alone because stamping it out would cost more than it saves\. .+ keeps its head down, because it needs the hall standing to feed off it\.$/, (gov, crime, at) => (at.empty ? `While nobody holds the seat, ${say(crime)} is left alone. It keeps its head down, because it needs the hall standing to feed off it.` : null)],
  [/^.+ has bought key people in .+\. Its own crimes go unpunished, and its rivals are the ones who get arrested\.$/, (gov, crime, at) => (at.kept || at.occupied ? null : `${say(crime)} has bought key people in ${say(gov)}. Its own crimes go unpunished, and nobody who asks about them gets an answer.`)],
  [/^.+ (?:is|are) a front\. .+ decides the taxes, who gets arrested and who gets office; the hall keeps up appearances because that suits .+\.$/, (gov, crime, at) => (at.kept || at.occupied ? null : `${say(gov)} ${powerVerb(gov, 'is', 'are')} a front. ${opens(say(crime))} decides the taxes and who gets office; the hall keeps up appearances because that suits ${say(crime)}.`)],
]);

/** The crime and those under arms [the crime, the Military]. @type {ReadonlyArray<Row>} */
const CRIME_AND_ARMS = Object.freeze([
  [/^.+ is making real arrests in the hunt for .+, but .+ knows (?:the streets and the people|the place and its people) better\. Those who go into hiding come back\.$/, (crime, mil, at, small) => {
    if (small) return `${say(mil)} knows who ${THE_FEW[small][1]} here, and leaves them be while nothing worse comes of it.`;
    if (!at.kept) return `${say(mil)} knows who works for ${say(crime)}, but nobody stands watch here to go after them.`;
    if (!at.held) return `${say(mil)} drives out whoever it catches working for ${say(crime)}, and some of them come back.`;
    return null;
  }],
  [/^.+ and .+ have a working arrangement: patrols keep out of some .+, and some arrests are never made\. Those in command know about it, but the rank and file may not\.$/, (crime, mil, at) => (at.kept ? null : `${say(mil)} and ${say(crime)} have a working arrangement: each knows what the other is doing, and neither speaks of it.`)],
  [/^.+ knows where .+ works, and .+ knows the patrol rota\. Neither (?:has yet pushed|pushes) the other hard enough to start a fight\.$/, (crime, mil, at) => (at.kept ? null : `${say(mil)} knows where ${say(crime)} works, and ${say(crime)} knows that nobody stands watch here. Neither pushes the other hard enough to start a fight.`)],
]);

/** The ruler and those under arms [the ruler, the Military]; the two calm lines alone: soldiers under the occupiers' command do as the occupiers say. @type {ReadonlyArray<Row>} */
const RULER_AND_ARMS = Object.freeze([
  [/^.+ carries out what .+ decides?\.(?: The soldiers enforce the law and have no part in making it\.)?$/, (gov, mil, at) => ordersOf(gov, mil, at)],
  [/^.+ gives? the orders and .+ carries them out, and both are stronger for it\.$/, (gov, mil, at) => ordersOf(gov, mil, at)],
]);
/** @param {string} gov @param {string} mil @param {TieGround} at @returns {string | null} */
const ordersOf = (gov, mil, at) => (at.empty ? `While nobody holds the seat, ${say(mil)} ${powerVerb(mil, 'waits', 'wait')} to see whose orders to take.`
  : at.broken && !at.occupied ? `${say(mil)} should carry out what ${say(gov)} ${powerVerb(gov, 'decides', 'decide')}, but ${at.broken} ${they(mil)} ${powerVerb(mil, 'chooses', 'choose')} which orders to follow.` : null);

/** The ruler and the merchants, the faith; the noble families and the ruler. @type {ReadonlyArray<Row>} */
const RULER_AND_THE_REST = Object.freeze([
  [/^.+ works? under the rules .+ sets?, and pays? for a hearing in the hall when (?:it wants|they want) something\.$/, (gov, merc, at) => (at.empty ? `While nobody holds the seat, ${say(merc)} ${powerVerb(merc, 'settles', 'settle')} among themselves what used to be asked of the hall.`
    : at.broken ? `${say(merc)} ${powerVerb(merc, 'is', 'are')} meant to work under the rules ${say(gov)} ${powerVerb(gov, 'sets', 'set')}, but ${at.broken} ${they(merc)} ${powerVerb(merc, 'keeps', 'keep')} the ones that suit.` : null)],
  [/^.+ needs? the taxes and loans of .+, and .+ needs? .+ to enforce (?:its|their) contracts and uphold the law\.$/, (gov, merc, at) => (at.empty ? `While nobody holds the seat, ${say(merc)} ${powerVerb(merc, 'has', 'have')} nobody to uphold ${powerVerb(merc, 'its', 'their')} contracts, and ${powerVerb(merc, 'lends', 'lend')} the hall nothing.`
    : at.broken ? `${say(gov)} ${powerVerb(gov, 'needs', 'need')} the taxes and loans of ${say(merc)}, who doubt, ${at.broken}, that anyone can make a contract hold.` : null)],
  [/^.+ holds? the seat(?: and collects? the taxes)?; .+ tells? people that .+ rule is right and ordained\. Each props up the other\.$/, (gov, rel, at) => (at.empty ? `Nobody holds the seat, and ${say(rel)} ${powerVerb(rel, 'tells', 'tell')} people to be patient until somebody does.`
    : at.broken ? `${say(rel)} ${powerVerb(rel, 'tells', 'tell')} people that the rule of ${say(gov)} is right and ordained, and ${at.broken} fewer of them believe it.` : null)],
  [/^.+ holds? the seat(?: and collects? the taxes)?; .+ (?:has|have) long told people that .+ rule is right and ordained, but the two are now at odds over .+\.$/, (gov, rel, at) => (at.empty ? `Nobody holds the seat. ${opens(say(rel))} had long told people that ${say(gov)} ruled by right.` : null)],
  [/^.+ lives? under the rule of .+ but keeps? enough rights of (?:its|their) own \(.+\) to bargain\.$/, (noble, gov, at) => (at.empty ? `${say(noble)} ${powerVerb(noble, 'keeps', 'keep')} ${powerVerb(noble, 'its', 'their')} own rights, whoever comes to hold the seat.` : null)],
]);

/** The ruler and a Military as strong as it [the ruler, the Military]: an empty seat asks nobody. @type {ReadonlyArray<Row>} */
const RULER_AND_ITS_EQUAL = Object.freeze([
  [/^.+ (?:is|are) now about as strong as .+\. The hall asks for .+ agreement instead of giving orders, and less and less is decided without (?:it|them)\.$/, (gov, mil, at) => (at.empty ? `${say(mil)} ${powerVerb(mil, 'is', 'are')} now about as strong as ${say(gov)}, and while nobody holds the seat little is decided without ${powerVerb(mil, 'it', 'them')}.` : null)],
]);

const ROWS = Object.freeze([...RULER_AND_CRIME, ...CRIME_AND_ARMS, ...RULER_AND_ARMS, ...RULER_AND_ITS_EQUAL, ...RULER_AND_THE_REST]);

const MERCHANT_MONEY = /, but merchant money and .+ have taken most of (?=(?:its|their) power\.$)/;
const rowsOf = (/** @type {unknown} */ settlement) => { const rows = /** @type {Rec | null | undefined} */ (settlement)?.powerStructure?.factions; return /** @type {Rec[]} */ (Array.isArray(rows) ? rows.filter((r) => r && typeof r === 'object') : []); };

/**
 * What the few do, where the crime of a pair is a small dealing and nothing more: it weighs next to nothing (the hall's own state says so, or its share does), no gang and no guild
 * of thieves stands here, and the two are in no open conflict. Null where it is more. @param {Rec} s @param {Rec} tie @param {Rec[]} rows @returns {SmallKind | null}
 */
function smallCrime(s, tie, rows) {
  if (tie.captureState !== 'none' && !rows.some((r) => tie.pair.includes(r.faction) && isCriminalPower(r) && typeof r.power === 'number' && r.power < LEAST_TO_HUNT)) return null;
  const conflicts = s.powerStructure?.conflicts;
  if (Array.isArray(conflicts) && conflicts.some((c) => Array.isArray(c?.parties) && tie.pair.every((/** @type {unknown} */ power) => c.parties.includes(power)))) return null;
  return noGangHere(s) ? smallDealingKind(s) : null;
}

/** What a live quarrel of the pair adds to its line (`factionDynamics.js :: withConflictRelations`). */
const AT_ODDS = / Even so, (the two are now at odds over .+)$/;

/**
 * The line of a tie as the ground bears it; what a quarrel of the two adds stays behind it.
 * @param {string} whole @param {unknown} tie the row it stands under @param {unknown} settlement @returns {string} the same line where it holds
 */
export function tieOnGround(whole, tie, settlement) {
  const odds = AT_ODDS.exec(whole)?.[1];
  const line = odds ? whole.replace(AT_ODDS, '') : whole;
  const said = saidOnGround(line, tie, settlement);
  return said === line ? whole : odds ? `${said} ${opens(odds)}` : said;
}

/** @param {string} line @param {unknown} tie @param {unknown} settlement @returns {string} */
function saidOnGround(line, tie, settlement) {
  const pair = /** @type {Rec | null | undefined} */ (tie)?.pair;
  const row = Array.isArray(pair) && pair.length === 2 ? ROWS.find(([said]) => said.test(line)) : undefined;
  if (!settlement || isMakersWords(settlement, line)) return line;
  // "merchant money ... have taken most of its power": of merchants whose word is Minor or less the ruler has taken it alone
  if (MERCHANT_MONEY.test(line) && Array.isArray(pair) && !rowsOf(settlement).some((r) => powerOfRow(r) === 'merchants' && ['Significant', 'Strong', 'Dominant'].includes(r.powerLabel))) {
    const gov = String(pair[1]);
    return line.replace(MERCHANT_MONEY, `, but ${say(gov)} ${powerVerb(gov, 'has', 'have')} taken most of `);
  }
  if (!row) return line;
  const said = row[1](String(pair[0]), String(pair[1]), tieGroundOf(settlement), smallCrime(/** @type {Rec} */ (settlement), /** @type {Rec} */ (tie), rowsOf(settlement)));
  return said ? opens(said) : line;
}

/** The kinds of tie that say one obeys or both gain. */
const CALM = Object.freeze(['subordinate', 'symbiotic']);
/**
 * A tie as a page sorts and marks it: soldiers who choose their orders are bound to nobody. The record's own kind stays, for the wants and the draws read it.
 * @template T @param {T} tie @param {unknown} settlement @returns {T}
 */
export function tieKindOnGround(tie, settlement) {
  const t = /** @type {Rec | null | undefined} */ (tie);
  if (!t || typeof t !== 'object' || !CALM.includes(t.type) || typeof t.narrative !== 'string' || !RULER_AND_ARMS.some(([said]) => said.test(t.narrative.replace(AT_ODDS, '')))) return tie;
  return tieOnGround(t.narrative, t, settlement) === t.narrative ? tie : /** @type {T} */ ({ ...t, type: 'tense' });
}

/** The sentences of a power's card that say arrests are made: each with what it says where nobody can make them. */
const ARRESTS = Object.freeze(/** @type {const} */ ([
  [/They can only make arrests where it is safe to, and everyone knows it\./, 'They can only go where it is safe to, and everyone knows it.'],
  [/arrests are made, the gangs rebuild, deals are struck and quietly broken\./, 'some are driven out, others take their place, and deals are struck and quietly broken.'],
  [/They survive by bribing the lower ranks and making it costly to arrest the wrong people\./, 'They survive by bribing the lower ranks and keeping out of sight.'],
  [/: the [^.]+ can arrest their people, and (?:they|the guild) can make every investigation costly\./, ': each could make trouble for the other, and both know it.'],
]));

/** A power's card as the ground bears it: its sentences on arrests alone. @param {string} desc @param {unknown} settlement @returns {string} */
export function cardOnGround(desc, settlement) {
  if (!ARRESTS.some(([said]) => said.test(desc))) return desc;
  const { kept, held } = tieGroundOf(settlement);
  return kept && held ? desc : ARRESTS.reduce((said, [was, is]) => said.replace(was, is), desc);
}
