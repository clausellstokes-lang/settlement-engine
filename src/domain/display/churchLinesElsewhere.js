/**
 * domain/display/churchLinesElsewhere.js - THE CHURCH'S AND THE DRUID'S WORDS IN A TOWN OF ANOTHER CULTURE (SOUTH ASIAN
 * BUILD 1, unit U1; the chair's ruling E-150 point 3 (b) on the owner's word of 2026-12-12, "we need one more culture and
 * everything that comes with it"; the measure: SOUTH ASIAN MEASURE 1's REPORT (2), its church rows).
 *
 * The gate (`churchWordCultures.js :: churchWordsHeld`) reached two readers. Here it reaches the rest of the writers the
 * measure traced: a stored line (an income row, a service, a power's description, a tie between two people, a crisis
 * stake, a plot hook, an arrival scene, a crime, a governance conflict) keeps its stored words in the six European
 * cultures and in a record that names no culture; in a town of the five others each church or druid phrase below prints
 * its plain word, at print, where the line prints. Nothing stored moves; an old town is read, not rewritten.
 *
 * The phrases are the writers' own fragments, matched where they stand inside the line, so a template's names pass
 * through. Every replacement is a NEW WORDING under the owner's veto (STATE, old beside new).
 *
 * The abbot and the abbess print "Head Monk" and "Head Nun", as honorific (`faceHonorifics.js`, the culture overlay) and
 * as the printed title (`titleShownIn` below), in the plain register of the bishop's "Chief Priest". The druid's words are
 * one religion's, as the church's are, and go through the same gate.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/churchLinesElsewhere.test.js
 */
import { churchNameHeld, churchWordsHeld, inWorshipWords, worshipHouseWords, CHURCH_WORD_CULTURES } from './churchWordCultures.js'; import { HOUSES_BY_CULTURE, HOUSES_IN_A_DESERT, PLACE_LINES } from '../../data/placeLines.js'; import { isMakersWords } from './makersWords.js'; import { LINES_SAID_ANEW, lineSaidAnew } from './linesSaidAnew.js'; // QUILLS 1: a maker's own words as written
import { resolveSettlementCulture } from '../resolveCulture.js'; import { arrivalShown } from './moodOfPlace.js';
import { resolveDeclared, lineText } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js'; import { liveInstitutions } from '../institutions/institutionRoster.js'; import { crisisLineHere } from './crisisLinesHere.js';
import { INCOME_DISPLAY_NAMES } from './incomeDisplayName.js';
import { HOUSE_LABEL_WORDS, earlierPrintedNames, institutionEarlierLabel, institutionHouseLabel } from './institutionDisplayName.js';
// THE NAMES' SEAM (SOUTH ASIAN BUILD 3; the chair's N-17 point 8 (b)): the door's table, the lines a renamed house needs and
// a face's role word that follows it, each in a data file of its own, the names' seat's to write; read here.
import { HOUSE_NAMES_BY_CULTURE } from '../../data/houseNamesByCulture.js';
import { HOUSE_NAME_LINES_BY_CULTURE } from '../../data/houseNameLinesByCulture.js';
import { HOUSE_ROLE_WORDS_BY_CULTURE } from '../../data/houseRoleWordsByCulture.js';
import { RITE_LINES } from '../../data/riteLines.js'; import { isChosen } from '../people/chosenLines.js';

export { HOUSE_NAMES_BY_CULTURE };

/**
 * @typedef {Readonly<{ text: string, needs?: ReadonlyArray<string>, twinOf?: string }>} PhraseLine a line of a phrase's
 *   declared set: the culture's line first, naming the thing and declaring what it needs; then its twin, which presumes
 *   nothing, for a town that lacks it (the declared draw's own idiom, `drawDeclared.js :: resolveDeclared`)
 * @typedef {Readonly<{ re: RegExp, lines: ReadonlyArray<PhraseLine> }>} PhraseTwin a phrase as its writer stores it, and
 *   its declared set outside the six
 */

/** @param {RegExp} re @param {string} text @param {ReadonlyArray<string>} [needs] @param {string} [twin] @returns {PhraseTwin} */
const phrase = (re, text, needs, twin) => Object.freeze({ re, lines: Object.freeze(needs
  ? [Object.freeze({ text, needs }), Object.freeze({ text: /** @type {string} */ (twin), twinOf: text })]
  : [Object.freeze({ text })]) });

/** An income row's label as the label seam prints it (`incomeDisplayName.js :: INCOME_DISPLAY_NAMES`, the one home of the
 * label's words), matched whole. @param {string} label the label as the seam prints it @returns {RegExp} */
const labelPhrase = (label) => new RegExp(`\\b${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');

/** @type {ReadonlyArray<PhraseTwin>} each writer's phrase, in the order a line is read */
export const CHURCH_PHRASES_ELSEWHERE = Object.freeze([
  // the income row (generators/economy/economicState.js, its label through domain/display/incomeDisplayName.js)
  phrase(/\bTithes, offerings, and fees for burial(?: and sacramental services collected by resident|s and sacraments, taken by the) clergy(?: here)?\./g, 'Offerings, gifts, and fees for funeral and other rites, received by the resident priests.', ['priest'], 'Offerings, gifts, and fees for funeral and other rites.'),
  phrase(/\bMandatory tithes, and rents from land the faith owns\./g, 'Fixed offerings, and rents from land the faith owns.'),
  // the labels, longest first (a label inside another is read after it): "Temple Tithes" reads "Temple Offerings", its twin
  // "Offerings" where no temple stands
  ...Object.values(INCOME_DISPLAY_NAMES).sort((a, b) => b.length - a.length)
    .map((label) => phrase(labelPhrase(label), label.replace(/\btithes\b/, 'offerings'), ['church'], label.replace(/\btithes\b/, 'offerings').replace(/^Temple o/, 'O'))),
  // the Faith tab (domain/dossier/faithReading.js)
  phrase(/\bTithes are collected\./g, 'Offerings are received.'),
  // the services (data/institutionServices.js; generators/servicesGenerator.js)
  phrase(/\bEvery parish served\. The rites are open to all\b/g, 'Every quarter served. The rites are open to all'),
  phrase(/\bFuneral rites, said by the parish priest, who comes or is sent for\b/g, 'Funeral rites, said by the priest, who comes or is sent for', ['priest'], 'Funeral rites, said by an officiant, who comes or is sent for'),
  phrase(/\bFormal church forgiveness, (?:delivered by clergy with flexible interpretations of canon|sold by clergy who read their canon loosely)\./g, 'Formal absolution, sold by priests who read the sacred law loosely.', ['priest'], 'Formal absolution, sold on a loose reading of the sacred law.'),
  phrase(/^Druidic consultation$/g, 'Counsel on the land'),
  // the crisis stake (domain/crisis/crisisCast.js)
  phrase(/\bthe church gains while the seat struggles\b/g, 'the temple gains while the seat struggles', ['church'], 'the faith gains while the seat struggles'),
  // the religious power's description (generators/power/rulingStructure.js; generators/power/factionStanding.js)
  phrase(/\bChurch institutions hold direct temporal power; tithes, land, and courts are all ecclesiastical\./g, 'The houses of the faith hold direct temporal power; offerings, land, and courts are all the priests\'.', ['church', 'priest'], 'The faith holds direct temporal power; offerings and land are its own.'),
  phrase(/\bChurch holds substantial temporal power; tithes fund civic works and the clergy's opinion\b/g, 'The temples hold substantial temporal power; offerings fund civic works and the priests\' opinion', ['church', 'priest'], 'The faith holds substantial temporal power; offerings fund civic works and its opinion'),
  phrase(/\bThey denounce the (guild|criminals) from the pulpit;/g, 'They denounce the $1 in the temples;', ['church'], 'They denounce the $1 in public;'),
  phrase(/\bThere are clergy here, but the church has little say\b/g, 'There are clergy here, but they have little say'),
  phrase(/\bMajor church institutions hold structural influence\./g, 'The great houses of the faith hold structural influence.'),
  phrase(/\bClergy and church institutions exercise meaningful civic influence\b/g, 'The clergy and the houses of the faith exercise meaningful civic influence'),
  // a person's constraint (data/npcStructureVariants.js)
  phrase(/^Has no say over the church or its clergy, and can only ask\.$/g, 'Has no say over the clergy, and can only ask.'),
  phrase(/^There is not enough coin for both the church's roof and the poor box\.$/g, 'There is not enough coin for both the temple\'s roof and the poor box.'),
  // the ties between two people and the faith's plot hook (data/npcData.js)
  phrase(/ is godparent to (.+?)'s eldest child\./g, ' stood witness at the naming of $1\'s eldest child.'),
  phrase(/ hears (.+?)'s confession each week\b/g, ' hears $1\'s troubles each week'), // U1b (2), E-157 point 4 (a): the one who hears keeps the other's secrets
  phrase(/\bA parishioner confessed something to them three months ago\. It is dangerous to know\b/g, 'A worshipper confided something to them three months ago. It is dangerous to know'),
  // the powers' relationship (generators/factionDynamics.js)
  phrase(/\bMerchants pay for churches, (.+?) and indulgences\b/g, 'Merchants pay for temples, $1 and festivals', ['church'], 'Merchants pay for $1 and festivals'),
  // the religious conversion (data/stressTypes.js)
  phrase(/\bThe tithe is split\b/g, 'The offerings are split'),
  // the arrival scene (generators/structuralValidator.js)
  phrase(/\bA stone cathedral (?:anchors|stands on) the high ground\./g, 'A stone temple stands on the high ground.', ['church'], 'The high ground is built up in stone.'),
  phrase(/\bThe great cathedral's spire is the tallest thing for miles\b/g, 'The great temple\'s spire is the tallest thing for miles'),
  phrase(/\bA cathedral stands over the settlement, larger than anything else in it\b/g, 'A great temple stands over the settlement, larger than anything else in it'),
  phrase(/\bThe cathedral bell tower is the first thing visible\b/g, 'The great temple\'s tower is the first thing visible', ['church'], 'A tower is the first thing visible'),
  // the crime and the plot hook (generators/safetyProfile.js)
  phrase(/\b(?:People's trust in the church is cover for fraud: fake relics, forged dispensations, and corrupt clergy who are in it for the money|The church's moral authority provides cover for sophisticated fraud\. Fake relics, forged dispensations, and corrupt clergy who treat their position as a commercial opportunity)\./g, 'People\'s trust in the temple is cover for fraud: fake relics, forged grants, and corrupt priests who are in it for the money.', ['church', 'priest'], 'People\'s faith is cover for fraud: fake relics, forged grants, and sellers of blessings who are in it for the money.'),
  Object.freeze({ re: /\bThe garrison chaplain and the commander are the same person, who is authorizing\b/g, lines: Object.freeze([
    Object.freeze({ text: 'The garrison\'s priest also leads it, and is authorizing', needs: ['garrison', 'priest'] }),
    Object.freeze({ text: 'The one who keeps the rites also gives the orders, and is authorizing', twinOf: 'The garrison\'s priest also leads it, and is authorizing' }),
  ]) }),
  phrase(/\bThe settlement's chaplain also leads its armed men\b/g, 'The settlement\'s priest also leads its armed men', ['priest'], 'One who keeps the rites also leads the armed men'),
  // the governance conflict (generators/power/governanceNarrative.js)
  phrase(/\bThe church is demanding veto power over council appointments\./g, 'The temple is demanding veto power over council appointments.', ['church'], 'The faith\'s leaders are demanding veto power over council appointments.'),
  // the druid's words in the grove houses' descriptions (data/institutionalCatalog.js, data/institutionDescVariants.js)
  phrase(/\bdruids\b/g, 'grove keepers'),
  phrase(/\bDruids\b/g, 'Grove keepers'),
  // SOUTH ASIAN BUILD 2, U1b (3), U1's residue (E-157 point 4 (b)). The role word in a tie's sentence (data/npcData.js,
  // ruled in by the chair, N-6), one phrase per word, the first letter's case kept:
  phrase(/\b([Tt])he senior abbot\b/g, '$1he head monk'),
  phrase(/\b([Tt])he senior abbess\b/g, '$1he head nun'),
  phrase(/\b([Tt])he abbot\b/g, '$1he head monk'),
  phrase(/\b([Tt])he abbess\b/g, '$1he head nun'),
  phrase(/\b([Tt])he archdruid\b/g, '$1he grove keeper'),
  // the magic economy's druid lines (generators/chainMagicSubstitution.js; the food record's channel word, "druidic
  // provision", one word as its printers read it), in the grove keepers' plain register:
  phrase(/\bDruidic\b/g, 'The grove keepers\''),
  phrase(/\bdruidic\b/g, 'grove'),
  // the village layout lines that cluster around a church and a green (generators/spatialGenerator.js), in the temple's
  // word; the twin where the village holds no house of worship:
  phrase(/\bClustered around church and green\b/g, 'Clustered around temple and green', ['church'], 'Clustered around the green'),
  phrase(/\bChurch and green above the tideline\b/g, 'Temple and green above the tideline', ['church'], 'A green above the tideline'),
  phrase(/\bA clearing settlement: church, green, and\b/g, 'A clearing settlement: temple, green, and', ['church'], 'A clearing settlement: a green, and'),
  // the governing chip (domain/display/governingModifierWords.js), in the temple's word:
  phrase(/^church sway$/g, 'temple sway', ['church'], 'faith sway'),
  phrase(/^church guidance$/g, 'temple guidance', ['church'], 'faith guidance'),
  // the service's name (generators/servicesGenerator.js), in step with the absolution line and its forged grants:
  phrase(/^Indulgences and dispensations$/g, 'Absolutions and grants'),
  // the merchants' grievance (generators/factionDynamics.js), in the offerings' and the temple's words:
  phrase(/\btithes on one side, debts and contracts on the other\. Church land exemptions and the church's rules on lending are a standing grievance with the merchants\./g, 'offerings on one side, debts and contracts on the other. The temples\' land exemptions and their rules on lending are a standing grievance with the merchants.', ['church'], 'offerings on one side, debts and contracts on the other. The faith\'s land exemptions and its rules on lending are a standing grievance with the merchants.'),
]);

/** The rows above that speak of the house itself: a church, a cathedral, a parish. They are read too in the four cultures of the six whose
 * house of worship prints by another word (`churchWordCultures.js :: churchNameHeld`), beside whose temples no church stands. */
const CHURCH_HOUSE_PHRASES = Object.freeze(CHURCH_PHRASES_ELSEWHERE.filter((p) => /church|cathedral|parish|pulpit/i.test(p.re.source)));
/** The rows that name a cathedral: the great house prints "Great temple" in every culture, so they are read in every town that names one. */
const CATHEDRAL_PHRASES = Object.freeze(CHURCH_PHRASES_ELSEWHERE.filter((p) => /cathedral/i.test(p.re.source)));

/** The lines of a person's constraint that name a church, whole (`data/npcStructureVariants.js`). */
const CONSTRAINT_PHRASES = Object.freeze(CHURCH_PHRASES_ELSEWHERE.filter((p) => /poor box|can only ask/.test(p.re.source)));

/** The writers' own whole lines that `linesSaidAnew.js` says again. */
const WHOLE_LINES_SAID_ANEW = new Set(LINES_SAID_ANEW.map(([was]) => was));

/**
 * A person's constraint as this town prints it. Only a line that is, whole, one of the writers' own is said again (the two that name a
 * church, and those of `linesSaidAnew.js`), and none that its maker chose or typed (`people/chosenLines.js`), of which not a letter may move.
 * @template T @param {T} line @param {Parameters<typeof churchWordsHeld>[0]} record @param {unknown} card whose constraint it is @returns {T}
 */
export const constraintShown = (line, record, card) => (typeof line === 'string' && !(card && typeof card === 'object' && isChosen(/** @type {Record<string, unknown>} */ (card), 'activeConstraint')) && (WHOLE_LINES_SAID_ANEW.has(line) || CONSTRAINT_PHRASES.some((p) => { p.re.lastIndex = 0; return p.re.test(line); })) ? churchLineShown(line, record) : line);

/**
 * A line read for the words of its place alone (`data/placeLines.js`), in every culture: the hooks of the history, which name no house of
 * worship. @template T @param {T} line @param {unknown} record @returns {T}
 */
export const placeLineShown = (line, record) => (typeof line !== 'string' || !line || isMakersWords(record, line) ? line : /** @type {T} */ (/** @type {unknown} */ (phrasesShownIn(PLACE_LINES, WHOLE_LINES_SAID_ANEW.has(line) ? String(lineSaidAnew(line)) : line, record, PLACE_POOL))));

/**
 * The rows whose temple stands in a compound ("Temple offerings", "temple sway"): said of a prayer hall, a shrine or an enclosure they are no
 * English, so such a place prints the row without a house.
 */
const COMPOUNDS = /^(?:Temple offerings|temple (?:sway|guidance)$)/;

/** The church's set's pool. */
const CHURCH_POOL = 'churchLinesElsewhere:CHURCH_PHRASES_ELSEWHERE';
/** The names' set's pool (`data/houseNameLinesByCulture.js`). */
const HOUSE_LINES_POOL = 'houseNameLinesByCulture:HOUSE_NAME_LINES_BY_CULTURE';
/** The names' role words' pool (`data/houseRoleWordsByCulture.js`). */
const HOUSE_ROLES_POOL = 'houseRoleWordsByCulture:HOUSE_ROLE_WORDS_BY_CULTURE';
/** The pool of the lines that presumed more than the place holds (`data/placeLines.js`). */
const PLACE_POOL = 'placeLines:PLACE_LINES';

/** The phrase's word in this town: its declared set drawn through the door on the record (the culture's line where the
 * record admits it, else its twin). @param {PhraseTwin} entry @param {unknown} record @param {string} [poolId]
 * @returns {string} */
const phraseWordIn = (entry, record, poolId = CHURCH_POOL) => {
  const drawn = resolveDeclared(entry.lines, {
    facts: () => factsOf(/** @type {never} */ (record)),
    poolId, surface: 'culture', drawKind: 'H',
  });
  const text = drawn.line == null ? null : lineText(drawn.line);
  return typeof text === 'string' ? text : entry.lines[0].text;
};

/** The blend's key (`resolveCulture.js`). */
const BLEND = 'mixed';

/** The names' sets' key for this town: its culture, `plain` in a blend, null where the record names none.
 * @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {string | null} */
const namesKeyOf = (record) => {
  const culture = resolveSettlementCulture(record);
  return culture == null ? null : culture === BLEND ? 'plain' : culture;
};

/** One culture's entry of a names' set, or null. @template V @param {Readonly<Record<string, V>>} set
 * @param {string | null} key @returns {V | null} */
const namesCellOf = (set, key) => (key != null && Object.hasOwn(set, key) ? set[key] : null);

/**
 * A stored line as this town prints it: first the lines a renamed house needs, for the town's culture where the names'
 * set has a key (`data/houseNameLinesByCulture.js`, any culture); then the six, and a record with no culture, as that
 * leaves it; a town of the five with each phrase above in its plain word.
 * @template T
 * @param {T} line the stored line (a non-string passes through)
 * @param {Parameters<typeof churchWordsHeld>[0]} record the record the page reads
 * @returns {T}
 */
export function churchLineShown(line, record) {
  if (typeof line !== 'string' || !line || isMakersWords(record, line)) return line;
  const said = String(crisisLineHere(lineSaidAnew(line === /** @type {{ arrivalScene?: unknown } | null | undefined} */ (record)?.arrivalScene ? arrivalShown(line, /** @type {never} */ (record)) : line), record)); // R1 CRISIS: a crisis's line by what stands here; a stored line another line of the same settlement denied (SLIPS POWER)
  const key = namesKeyOf(record);
  const placed = phrasesShownIn([...PLACE_LINES, ...(namesCellOf(HOUSES_BY_CULTURE, key) || []), ...HOUSES_IN_A_DESERT], said, record, PLACE_POOL);
  const houseLines = namesCellOf(HOUSE_NAME_LINES_BY_CULTURE, key);
  const named = houseLines ? phrasesShownIn(houseLines, placed, record, HOUSE_LINES_POOL) : placed;
  const rows = !churchWordsHeld(record) ? CHURCH_PHRASES_ELSEWHERE : !churchNameHeld(record) ? CHURCH_HOUSE_PHRASES
    : resolveSettlementCulture(record) == null ? [] : CATHEDRAL_PHRASES;
  return /** @type {T} */ (/** @type {unknown} */ (riteLineShown(phrasesShownIn(rows, named, record), record)));
}

const BURNS = /\b(?:cremation|burning ground)/i;
const BURIES = /\b(?:burial|graves?|graveyard|cemetery|charnel)\b/i;
/** @type {WeakMap<object, boolean>} */
const RITE_MEMO = new WeakMap();
/**
 * WHAT THIS PLACE DOES WITH ITS DEAD, by the names its own houses print: a house of cremation burns them, a burial ground buries them. True where
 * the houses for the dead that stand here are named for burning, and none for burial; a place with both, or with neither, says neither.
 * @param {unknown} settlement @returns {boolean}
 */
export function burnsItsDead(settlement) {
  if (!settlement || typeof settlement !== 'object') return false;
  const held = RITE_MEMO.get(settlement);
  if (held !== undefined) return held;
  const names = (/** @type {unknown[]} */ (liveInstitutions(/** @type {never} */ (settlement)) || [])).map((house) => houseNameShownIn(house, /** @type {never} */ (settlement)));
  const burns = names.some((name) => BURNS.test(name)) && !names.some((name) => BURIES.test(name));
  RITE_MEMO.set(settlement, burns);
  return burns;
}

/** A line that speaks of graves, as it is said where the dead are burned (`data/riteLines.js`); any other place says it as it stands. @template T @param {T} line @param {unknown} record @returns {T} */
export function riteLineShown(line, record) {
  if (typeof line !== 'string' || !/\b(?:bur(?:y|ied|ies|ying|ials?)|graves?|gravedigger|coffin|body|lie|ground|earth)\b/i.test(line) || !burnsItsDead(record)) return line;
  return isMakersWords(record, line) ? line : /** @type {T} */ (/** @type {unknown} */ (RITE_LINES.reduce((said, [was, now]) => said.replace(was, now), String(line))));
}

/** A line read through a table of phrases, in this town. @param {ReadonlyArray<PhraseTwin>} table
 * @param {string} line @param {unknown} record @param {string} [poolId] @returns {string} */
function phrasesShownIn(table, line, record, poolId = CHURCH_POOL) {
  let out = line;
  for (const entry of table) {
    entry.re.lastIndex = 0;
    if (!entry.re.test(out)) continue;
    entry.re.lastIndex = 0;
    const drawn = phraseWordIn(entry, record, poolId);
    const houseless = poolId === CHURCH_POOL && COMPOUNDS.test(drawn) && (worshipHouseWords(/** @type {never} */ (record))?.one ?? 'temple') !== 'temple';
    const word = houseless ? lineText(entry.lines[1]) ?? drawn : drawn;
    out = out.replace(entry.re, poolId === CHURCH_POOL ? inWorshipWords(word, /** @type {never} */ (record)) : word);
  }
  return out;
}

/* THE DOOR'S TABLE (the chair's N-8 point 4 (a), N-11 point 2), a house's printed name keyed by its STORED name and the
 * town's culture, lives in `data/houseNamesByCulture.js` (the names' seam, N-17 point 8 (b)), imported above. */

/** @param {unknown} instOrName @returns {string} the house's stored name */
const storedNameOf = (instOrName) => (typeof instOrName === 'string' ? instOrName
  : instOrName && typeof instOrName === 'object' && typeof (/** @type {{ name?: unknown }} */ (instOrName)).name === 'string' ? /** @type {string} */ ((/** @type {{ name?: unknown }} */ (instOrName)).name) : '');

/**
 * THE DOOR: A HOUSE'S NAME AS THIS TOWN PRINTS IT (SOUTH ASIAN BUILD 2; the chair's rulings N-6 point 3, N-8 point 4, N-11
 * point 2): the table's cell for the house's stored name and the town's culture (`plain` in a blend), else the seam's own
 * label (`institutionDisplayName.js :: institutionHouseLabel`, which takes no record). A record that names no culture, and
 * a culture with no cell for the house, print the label as today. Ids, keys and anchors stay on the stored name. Display only.
 * @param {unknown} instOrName the house, or its raw name @param {Parameters<typeof resolveSettlementCulture>[0]} record
 * @returns {string}
 */
export function houseNameShownIn(instOrName, record) {
  const name = withoutItsGrade(houseNameInCulture(instOrName, record), instOrName, record);
  return namedByItsMaker(instOrName, record) ? name : ofItsSize(name, record);
}

/** The catalogue's houses whose printed name says a village, or a river. */
const VILLAGE_OFFICES = Object.freeze(['Citizen militia', 'Village headman', 'River ferry', 'River boatyard']);
/**
 * Is this a house its maker named? One the catalogue does not call so, and one of the maker's own making that happens to bear the
 * catalogue's name: its row says so, and a bare name is asked of the roster. @param {unknown} instOrName @param {unknown} record @returns {boolean}
 */
function namedByItsMaker(instOrName, record) {
  return !VILLAGE_OFFICES.includes(storedNameOf(instOrName)) || madeByItsMaker(instOrName, record);
}
/** Whether the house's row says that its maker made it. @param {unknown} instOrName @param {unknown} record @returns {boolean} */
function madeByItsMaker(instOrName, record) {
  const row = instOrName && typeof instOrName === 'object' ? instOrName : rosterOf(record).find((one) => storedNameOf(one) === storedNameOf(instOrName));
  const h = /** @type {{ source?: unknown, isCustom?: unknown, custom?: unknown } | null | undefined} */ (row);
  return h?.source === 'custom' || h?.isCustom === true || h?.custom === true;
}
/** @param {unknown} record @returns {unknown[]} the houses that stand here */
const rosterOf = (record) => /** @type {unknown[]} */ (liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)) || []);

/** The catalogue's houses whose bracket only tells two of one name apart. A bracket that tells the reader something ("(part-time)", "(open cast)", "(district)") is none of these. */
const GRADED = Object.freeze(['Apothecary (established)', 'Bowyers & fletchers (guild)', 'Mint (official)', 'Priest (resident)', 'Tanner (established)']);
/** @param {string} name @returns {string} */
const bare = (name) => name.replace(/\s*\((?:established|guild|official|resident)\)$/, '');
/**
 * THE BRACKET THAT TELLS TWO HOUSES APART IS PRINTED WHERE TWO STAND (round 2, 2026-12-25): "Apothecary (established)" is the Apothecary of a place
 * that has one, and keeps its bracket beside another of that name, in the singular or the plural, and in a list of what may be added. The stored
 * name is the key and stays.
 * @param {string} name as the town prints it @param {unknown} instOrName @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {string}
 */
function withoutItsGrade(name, instOrName, record) {
  const stored = storedNameOf(instOrName);
  if (!GRADED.includes(stored) || bare(name) === name || madeByItsMaker(instOrName, record)) return name;
  const houses = rosterOf(record);
  const asOne = (/** @type {string} */ label) => bare(label).toLowerCase().replace(/s$/, '');
  // a house that does not stand here is one of the catalogue's, offered or missing, and is told apart as there
  return !houses.some((one) => storedNameOf(one) === stored) || houses.some((one) => storedNameOf(one) !== stored && asOne(houseNameInCulture(one, record)) === asOne(name)) ? name : bare(name);
}

/**
 * A village's office in a place that is no village (the slips on the words of a size, 2026-12-25): "Village headman" and "Village militia"
 * are said without the village in a hamlet, where "the village" is another place a few miles off, and in a town.
 * @param {string} name @param {unknown} record @returns {string}
 */
function ofItsSize(name, record) {
  if (Object.hasOwn(ON_ANY_WATER, name)) { // a record that names no land and no route answers nothing
    const { config } = /** @type {{ config?: { terrainType?: unknown, tradeRouteAccess?: unknown } | null }} */ (record || {});
    const known = Boolean(config?.terrainType || config?.tradeRouteAccess);
    return known && factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (record)).water?.river === false ? ON_ANY_WATER[name] : name;
  }
  const tier = String(/** @type {{ tier?: unknown } | null | undefined} */ (record)?.tier ?? '').toLowerCase();
  return tier && tier !== 'village' ? withoutVillage(name) : name;
}
/** Two houses that stand at a sea port too, where no river runs (round 1 of 2026-12-25, place.md class 9). @type {Readonly<Record<string, string>>} */
const ON_ANY_WATER = Object.freeze({ 'River ferry': 'Ferry', 'River boatyard': 'Boatyard' });
/** The two offices alone: a house a maker calls "Village green" keeps its name. @param {string} name @returns {string} */
const withoutVillage = (name) => name.replace(/^Village (headman|militia)$/, (_, office) => office[0].toUpperCase() + office.slice(1));

/** The house's name by the culture's table, whatever the place's size. @param {unknown} instOrName @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {string} */
function houseNameInCulture(instOrName, record) {
  const label = institutionHouseLabel(instOrName);
  const culture = label ? resolveSettlementCulture(record) : null;
  if (culture == null) return label;
  const row = Object.hasOwn(HOUSE_NAMES_BY_CULTURE, storedNameOf(instOrName)) ? HOUSE_NAMES_BY_CULTURE[storedNameOf(instOrName)] : null;
  const cell = row ? row[culture === BLEND ? 'plain' : culture] : undefined;
  return typeof cell === 'string' && cell ? cell : label;
}

/** @type {Readonly<Record<string, readonly string[]>>} a house's culture cells as they read before their capitals changed */
const EARLIER_CELL_FORMS = Object.freeze({ 'Druid Circle': Object.freeze(['Grove Circle']),
  // the halls that were a governor's or an overseer's where neither rules (SLIPS POWER)
  'Town hall': Object.freeze(["Governor's hall", "Overseer's hall"]), 'City hall': Object.freeze(["Governor's palace", "Governor's hall"]) });

/** Every culture key a town can carry: the six, the five, the chosen (CULTURES WIRE 1), and the blend. */
const EVERY_CULTURE = Object.freeze([...CHURCH_WORD_CULTURES, 'arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'west_african', 'east_african', 'mixed']); // CULTURES WIRE 1

/**
 * THE DOOR'S GUARANTEE: every form the door prints for a house stands where a withheld house's forms are listed; red first
 * (tests/security/doorFormsWithheld.test.js). Every form `houseNameShownIn` can print for this house, in any culture.
 * @param {unknown} instOrName the house, or its raw name @returns {string[]}
 */
export function houseNameFormsOf(instOrName) {
  const label = institutionHouseLabel(instOrName);
  if (!label) return [];
  const row = Object.hasOwn(HOUSE_NAMES_BY_CULTURE, storedNameOf(instOrName)) ? HOUSE_NAMES_BY_CULTURE[storedNameOf(instOrName)] : {};
  // A HOUSE IS KNOWN BY ITS EARLIER NAMES TOO: the label before the new words, and a cell's earlier capitals
  // and where the label itself was respelled (rows 533 and 535), the stored name it printed as before
  const stored = storedNameOf(instOrName);
  const earlier = [institutionEarlierLabel(instOrName), ...(Object.hasOwn(HOUSE_LABEL_WORDS, stored) ? [stored] : []), ...(EARLIER_CELL_FORMS[stored] || []), ...earlierPrintedNames(stored)];
  const forms = [label, ...earlier, ...Object.values(row), ...EVERY_CULTURE.map((culture) => houseNameShownIn(instOrName, { config: { culture } }))];
  return [...new Set([...forms, ...forms.map(withoutVillage), ...forms.flatMap((form) => (Object.hasOwn(ON_ANY_WATER, form) ? [ON_ANY_WATER[form]] : [])), ...(GRADED.includes(stored) ? forms.map(bare) : [])])]; // and as a hamlet and a town print a village's office, and a house that stands alone its name
}

/**
 * A house's catalogue tags as the print lays them: the bare tag "church" (the catalogue's `tags: ['religious', 'church']`)
 * is the church's word and is not printed in a town of the five; every other tag stands.
 * @param {ReadonlyArray<unknown>} tags @param {Parameters<typeof churchWordsHeld>[0]} record @returns {ReadonlyArray<unknown>}
 */
export function churchTagsShown(tags, record) {
  if (!Array.isArray(tags) || churchWordsHeld(record)) return tags;
  return tags.filter((t) => String(t).toLowerCase() !== 'church');
}

/** @typedef {string | ReadonlyArray<PhraseLine>} TitleCell a plain title, or a declared set drawn through the door */
/** @type {Readonly<Record<string, TitleCell | Readonly<{ male: TitleCell, female: TitleCell }>>>} a stored title -> its plain title outside the six */
const TITLES_ELSEWHERE = Object.freeze({
  'the abbot': Object.freeze({ male: 'the head monk', female: 'the head nun' }),
  'the senior abbot': Object.freeze({ male: 'the head monk', female: 'the head nun' }),
  'the abbess': 'the head nun',
  'the senior abbess': 'the head nun',
  'the bishop': Object.freeze({
    male: Object.freeze([Object.freeze({ text: 'the chief priest', needs: Object.freeze(['priest']) }), Object.freeze({ text: 'the head of the faith', twinOf: 'the chief priest' })]),
    female: Object.freeze([Object.freeze({ text: 'the chief priestess', needs: Object.freeze(['priest']) }), Object.freeze({ text: 'the head of the faith', twinOf: 'the chief priestess' })]),
  }),
  'the archdruid': 'the grove keeper',
});

/**
 * A card's printed title (the house's title as the card stores it, or the holder's form of it: "the senior abbess") in
 * this town: first a face's role word that follows a renamed house, for the town's culture where the names' set has a key
 * (`data/houseRoleWordsByCulture.js`, any culture); else the six, and a record with no culture, as given; a town of the
 * five with the church's and the druid's titles in their plain words. Matched without regard to case; the first letter's
 * case is kept.
 * @param {unknown} title @param {Parameters<typeof churchWordsHeld>[0]} record @param {unknown} [gender] the holder's
 * @returns {unknown}
 */
export function titleShownIn(title, record, gender) {
  if (typeof title !== 'string' || !title) return title;
  const stored = title.trim().toLowerCase();
  const roleWords = namesCellOf(HOUSE_ROLE_WORDS_BY_CULTURE, namesKeyOf(record));
  const named = roleWords && Object.hasOwn(roleWords, stored) ? roleWords[stored] : null;
  if (!named && churchWordsHeld(record)) return title;
  const cell = named ?? TITLES_ELSEWHERE[stored];
  if (!cell) return title;
  const sexed = typeof cell === 'string' || Array.isArray(cell) ? cell
    : String(gender).toLowerCase() === 'female' ? /** @type {{ female: TitleCell }} */ (cell).female : /** @type {{ male: TitleCell }} */ (cell).male;
  const word = typeof sexed === 'string' ? sexed : phraseWordIn({ re: /$^/, lines: /** @type {ReadonlyArray<PhraseLine>} */ (sexed) }, record, named ? HOUSE_ROLES_POOL : CHURCH_POOL);
  return /^[A-Z]/.test(title.trim()) ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}
