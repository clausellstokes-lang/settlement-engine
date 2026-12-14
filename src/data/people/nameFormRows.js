/**
 * data/people/nameFormRows.js: THE TABLE OF FORMS' ROWS, BY CULTURE, AND THE STANDINGS THEY ARE READ BY (NAME FORMS BUILD 2,
 * unit 4; the nineteenth chair's N-15 point 4, N-18 points 3 and 5, N-19 point 8, N-20 points 6, 9 and 14, N-21 point 3).
 * DATA ONLY. The maker (`generators/people/nameMaker.js`) reads it; a culture's rows join here as data and no code changes for
 * them. A culture with no row is named by today's rule, byte for byte.
 *
 * A ROW (`NameFormRow`):
 *   - `forms`: each form's kind and its three columns (N-20 points 4 (d) and 6 (c)): `kin`, what a spouse and kin share
 *     ('second', 'stem' (the second part before a woman's ending), 'house', 'none'); `later`, which part a later mention
 *     prints ('second', 'house', 'given', 'whole'); `before`, whether a part stands before the given name. `woman` names a
 *     woman's ending the form may take ('in': "Müllerin").
 *   - `standings`: each standing's weights over the form keys; `mix` blends a standing into another by `house` (the share of
 *     the house's form) at the tiers `houseTiers` names (every tier where it names none).
 *   - `alone`: the share of the one name alone (N-18 point 3 (c)) by tier, of the countryfolk's row.
 *   - `womanEnding`: the share of the women of a form with `woman` who bear the ending.
 *   - `marks`: a mark of a generation, its share, the standings and sex that may bear it, and whether it asks an old age.
 *   - `numbers`: a sovereign's numbers, and the share of the men who bear one (no queen bears one).
 *   - `pools`: the words each form draws from (see the culture's own file).
 */
import { GERMANIC_POOLS } from './nameFormPoolsGermanic.js';
import { CELTIC_POOLS } from './nameFormPoolsCeltic.js';
import { SLAVIC_ENDINGS, SLAVIC_POOLS } from './nameFormPoolsSlavic.js';
import { GREEK_KINDREDS, GREEK_NEVER_ALONE, GREEK_POOLS, GREEK_WEIGHTS } from './nameFormPoolsGreek.js';
import { NAMING_DATA } from '../namingData.js';

/** The houses whose face is a SOVEREIGN (NAME FORMS MEASURE 1's standings: the ruler of a Royal seat or a Palace). */
export const SOVEREIGN_HOUSES = Object.freeze(['Royal seat', 'Palace/government complex']);
/** The houses whose face is of the NOBLE standing (the lord's appointee, the governor of a Noble governor). */
export const NOBLE_HOUSES = Object.freeze(["Lord's appointee", 'Noble governor']);
/** The governing powers whose seat's face is of the noble standing (NAME FORMS MEASURE 1 (1c)). */
export const NOBLE_GOVERNING_POWERS = Object.freeze(['Feudal Stewardship', 'Noble Governorship', 'Royal Authority', 'Ducal Governorship']);
/** The houses whose face is THE LORD'S SERVANT (who serves a noble house and is not of its blood). */
export const SERVANT_HOUSES = Object.freeze(["Lord's reeve", "Lord's steward"]);
/** THE HIGH: a high cleric or commander (N-18 point 5 (d)); the bishop's own share is a row's `bishop` standing (N-21 point 3 (b)). */
export const HIGH_TITLES = Object.freeze(['the abbot', 'the senior abbot', 'the castellan', 'the garrison commander']);
export const BISHOP_TITLES = Object.freeze(['the bishop', 'the archbishop']);
/**
 * THE LAND AND THE LOW CRAFTS of a town and above (N-20 point 9 (d), the chair's list): a Crafts or Economy face titled by a
 * plain trade, with no master, guild, senior, chief, keeper or office.
 */
export const LAND_AND_LOW_CRAFTS = Object.freeze(['the miller', 'the collier', 'the potter', 'the cooper', 'the brickmaker', 'the dyer',
  'the fuller', 'the ropemaker', 'the sawyer', 'the woodcarver', 'the tanner', 'the chandler', 'the cobbler', 'the ferryman']);
/**
 * THE FACES OF THE LAND IN A VILLAGE (NAME FORMS MEASURE 1: "a village takes the countryfolk's row for the faces of the land
 * and the middling row for the rest"): the list above and the village's own faces of the field, the flock and the water.
 * A list of this seat's, the chair's to change.
 */
export const VILLAGE_LAND = Object.freeze([...LAND_AND_LOW_CRAFTS, 'the head shepherd', 'the dairy farmer', 'the beekeeper',
  'the wildfowler', 'the thatcher', 'the peat-reeve', 'the carpenter', 'the smith', 'the maltster', 'the alewife',
  'the fishmonger', 'the boat-headman', 'the camp foreman', 'the headman', 'the village elder', 'the eldest']);

/** @typedef {'alone' | 'tradeOwn' | 'tradeInherited' | 'father' | 'origin' | 'dwelling' | 'nickname' | 'house' | 'sovereign' | 'office' | 'kindred' | 'lordsKin' | 'ruler'} FormKind */
/**
 * `particle` and `womanParticle` stand before the second part ("mac", a woman's "ingen"); `woman: 'daughter'` is a kindred's
 * daughter's form ("O'Reilly", "Ní Reilly"; "MacQuarrie", "NicQuarrie"; NAME FORMS B 1, N-27 point 3 (a)). `woman: 'table'` is the
 * Slavic-inspired woman's form, by the endings' table where it holds the word, else by rule (NAME FORMS B 2, N-28 point 3 (d)).
 * A row with `blocks` names its people by one block a town, keyed by the birth: each block's columns stand in the row's place.
 * @typedef {{ kind: FormKind, kin: 'second' | 'stem' | 'house' | 'none', later: 'second' | 'house' | 'given' | 'whole', before: boolean, woman?: 'in' | 'daughter' | 'table', particle?: string, womanParticle?: string }} FormColumns
 */
/** @typedef {Record<string, number> & { mix?: string, house?: number, houseTiers?: string[] }} StandingWeights */
/**
 * @typedef {{ forms: Record<string, FormColumns>, standings: Record<string, StandingWeights>, alone: Record<string, number>,
 *   womanEnding: number, marks: Array<{ mark: string, share: number, standings: string[], sex: 'male' | 'female' | 'any', old?: boolean }>,
 *   numbers: { words: string[], share: number }, pools: Record<string, any>, guard: { shorterThan: number, words: string[] },
 *   blocks?: Readonly<Record<string, { share: number, forms: Record<string, FormColumns>, standings: Record<string, StandingWeights>,
 *   alone: Record<string, number>, pools: Record<string, any> }>>, houseAlone?: boolean }} NameFormRow
 */

/**
 * THE GERMANIC-INSPIRED ROW (NAME FORMS BUILD 4, unit 4d-ii): NAME FORMS MEASURE 1's table as N-18 point 5 accepted it, with
 * the one name alone (N-18 point 3, N-21 point 3 (a)), the sovereign and the woman's "-in" (N-20 point 14), the bishop (N-21
 * point 3 (b)), the marks (N-21 point 3 (c): a woman half as often as a man), and the ornamental shape not formed (N-38 point 6
 * (f), in the pools). G1 own and inherited, G2 father, G3 origin, G4 dwelling, G5 nickname, G6 house, G7 sovereign, G8 office.
 */
const GERMANIC = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    tradeOwn: { kind: 'tradeOwn', kin: 'stem', later: 'second', before: false, woman: 'in' },
    tradeInherited: { kind: 'tradeInherited', kin: 'stem', later: 'second', before: false, woman: 'in' },
    father: { kind: 'father', kin: 'none', later: 'second', before: false },
    origin: { kind: 'origin', kin: 'stem', later: 'second', before: false, woman: 'in' },
    dwelling: { kind: 'dwelling', kin: 'second', later: 'second', before: false },
    nickname: { kind: 'nickname', kin: 'stem', later: 'second', before: false, woman: 'in' },
    house: { kind: 'house', kin: 'house', later: 'house', before: false },
    sovereign: { kind: 'sovereign', kin: 'none', later: 'whole', before: false },
    office: { kind: 'office', kin: 'stem', later: 'second', before: false, woman: 'in' },
  },
  standings: {
    sovereign: { sovereign: 1 },
    noble: { house: 1 },
    servant: { house: 25, office: 75 },
    high: { mix: 'middling', house: 0.25, houseTiers: ['city', 'metropolis'] },
    bishop: { mix: 'middling', house: 0.75 },
    middling: { tradeOwn: 15, tradeInherited: 30, father: 15, origin: 15, dwelling: 10, nickname: 15 },
    country: { tradeOwn: 30, father: 30, dwelling: 20, nickname: 20 },
  },
  alone: { thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 10, city: 1 / 20, metropolis: 1 / 20 },
  womanEnding: 0.3,
  marks: [
    { mark: 'the Younger', share: 1 / 20, standings: ['middling', 'noble'], sex: 'male' },
    { mark: 'the Younger', share: 1 / 40, standings: ['middling', 'noble'], sex: 'female' },
    { mark: 'the Elder', share: 1 / 50, standings: ['middling', 'noble'], sex: 'male', old: true },
    { mark: 'the Elder', share: 1 / 100, standings: ['middling', 'noble'], sex: 'female', old: true },
  ],
  numbers: { words: ['II', 'III', 'IV', 'V'], share: 0.5 },
  pools: GERMANIC_POOLS,
  guard: { shorterThan: 4, words: ['Pilgrim', 'Bard', 'Pall', 'Mist', 'Rind', 'Honor'] },
})));

/**
 * THE CELTIC-INSPIRED ROW (NAME FORMS B 1): NAME FORMS MEASURE 1's table as N-18 point 5 accepted it and N-27 point 3 (a) to (e)
 * amends it (N-28 point 4). C1 the father's name ("mac", a woman's "ingen"; the Welsh-named "ap" and "ferch", the row's
 * `pools.brittonic`), C2 a kindred's name of descent, C3 the town's lord's kindred borne by his poorer kin (only where the town
 * holds a noble lord), C4 the card's own trade as a byname in plain English and else a craft's kindred, C5 an epithet in plain
 * English, C6 a great kindred, one per noble power (the sovereign too, with no number). A woman of a kindred bears the daughter's
 * form and keeps it. The one name alone by N-18 point 3 (c)'s shares, of the countryfolk alone (N-27 point 3 (d)). The bishop is
 * of the high (N-21 point 3 (b) amends the Germanic-inspired alone). The lord's servant is not of his blood: the middling row
 * without the lord's kindred. "The Younger" on about one man in twenty-five (N-18 point 5 (e)).
 */
const CELTIC = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    father: { kind: 'father', kin: 'none', later: 'given', before: false, particle: 'mac', womanParticle: 'ingen' },
    kindred: { kind: 'kindred', kin: 'second', later: 'second', before: false, woman: 'daughter' },
    lordsKin: { kind: 'lordsKin', kin: 'house', later: 'second', before: false, woman: 'daughter' },
    tradeOwn: { kind: 'tradeOwn', kin: 'none', later: 'given', before: false },
    tradeInherited: { kind: 'tradeInherited', kin: 'second', later: 'second', before: false, woman: 'daughter' },
    nickname: { kind: 'nickname', kin: 'none', later: 'given', before: false },
    house: { kind: 'house', kin: 'house', later: 'second', before: false, woman: 'daughter' },
  },
  standings: {
    sovereign: { house: 1 },
    noble: { house: 1 },
    servant: { father: 35, kindred: 35, tradeOwn: 10, nickname: 12 },
    high: { mix: 'middling', house: 0.25 },
    bishop: { mix: 'middling', house: 0.25 },
    middling: { father: 35, kindred: 35, lordsKin: 8, tradeOwn: 10, nickname: 12 },
    country: { father: 45, kindred: 20, lordsKin: 10, tradeOwn: 10, nickname: 15 },
  },
  alone: { thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 5, city: 1 / 10, metropolis: 1 / 10 },
  womanEnding: 1,
  marks: [{ mark: 'the Younger', share: 1 / 25, standings: ['noble', 'servant', 'high', 'bishop', 'middling', 'country'], sex: 'male' }],
  numbers: { words: [], share: 0 },
  pools: CELTIC_POOLS,
  guard: { shorterThan: 4, words: ['Finn', 'Ness', 'Flann', 'Lann', 'Uasal', 'Mór'] },
})));

/** THE EAST BLOCK'S FATHERS' NAMES BY THE TABLE (N-28 point 3 (f)): the short forms, the full forms, and the woman's of each. */
const SLAVIC_WOMAN_OF = Object.freeze(Object.fromEntries(SLAVIC_ENDINGS.flatMap(([, short, full, woman, womanFull]) => [[short, woman], [full, womanFull]])));
const SLAVIC_EAST_POOLS = Object.freeze({ ...SLAVIC_POOLS, givens: SLAVIC_POOLS.blocks.east.givens, womanOf: SLAVIC_WOMAN_OF,
  fathers: Object.freeze(SLAVIC_ENDINGS.map(([, short]) => short)), fullFathers: Object.freeze(SLAVIC_ENDINGS.map(([, , full]) => full)), fatherGenitive: 0 });
const SLAVIC_SOUTH_POOLS = Object.freeze({ ...SLAVIC_POOLS, givens: SLAVIC_POOLS.blocks.south.givens, fathers: SLAVIC_POOLS.southFathers,
  womanFathers: SLAVIC_POOLS.blocks.south.givens.male, fatherGenitive: 0, trades: Object.freeze([]), nicknames: Object.freeze([]),
  founderHouses: null, seatPrefixes: SLAVIC_POOLS.southFathers, seatEndings: Object.freeze(['']) });

/**
 * THE SLAVIC-INSPIRED ROW (NAME FORMS B 2): NAME FORMS MEASURE 1's table SL1 to SL6 as N-18 point 5 accepted it and N-28 point 3
 * amends it, the age of N-29 point 5. ONE BLOCK A TOWN, keyed by the birth (the measure: the East three in four, the South one in
 * four). THE EAST BLOCK: SL1 the father's name's short form by the endings' table ("Ivan Petrov", a woman "Olga Petrova"); SL2 the
 * nickname's son at 15, the father's name taking the rest (N-28 point 3 (i)); SL3 the card's own trade as a byname in plain
 * English, else the trade's son (N-28 point 3 (b)); SL4 a noble house, one per noble power, princely "-sky" or a founder's "-ov"
 * one in two (N-28 point 3 (c)), a woman of it in the feminine (N-28 point 3 (d)); SL5 the ruler, his father's full name ("Yaroslav
 * Vladimirovich", a woman "-ovna"). A noble house's name is borne in its town by the house alone (`houseAlone`). One name alone one in ten at every tier (N-28 point 3 (h)). THE SOUTH BLOCK (N-28 point 3
 * (g)): SL6 the father's "-ić" (a woman of no house "daughter of" her father's given name), a great house its founder's "-ić",
 * borne by its women as by its men, the ruler too; no inherited trade (its "-ov" is the East's), the trade's share to the father's; the one name alone by N-18 point 3 (c)'s shares. "The Younger" on about one
 * man in fifty (N-28 point 3 (j)). The bishop is of the high, as the Celtic-inspired row reads it; the lord's servant the
 * middling row.
 */
const SLAVIC_EAST = Object.freeze({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    father: { kind: 'father', kin: 'none', later: 'second', before: false, woman: 'table' },
    nickname: { kind: 'nickname', kin: 'second', later: 'second', before: false, woman: 'table' },
    tradeOwn: { kind: 'tradeOwn', kin: 'none', later: 'given', before: false },
    tradeInherited: { kind: 'tradeInherited', kin: 'second', later: 'second', before: false, woman: 'table' },
    house: { kind: 'house', kin: 'house', later: 'second', before: false, woman: 'table' },
    ruler: { kind: 'ruler', kin: 'none', later: 'second', before: false, woman: 'table' },
  },
  standings: {
    sovereign: { ruler: 1 },
    noble: { house: 1 },
    servant: { father: 65, nickname: 15, tradeOwn: 20 },
    high: { mix: 'middling', house: 0.25 },
    bishop: { mix: 'middling', house: 0.25 },
    middling: { father: 65, nickname: 15, tradeOwn: 20 },
    country: { father: 70, nickname: 15, tradeOwn: 15 },
  },
  alone: { thorp: 1 / 10, hamlet: 1 / 10, village: 1 / 10, town: 1 / 10, city: 1 / 10, metropolis: 1 / 10 },
  pools: SLAVIC_EAST_POOLS,
});
const SLAVIC_SOUTH = Object.freeze({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    father: { kind: 'father', kin: 'none', later: 'second', before: false, womanParticle: 'daughter of' },
    tradeOwn: { kind: 'tradeOwn', kin: 'none', later: 'given', before: false },
    house: { kind: 'house', kin: 'house', later: 'second', before: false },
  },
  standings: {
    sovereign: { house: 1 },
    noble: { house: 1 },
    servant: { father: 80, tradeOwn: 20 },
    high: { mix: 'middling', house: 0.25 },
    bishop: { mix: 'middling', house: 0.25 },
    middling: { father: 80, tradeOwn: 20 },
    country: { father: 85, tradeOwn: 15 },
  },
  alone: { thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 5, city: 1 / 10, metropolis: 1 / 10 },
  pools: SLAVIC_SOUTH_POOLS,
});
const SLAVIC = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  ...SLAVIC_EAST,
  houseAlone: true,
  blocks: Object.freeze({ east: Object.freeze({ share: 0.75, ...SLAVIC_EAST }), south: Object.freeze({ share: 0.25, ...SLAVIC_SOUTH }) }),
  womanEnding: 1,
  marks: [{ mark: 'the Younger', share: 1 / 50, standings: ['noble', 'servant', 'high', 'bishop', 'middling', 'country'], sex: 'male' }],
  numbers: { words: [], share: 0 },
  guard: { shorterThan: 4, words: ['Marina', 'Vera', 'Petra'] },
})));

/**
 * THE GREEK-INSPIRED ROW (NAME FORMS B 4; its pools NAME FORMS B 3's, read by the chair and standing, N-143 point 6 (d)): N-29
 * point 4 as `GREEK_WEIGHTS` tables it, one age, the polis. GR1 the free man "X son of Y", a woman "X daughter of Y", the father's
 * given name of the men's pool; GR2 a home elsewhere, "X of <city>", the city one prefix and one suffix of the culture's own town
 * halves, never the card's own town; THE KINDRED, the father's form and then "of the" and a kindred's name, one per noble power,
 * the sovereign too, no number (a house's form: its seat is the kindred). No form implies nobility but the kindred, no trade's
 * form, no mark of a generation. One name alone by N-18 point 3 (c)'s shares, the countryfolk alone; a name of the guard's rows
 * never alone. A later mention prints the given name alone.
 */
const GREEK = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    father: { kind: 'father', kin: 'none', later: 'given', before: false, particle: 'son of', womanParticle: 'daughter of' },
    origin: { kind: 'origin', kin: 'none', later: 'given', before: false, particle: 'of' },
    kindred: { kind: 'house', kin: 'house', later: 'given', before: false, particle: 'son of', womanParticle: 'daughter of' },
  },
  standings: GREEK_WEIGHTS.standings,
  alone: GREEK_WEIGHTS.alone,
  womanEnding: 0,
  marks: [],
  numbers: { words: [], share: 0 },
  pools: Object.freeze({ ...GREEK_POOLS, fathers: GREEK_POOLS.givens.male, fatherGenitive: 0, tradeOf: Object.freeze({}), officeOf: Object.freeze({}),
    originPrefixes: NAMING_DATA.greek.settlementPrefixes, originEndings: NAMING_DATA.greek.settlementSuffixes, originBare: true,
    houseParticle: 'of the', seatPrefixes: Object.freeze(GREEK_KINDREDS.map(([, kindred]) => kindred)), seatEndings: Object.freeze(['']) }),
  guard: { shorterThan: 4, words: [...GREEK_NEVER_ALONE.male, ...GREEK_NEVER_ALONE.female] },
})));

/**
 * THE ROWS, BY CULTURE. A culture with no row here is named by today's rule (`npcGenerator.js :: pickFirst`).
 * @type {Readonly<Record<string, NameFormRow>>}
 */
export const NAME_FORM_ROWS = Object.freeze({ germanic: GERMANIC, celtic: CELTIC, slavic: SLAVIC, greek: GREEK });
