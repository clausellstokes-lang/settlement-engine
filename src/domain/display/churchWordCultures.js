/**
 * domain/display/churchWordCultures.js — WHOSE WORDS THE CHURCH WORDS ARE (unit CL, the chair's rulings of 2026-12-05 on the
 * owner's word; M1-CULTURE-LEAKS.md). The six European cultures keep the church and parish words a stored line carries; a
 * town of the five others prints the reader's own neutral word in their place, at print (nothing stored moves). A record
 * that names no culture prints as stored. Read by `chainNeedShown.js` (CL-2) and `institutionDescShown.js` (CL-3a).
 *
 * Pure: no randomness, no clock, no write.
 */
import { resolveSettlementCulture } from '../resolveCulture.js';
import { HOUSE_NAMES_BY_CULTURE } from '../../data/houseNamesByCulture.js';

/** The cultures whose own words the church words are. */
export const CHURCH_WORD_CULTURES = Object.freeze(['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek']);

/**
 * Does this town keep the church words as stored? True for the six, and for a record that names no culture.
 * @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {boolean}
 */
export function churchWordsHeld(record) {
  const culture = resolveSettlementCulture(record);
  return culture == null || CHURCH_WORD_CULTURES.includes(culture);
}

/** The one row of the names' table a village's house of worship prints by, and the row of a town's several. */
const ONE_HOUSE = HOUSE_NAMES_BY_CULTURE['Parish church'], SEVERAL_HOUSES = HOUSE_NAMES_BY_CULTURE['Parish churches (2-5)'];
/** The great house, where the table names it anew (the Celtic sanctuary); elsewhere it prints as a temple. */
const GREAT_HOUSE = HOUSE_NAMES_BY_CULTURE['Great cathedral'];

/**
 * A HOUSE OF WORSHIP HAS ONE NAME IN A PLACE (slips 166, 205, 215 and 248 of 2026-12-25). The names' table gave four of the six their own
 * word since (a Latin, a Greek and a Norse place its temples, a Celtic one its sacred enclosures), while the lines beside the house went on
 * saying "the church". The word those lines take: the table's own cell, in a sentence's case. Null where the table names none (the
 * Germanic, the Slavic and the steppe place print "House of worship", which a church and a temple both are), and for a record that names
 * no culture.
 * @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {{ one: string, several: string } | null}
 */
export function worshipHouseWords(record) {
  const culture = resolveSettlementCulture(record);
  const one = culture == null ? undefined : ONE_HOUSE?.[culture], several = culture == null ? undefined : SEVERAL_HOUSES?.[culture];
  return one && several ? { one: one.toLowerCase(), several: several.toLowerCase() } : null;
}

/**
 * Does this town say "church" of its house of worship? The six, less the four whose houses the names' table calls by another word.
 * @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {boolean}
 */
export const churchNameHeld = (record) => churchWordsHeld(record) && worshipHouseWords(record) === null;

/**
 * Does a stored description of a house of worship stand in this record's culture? The great house prints "Great temple" in every culture that
 * has a name for itself (`institutionDisplayName.js`), so its lines say no cathedral there; the smaller houses' lines stand where the house
 * keeps its church's name, and where the line names no church.
 * @param {string} id the line's identity @param {string} line @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {boolean}
 */
export const houseLineHeld = (id, line, record) => (/cathedral/i.test(id) ? churchWordsHeld(record) && resolveSettlementCulture(record) == null
  : churchNameHeld(record) || (churchWordsHeld(record) && !/church|parish/i.test(line)));

/**
 * A line said in the temple's word, in the place's own: "the temple" is the shrine, the prayer hall or the sacred enclosure where the
 * house prints so. The great house keeps its own name (its cell of the same table), so a great, a grand and a chief temple stand.
 * @param {string} line @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {string}
 */
export function inWorshipWords(line, record) {
  const words = worshipHouseWords(record);
  if (!words || words.one === 'temple') return line;
  const great = greatHouseOwnWord(record);
  return line.replace(/(\b(?:great|grand|chief|stone) )?\b(t)emple(s?)\b/gi, (was, size, t, s) => {
    if (size) return great ? `${size}${great}${s}` : was;
    const word = s ? words.several : words.one;
    return t === 'T' ? word[0].toUpperCase() + word.slice(1) : word;
  }).replace(/\benclosure's roof\b/g, 'enclosure\'s upkeep'); // an enclosure has no roof
}

/** The great house's own word where the names' table has one. @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {string | undefined} */
const greatHouseOwnWord = (record) => GREAT_HOUSE?.[String(resolveSettlementCulture(record))]?.split(' ').pop();

/** What the great house of this place is called: a temple, or the table's own word (the Celtic sanctuary). @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {string} */
export const greatHouseWord = (record) => greatHouseOwnWord(record) ?? 'temple';
