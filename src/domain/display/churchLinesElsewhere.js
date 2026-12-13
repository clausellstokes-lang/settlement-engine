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
import { churchWordsHeld, druidWordsHeld } from './churchWordCultures.js';
import { resolveSettlementCulture } from '../resolveCulture.js';
import { resolveDeclared, lineText } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';
import { INCOME_DISPLAY_NAMES } from './incomeDisplayName.js';
import { institutionHouseLabel } from './institutionDisplayName.js';
// THE NAMES' SEAM (SOUTH ASIAN BUILD 3; the chair's N-17 point 8 (b)): the door's table, the lines a renamed house needs and
// a face's role word that follows it, each in a data file of its own, the names' seat's to write; read here.
import { HOUSE_NAMES_BY_CULTURE } from '../../data/houseNamesByCulture.js';
import { HOUSE_NAME_LINES_BY_CULTURE } from '../../data/houseNameLinesByCulture.js';
import { HOUSE_ROLE_WORDS_BY_CULTURE } from '../../data/houseRoleWordsByCulture.js';

export { HOUSE_NAMES_BY_CULTURE };

/**
 * @typedef {Readonly<{ text: string, needs?: ReadonlyArray<string>, twinOf?: string, byCulture?: Readonly<Record<string, string>> }>} PhraseLine
 *   a line of a phrase's declared set: the culture's line first, naming the thing and declaring what it needs; then its
 *   twin, which presumes nothing, for a town that lacks it (the declared draw's own idiom, `drawDeclared.js ::
 *   resolveDeclared`). `byCulture`, where a line carries it, holds a word of a culture's own for that line, printed in a
 *   town of that culture when the line is drawn (N-34 point 5 (c), one mechanism: the set's needs and its twin do not
 *   change, so a town draws the same member as the five do)
 * @typedef {Readonly<{ re: RegExp, lines: ReadonlyArray<PhraseLine>, holds?: 'church' | 'druid' }>} PhraseTwin a phrase as its
 *   writer stores it, and its declared set outside the six; `holds` names the gate's predicate it belongs to (N-19 point 6
 *   (a): the church's words, or the druid's), the church's where none is named
 */

/** @param {RegExp} re @param {string} text @param {ReadonlyArray<string>} [needs] @param {string} [twin] @returns {PhraseTwin} */
const phrase = (re, text, needs, twin) => Object.freeze({ re, holds: /** @type {const} */ ('church'), lines: Object.freeze(needs
  ? [Object.freeze({ text, needs }), Object.freeze({ text: /** @type {string} */ (twin), twinOf: text })]
  : [Object.freeze({ text })]) });

/** A phrase of the druid's words: held by the gate's second predicate (`churchWordCultures.js :: druidWordsHeld`; N-19
 * point 6 (a)). @param {PhraseTwin} entry @returns {PhraseTwin} */
const druid = (entry) => Object.freeze({ ...entry, holds: /** @type {const} */ ('druid') });

/** An income row's label as the label seam prints it (`incomeDisplayName.js :: INCOME_DISPLAY_NAMES`, the one home of the
 * label's words), matched whole. @param {string} label the label as the seam prints it @returns {RegExp} */
const labelPhrase = (label) => new RegExp(`\\b${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');

/** @type {ReadonlyArray<PhraseTwin>} each writer's phrase, in the order a line is read */
export const CHURCH_PHRASES_ELSEWHERE = Object.freeze([
  // the income row (generators/economy/economicState.js, its label through domain/display/incomeDisplayName.js)
  phrase(/\bTithes, offerings, and fees for burial and sacramental services collected by resident clergy\./g, 'Offerings, gifts, and fees for funeral and other rites, received by the resident priests.', ['priest'], 'Offerings, gifts, and fees for funeral and other rites.'),
  phrase(/\bMandatory tithes, and rents from land the faith owns\./g, 'Fixed offerings, and rents from land the faith owns.'),
  // the labels, longest first (a label inside another is read after it): "Temple Tithes" reads "Temple Offerings", its twin
  // "Offerings" where no temple stands
  ...Object.values(INCOME_DISPLAY_NAMES).sort((a, b) => b.length - a.length)
    .map((label) => phrase(labelPhrase(label), label.replace(/\bTithes\b/, 'Offerings'), ['church'], label.replace(/\bTithes\b/, 'Offerings').replace(/^Temple /, ''))),
  // the Faith tab (domain/dossier/faithReading.js)
  phrase(/\bTithes are collected\./g, 'Offerings are received.'),
  // the services (data/institutionServices.js; generators/servicesGenerator.js)
  phrase(/\bEvery parish served\./g, 'Every quarter served.'),
  phrase(/\bsaid by the parish priest\b/g, 'said by the priest', ['priest'], 'said by an officiant'),
  phrase(/\bFormal church forgiveness, delivered by clergy with flexible interpretations of canon\./g, 'Formal absolution, delivered by priests with flexible readings of the sacred law.', ['priest'], 'Formal absolution, sold with flexible readings of the sacred law.'),
  druid(phrase(/^Druidic consultation$/g, 'Counsel on the land')),
  // the crisis stake (domain/crisis/crisisCast.js)
  phrase(/\bthe church gains while the seat struggles\b/g, 'the temple gains while the seat struggles', ['church'], 'the faith gains while the seat struggles'),
  // the religious power's description (generators/power/rulingStructure.js; generators/power/factionStanding.js)
  phrase(/\bChurch institutions hold direct temporal power; tithes, land, and courts are all ecclesiastical\./g, 'Temple institutions hold direct temporal power; offerings, land, and courts are all the priests\'.', ['church', 'priest'], 'The faith holds direct temporal power; offerings and land are its own.'),
  phrase(/\bChurch holds substantial temporal power; tithes fund civic works and the clergy's opinion\b/g, 'The temples hold substantial temporal power; offerings fund civic works and the priests\' opinion', ['church', 'priest'], 'The faith holds substantial temporal power; offerings fund civic works and its opinion'),
  phrase(/\bThey denounce the guild from the pulpit;/g, 'They denounce the guild in the temples;', ['church'], 'They denounce the guild openly;'),
  // the ties between two people and the faith's plot hook (data/npcData.js)
  phrase(/ is godparent to (.+?)'s eldest child\./g, ' stood witness at the naming of $1\'s eldest child.'),
  phrase(/ hears (.+?)'s confession each week\b/g, ' hears $1\'s troubles each week'), // U1b (2), E-157 point 4 (a): the one who hears keeps the other's secrets
  phrase(/\bA parishioner confessed something to them\b/g, 'A worshipper confided something to them'),
  // the powers' relationship (generators/factionDynamics.js)
  phrase(/\bMerchants pay for churches, (.+?) and indulgences\b/g, 'Merchants pay for temples, $1 and festivals', ['church'], 'Merchants pay for $1 and festivals'),
  // the religious conversion (data/stressTypes.js)
  phrase(/\bThe tithe is split\b/g, 'The offerings are split'),
  // the arrival scene (generators/structuralValidator.js)
  phrase(/\bA stone cathedral anchors the high ground\./g, 'A stone temple anchors the high ground.', ['church'], 'The high ground is built up in stone.'),
  // SOUTH ASIAN BUILD 6 (CULTURES MEASURE 4's M4-2): a classical temple had no tower; the Latin-inspired sees its roof
  Object.freeze({ re: /\bThe cathedral bell tower is the first thing visible\b/g, holds: /** @type {const} */ ('church'), lines: Object.freeze([
    Object.freeze({ text: 'The great temple\'s tower is the first thing visible', needs: ['church'], byCulture: Object.freeze({ latin: 'The great temple\'s roof is the first thing visible' }) }),
    Object.freeze({ text: 'A tower is the first thing visible', twinOf: 'The great temple\'s tower is the first thing visible' }),
  ]) }),
  // the crime and the plot hook (generators/safetyProfile.js)
  phrase(/\bThe church's moral authority provides cover for sophisticated fraud\. Fake relics, forged dispensations, and corrupt clergy who treat their position as a commercial opportunity\./g, 'The temple\'s moral authority provides cover for sophisticated fraud. Fake relics, forged grants, and corrupt priests who treat their position as a commercial opportunity.', ['church', 'priest'], 'Religious authority provides cover for sophisticated fraud: fake relics, forged grants, and sellers of blessings who treat the faith as a commercial opportunity.'),
  Object.freeze({ re: /\bThe garrison chaplain and the commander are the same person, who is authorizing\b/g, holds: /** @type {const} */ ('church'), lines: Object.freeze([
    Object.freeze({ text: 'The garrison\'s priest also leads it, and is authorizing', needs: ['garrison', 'priest'] }),
    Object.freeze({ text: 'The one who keeps the rites also gives the orders, and is authorizing', twinOf: 'The garrison\'s priest also leads it, and is authorizing' }),
  ]) }),
  phrase(/\bThe settlement's chaplain also leads its armed men\b/g, 'The settlement\'s priest also leads its armed men', ['priest'], 'One who keeps the rites also leads the armed men'),
  // the governance conflict (generators/power/governanceNarrative.js)
  phrase(/\bThe church is demanding veto power over council appointments\./g, 'The temple is demanding veto power over council appointments.', ['church'], 'The faith\'s leaders are demanding veto power over council appointments.'),
  // the druid's words in the grove houses' descriptions (data/institutionalCatalog.js, data/institutionDescVariants.js)
  druid(phrase(/\bdruids\b/g, 'grove keepers')),
  druid(phrase(/\bDruids\b/g, 'Grove keepers')),
  // SOUTH ASIAN BUILD 2, U1b (3), U1's residue (E-157 point 4 (b)). The role word in a tie's sentence (data/npcData.js,
  // ruled in by the chair, N-6), one phrase per word, the first letter's case kept:
  phrase(/\b([Tt])he senior abbot\b/g, '$1he head monk'),
  phrase(/\b([Tt])he senior abbess\b/g, '$1he head nun'),
  phrase(/\b([Tt])he abbot\b/g, '$1he head monk'),
  phrase(/\b([Tt])he abbess\b/g, '$1he head nun'),
  druid(phrase(/\b([Tt])he archdruid\b/g, '$1he grove keeper')),
  // the magic economy's druid lines (generators/chainMagicSubstitution.js; the food record's channel word, "druidic
  // provision", one word as its printers read it), in the grove keepers' plain register:
  druid(phrase(/\bDruidic\b/g, 'The grove keepers\'')),
  druid(phrase(/\bdruidic\b/g, 'grove')),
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
  // SOUTH ASIAN BUILD 4, U1c (a) (N-8 point 7 (a), N-12 point 5 (a); ASIAN MEASURE 1's "What U1 leaves", NOT NAMED): the
  // writers no ruling named, on surfaces that already read through this leaf. The arrival scene's two siblings of U1's lines
  // (generators/structuralValidator.js):
  phrase(/\bThe great cathedral's spire is the tallest thing for miles\./g, 'The great temple\'s tower is the tallest thing for miles.', ['church'], 'A tower is the tallest thing for miles.'),
  phrase(/\bA cathedral dominates the skyline\./g, 'A great temple dominates the skyline.', ['church'], 'A single great building dominates the skyline.'),
  // the religious power's descriptions (generators/power/rulingStructure.js; generators/power/claimStanding.js):
  phrase(/\bChurch authority is the formal source of governing legitimacy here; clergy hold both spiritual and temporal jurisdiction\./g, 'Temple authority is the formal source of governing legitimacy here; priests hold both spiritual and temporal jurisdiction.', ['church', 'priest'], 'The faith\'s authority is the formal source of governing legitimacy here; its leaders hold both spiritual and temporal jurisdiction.'),
  phrase(/\bChurch institutions are well-embedded in civic life;/g, 'Temple institutions are well-embedded in civic life;', ['church'], 'The faith\'s institutions are well-embedded in civic life;'),
  phrase(/\bClergy and church institutions exercise meaningful civic influence\b/g, 'Priests and temples exercise meaningful civic influence', ['church', 'priest'], 'The faith exercises meaningful civic influence'),
  // the governance conflict (generators/power/governanceNarrative.js) and the schism's breakaway power (generators/power/stressFactions.js):
  phrase(/\bbefore the church court\b/g, 'before the temple court', ['church'], 'before the faith\'s court'),
  phrase(/\bits records and sacraments\b/g, 'its records and rites'),
  // the conversion summary (domain/crisis/crisisSummaryVantage.js), in the offerings' word as U1's "The tithe is split":
  phrase(/\bThe tithe in (.+?) is split two ways\b/g, 'The offerings in $1 are split two ways'),
  // a holder's constraints (data/npcStructureVariants.js):
  phrase(/\bHas no say over the church or its clergy;/g, 'Has no say over the temples or their priests;', ['church', 'priest'], 'Has no say over the faith or its leaders;'),
  phrase(/\bThe church's roof and the poor box\b/g, 'The temple\'s roof and the poor box', ['church'], 'Repairs and the poor box'),
  // the service and its line (data/institutionServices.js), in the offerings' word:
  phrase(/^Tithe and dues$/g, 'Offerings and dues'),
  phrase(/\bCollects the dues owed and the tithe\b/g, 'Collects the dues owed and the offerings'),
  // the city and the village layout lines (generators/spatialGenerator.js), in the temple's word; each twin the generator's own:
  phrase(/\bchurch hill above the flood line\b/g, 'temple hill above the flood line', ['church'], 'the high ground above the flood line'),
  phrase(/\bcentral well and its church\b/g, 'central well and its temple', ['church'], 'central well'),
  phrase(/\bbelow the church\b/g, 'below the temple', ['church'], 'below the ridge'),
]);

/** The church's set's pool. */
const CHURCH_POOL = 'churchLinesElsewhere:CHURCH_PHRASES_ELSEWHERE';
/** The names' set's pool (`data/houseNameLinesByCulture.js`). */
const HOUSE_LINES_POOL = 'houseNameLinesByCulture:HOUSE_NAME_LINES_BY_CULTURE';
/** The names' role words' pool (`data/houseRoleWordsByCulture.js`). */
const HOUSE_ROLES_POOL = 'houseRoleWordsByCulture:HOUSE_ROLE_WORDS_BY_CULTURE';

/** The phrase's word in this town: its declared set drawn through the door on the record (the culture's line where the
 * record admits it, else its twin). @param {PhraseTwin} entry @param {unknown} record @param {string} [poolId]
 * @returns {string} */
const phraseWordIn = (entry, record, poolId = CHURCH_POOL) => {
  const drawn = resolveDeclared(entry.lines, {
    facts: () => factsOf(/** @type {never} */ (record)),
    poolId, surface: 'culture', drawKind: 'H',
  });
  const text = drawn.line == null ? null : lineText(drawn.line);
  return typeof text === 'string' ? cultureWordOf(drawn.line, /** @type {never} */ (record)) ?? text : entry.lines[0].text;
};

/**
 * A word of the town's culture's own for a drawn line of a declared set (N-34 point 5 (c)): the line's `byCulture` cell for
 * the culture the record names, or null where the line carries none for it.
 * @param {unknown} line the drawn member @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {string | null}
 */
export function cultureWordOf(line, record) {
  const own = line && typeof line === 'object' ? /** @type {{ byCulture?: unknown }} */ (line).byCulture : null;
  if (!own || typeof own !== 'object') return null;
  const culture = resolveSettlementCulture(record);
  const word = culture != null && Object.hasOwn(own, culture) ? /** @type {Record<string, unknown>} */ (own)[culture] : null;
  return typeof word === 'string' ? word : null;
}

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
  if (typeof line !== 'string' || !line) return line;
  const houseLines = namesCellOf(HOUSE_NAME_LINES_BY_CULTURE, namesKeyOf(record));
  const named = houseLines ? phrasesShownIn(houseLines, line, record, HOUSE_LINES_POOL) : line;
  const churchHeld = churchWordsHeld(record); const druidHeld = druidWordsHeld(record);
  if (churchHeld && druidHeld) return /** @type {T} */ (/** @type {unknown} */ (named));
  /** @param {PhraseTwin} entry @returns {boolean} the phrase's own predicate holds it */
  const held = (entry) => (entry.holds === 'druid' ? druidHeld : churchHeld);
  return /** @type {T} */ (/** @type {unknown} */ (phrasesShownIn(CHURCH_PHRASES_ELSEWHERE, named, record, CHURCH_POOL, held)));
}

/** A line read through a table of phrases, in this town. @param {ReadonlyArray<PhraseTwin>} table
 * @param {string} line @param {unknown} record @param {string} [poolId] @param {(entry: PhraseTwin) => boolean} [held] a
 * phrase this town keeps as stored (its predicate holds it) @returns {string} */
function phrasesShownIn(table, line, record, poolId = CHURCH_POOL, held) {
  let out = line;
  for (const entry of table) {
    if (held && held(entry)) continue;
    entry.re.lastIndex = 0;
    if (!entry.re.test(out)) continue;
    entry.re.lastIndex = 0;
    out = out.replace(entry.re, phraseWordIn(entry, record, poolId));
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
 * the six European-inspired cultures, print the label as today. Ids, keys and anchors stay on the stored name. Display only.
 * @param {unknown} instOrName the house, or its raw name @param {Parameters<typeof resolveSettlementCulture>[0]} record
 * @returns {string}
 */
export function houseNameShownIn(instOrName, record) {
  const label = institutionHouseLabel(instOrName);
  const culture = label ? resolveSettlementCulture(record) : null;
  if (culture == null) return label;
  const row = Object.hasOwn(HOUSE_NAMES_BY_CULTURE, storedNameOf(instOrName)) ? HOUSE_NAMES_BY_CULTURE[storedNameOf(instOrName)] : null;
  const cell = row ? row[culture === BLEND ? 'plain' : culture] : undefined;
  return typeof cell === 'string' && cell ? cell : label;
}

/** Every culture key a town can carry: the six European-inspired, the five, and the blend (named here, not read from the
 * church's list, which a culture leaves: SOUTH ASIAN BUILD 5). */
const EVERY_CULTURE = Object.freeze(['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek', 'arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'mixed']);

/**
 * THE DOOR'S GUARANTEE: every form the door prints for a house stands where a withheld house's forms are listed; red first
 * (tests/security/doorFormsWithheld.test.js). Every form `houseNameShownIn` can print for this house, in any culture.
 * @param {unknown} instOrName the house, or its raw name @returns {string[]}
 */
export function houseNameFormsOf(instOrName) {
  const label = institutionHouseLabel(instOrName);
  if (!label) return [];
  const row = Object.hasOwn(HOUSE_NAMES_BY_CULTURE, storedNameOf(instOrName)) ? HOUSE_NAMES_BY_CULTURE[storedNameOf(instOrName)] : {};
  return [...new Set([label, ...Object.values(row), ...EVERY_CULTURE.map((culture) => houseNameShownIn(instOrName, { config: { culture } }))])];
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

/** The titles of the druid's words, held by the gate's second predicate (N-19 point 6 (a)); every other title above is the
 * church's. */
export const DRUID_TITLES = Object.freeze(['the archdruid']);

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
  if (!named && (DRUID_TITLES.includes(stored) ? druidWordsHeld(record) : churchWordsHeld(record))) return title;
  const cell = named ?? TITLES_ELSEWHERE[stored];
  if (!cell) return title;
  const sexed = typeof cell === 'string' || Array.isArray(cell) ? cell
    : String(gender).toLowerCase() === 'female' ? /** @type {{ female: TitleCell }} */ (cell).female : /** @type {{ male: TitleCell }} */ (cell).male;
  const word = typeof sexed === 'string' ? sexed : phraseWordIn({ re: /$^/, lines: /** @type {ReadonlyArray<PhraseLine>} */ (sexed) }, record, named ? HOUSE_ROLES_POOL : CHURCH_POOL);
  return /^[A-Z]/.test(title.trim()) ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}
