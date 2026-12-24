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
 *   - `marks`: a mark of a generation, its share, the standings and sex that may bear it, and whether it asks an old age (`old`: read on a stored name, dealt to nobody: RANKS A).
 *   - `numbers`: a sovereign's numbers, and the share of the men who bear one (no queen bears one).
 *   - `pools`: the words each form draws from (see the culture's own file).
 */
import { GERMANIC_POOLS } from './nameFormPoolsGermanic.js';
import { NORSE_POOLS } from './nameFormPoolsNorse.js';
import { LATIN_POOLS } from './nameFormPoolsLatin.js';
import { BRITTONIC_BLOCK_POOLS, CELTIC_POOLS, GAELIC_BLOCK_POOLS, WELSH_TOWN_FIRSTS, WELSH_TOWN_SECONDS } from './nameFormPoolsCeltic.js';
import { SLAVIC_ENDINGS, SLAVIC_POOLS } from './nameFormPoolsSlavic.js';
import { GREEK_KINDREDS, GREEK_NEVER_ALONE, GREEK_POOLS, GREEK_WEIGHTS } from './nameFormPoolsGreek.js';
import { NAMING_DATA } from '../namingData.js';
import { SOUTH_ASIAN_POOLS } from './nameFormPoolsSouthAsian.js';
import { MESOAMERICAN_POOLS } from './nameFormPoolsMesoamerican.js';
import { ARABIC_POOLS } from './nameFormPoolsArabic.js';
import { STEPPE_POOLS } from './nameFormPoolsSteppe.js';
import { TURKIC_PEOPLE } from './nameFormPoolsTurkic.js';
import { EAST_ASIAN_PEOPLES } from './nameFormPoolsEastAsian.js';
import { EAST_AFRICAN_PEOPLES, WEST_AFRICAN_PEOPLES, peopleGivens } from './nameFormPoolsAfrican.js';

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

/** @typedef {'alone' | 'roman' | 'tradeOwn' | 'tradeInherited' | 'father' | 'mother' | 'origin' | 'dwelling' | 'nickname' | 'byname' | 'tradeOrigin' | 'house' | 'sovereign' | 'office' | 'kindred' | 'lordsKin' | 'ruler' | 'family' | 'tribe' | 'kunya' | 'honorific' | 'client' | 'clan'} FormKind */
/**
 * `particle` and `womanParticle` stand before the second part ("mac", a woman's "ingen"); `woman: 'daughter'` is a kindred's
 * daughter's form ("O'Reilly", "Ní Reilly"; "MacQuarrie", "NicQuarrie"; NAME FORMS B 1, N-27 point 3 (a)). `woman: 'table'` is the
 * Slavic-inspired woman's form, by the endings' table where it holds the word, else by rule (NAME FORMS B 2, N-28 point 3 (d)).
 * A row with `blocks` names its people by one block a town, keyed by the birth: each block's columns stand in the row's place.
 * `blockLabel`: the keyed hash's own label (default 'block'); `strictHalves`: the town's name never joins two blocks' halves
 * (CULTURES WIRE 1: one people a town). A block's `pools.ownHalves`: the halves of its towns' names, where they stand apart from the
 * culture's list (NAMES WIRE 4).
 * @typedef {{ kind: FormKind, kin: 'second' | 'stem' | 'house' | 'none', later: 'second' | 'house' | 'given' | 'whole', before: boolean, woman?: 'in' | 'daughter' | 'table', particle?: string, womanParticle?: string }} FormColumns
 */
/** @typedef {Record<string, number> & { mix?: string, house?: number, houseTiers?: string[] }} StandingWeights */
/**
 * `aloneElse`: the share of the one name alone at every standing but the countryfolk's and the sovereign's (the Norse-inspired,
 * N-25 point 4 (a)).
 * @typedef {{ forms: Record<string, FormColumns>, standings: Record<string, StandingWeights>, alone: Record<string, number>,
 *   aloneElse?: number,
 *   womanEnding: number, marks: Array<{ mark: string, share: number, standings: string[], sex: 'male' | 'female' | 'any', old?: boolean, people?: 'gaelic' | 'brittonic' }>,
 *   numbers: { words: string[], share: number }, pools: Record<string, any>, guard: { shorterThan: number, words: string[] },
 *   blocks?: Readonly<Record<string, { share: number, forms: Record<string, FormColumns>, standings: Record<string, StandingWeights>,
 *   alone: Record<string, number>, pools: Record<string, any>, marks?: NameFormRow['marks'] }>>, houseAlone?: boolean,
 *   blockLabel?: string, strictHalves?: boolean }} NameFormRow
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
    // in German (NAMES 2; ROWS-1 (iii)): "der Junge", "der Alte" for a man; "die Junge", "die Alte" for a woman by the grammar alone
    { mark: 'der Junge', share: 1 / 20, standings: ['middling', 'noble'], sex: 'male' },
    { mark: 'die Junge', share: 1 / 40, standings: ['middling', 'noble'], sex: 'female' },
    { mark: 'der Alte', share: 1 / 50, standings: ['middling', 'noble'], sex: 'male', old: true },
    { mark: 'die Alte', share: 1 / 100, standings: ['middling', 'noble'], sex: 'female', old: true },
  ],
  numbers: { words: ['II', 'III', 'IV', 'V'], share: 0.5 },
  pools: GERMANIC_POOLS,
  guard: { shorterThan: 4, words: ['Pilgrim', 'Bard', 'Pall', 'Mist', 'Rind', 'Honor'] },
})));

/**
 * THE NORSE-INSPIRED ROW (NAME FORMS BUILD 8): NAME FORMS MEASURE 1's table as N-18 point 5 accepted it and N-25 point 4, N-26
 * point 6 and N-27 point 4 amend it. N1 the father's name with "-son" or "-dottir", kept in marriage; N2 a byname in plain
 * English (NAMES 4: in Old Norse, English letters; the trade alone stays English); N3 the mother's name, one in a hundred (N-25 point 4 (c)); N4 the trade or a home elsewhere; N5 the ruler's byname, no
 * number. No form implies nobility: the noble's byname one in four of those with a second part (N-25 point 4 (b)). THE ONE NAME
 * ALONE at every standing (N-25 point 4 (a)): the countryfolk by the town's size, as N-18 point 3 (c) words it; every other
 * standing one in five; the ruler keeps the ruler's form. THE MARK "inn ungi" (the Young) only where the father's name is his own, a man of
 * the middling or the noble (NAME FORMS MEASURE 1; N-26 point 6 (a): rare). The given names are the row's own (the pools).
 */
const NORSE_MIDDLING = Object.freeze({ father: 74, byname: 13, mother: 1, tradeOrigin: 12 });
const NORSE = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    father: { kind: 'father', kin: 'none', later: 'second', before: false },
    mother: { kind: 'mother', kin: 'none', later: 'second', before: false },
    byname: { kind: 'byname', kin: 'none', later: 'given', before: false },
    tradeOrigin: { kind: 'tradeOrigin', kin: 'none', later: 'given', before: false },
    sovereign: { kind: 'sovereign', kin: 'none', later: 'given', before: false },
  },
  standings: {
    sovereign: { sovereign: 1 },
    noble: { father: 75, byname: 25 },
    servant: NORSE_MIDDLING,
    high: NORSE_MIDDLING,
    bishop: NORSE_MIDDLING,
    middling: NORSE_MIDDLING,
    country: { father: 79, byname: 12, mother: 1, tradeOrigin: 8 },
  },
  alone: { thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 5, city: 1 / 10, metropolis: 1 / 10 },
  aloneElse: 1 / 5,
  womanEnding: 0,
  marks: [], // NAMES WIRE 4: no father's name is the bearer's own, so "inn ungi", borne by such a man alone, is drawn no more; it stays read for a stored name
  numbers: { words: [], share: 0 },
  pools: NORSE_POOLS,
  guard: { shorterThan: 4, words: ['Bárd', 'Finn', 'Páll', 'Áslaug'] },
})));

/**
 * THE LATIN-INSPIRED ROW (NAME FORMS BUILD 10): NAME FORMS MEASURE 1's table as N-18 point 5 accepted it and N-23 point 4 amends
 * it, one Rome of the Empire's first two centuries; N-138 point 4 (a). Its forms are the row's own (`roman`: the maker reads them
 * from the pools, `nameMaker.js :: romanName`): `everyday` a family name with a third name, `citizen` a forename with a family
 * name, nine to one (N-23 point 4 (d)); `three` all three, half of the high; `humble` one name with "son of" or "daughter of";
 * `alone` one name alone, the countryfolk's by the town's size (N-18 point 3 (c)) and THE STANDING `servant` always (N-138 point
 * 4 (a) (i): never "son of"); `house` a great family's pair, the noble's and the ruler's (no number). The measure's shares less
 * the grant's and the trade's forms (N-23 point 4 (e), (f)) and the high's quarter of a great family (N-23 point 4 (c)), the
 * rest kept in proportion. A woman's form is the maker's: her family name's feminine with a feminine third name, one in four the
 * family name alone; never a forename.
 */
const LATIN_MIDDLING = Object.freeze({ everyday: 58.5, citizen: 6.5, humble: 5 });
const LATIN_HIGH = Object.freeze({ three: 70, everyday: 58.5, citizen: 6.5, humble: 5 }); // all three half, the rest as the middling's
const LATIN = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    humble: { kind: 'father', kin: 'none', later: 'given', before: false },
    everyday: { kind: 'roman', kin: 'second', later: 'second', before: false },
    citizen: { kind: 'roman', kin: 'second', later: 'second', before: false },
    three: { kind: 'roman', kin: 'second', later: 'second', before: false },
    house: { kind: 'house', kin: 'house', later: 'second', before: false },
  },
  standings: {
    sovereign: { house: 1 },
    noble: { house: 1 },
    servant: { alone: 1 },
    high: LATIN_HIGH,
    bishop: LATIN_HIGH,
    middling: LATIN_MIDDLING,
    country: { everyday: 31.5, citizen: 3.5, humble: 35 },
  },
  alone: { thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 5, city: 1 / 10, metropolis: 1 / 10 },
  womanEnding: 0,
  marks: [{ mark: 'Minor', share: 1 / 25, standings: ['country', 'middling', 'high', 'bishop', 'noble'], sex: 'male' }], // in Latin (NAMES 2; ROWS-1 (iii): Plinius Minor)
  numbers: { words: [], share: 0 },
  pools: LATIN_POOLS,
  guard: { shorterThan: 0, words: [] },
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
const CELTIC_ROW = Object.freeze({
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
  // NAMES 4: "the Younger" in the bearer's own language (ROWS-1 (iii)): a Gael's "Óg", a Welsh-named man's "Fychan"
  marks: [{ mark: 'Óg', share: 1 / 25, standings: ['noble', 'servant', 'high', 'bishop', 'middling', 'country'], sex: 'male', people: 'gaelic' },
    { mark: 'Fychan', share: 1 / 25, standings: ['noble', 'servant', 'high', 'bishop', 'middling', 'country'], sex: 'male', people: 'brittonic' }],
  numbers: { words: [], share: 0 },
  pools: CELTIC_POOLS,
  guard: { shorterThan: 4, words: ['Finn', 'Ness', 'Flann', 'Lann', 'Uasal', 'Mór'] },
});
/** The culture's halves but those tagged Welsh: a Gaelic town's own (NAMES WIRE 4). */
const GAELIC_HALVES = Object.freeze({
  prefixes: Object.freeze(NAMING_DATA.celtic.settlementPrefixes.filter((h) => !WELSH_TOWN_FIRSTS.slice(0, 9).includes(h))),
  suffixes: Object.freeze(NAMING_DATA.celtic.settlementSuffixes.filter((h) => !WELSH_TOWN_SECONDS.includes(h))),
});
/** The Welsh block's forms and weights: the row's, a kindred's and a house's weight the father's (NAMES WIRE 4). */
const BRITTONIC_MIDDLING = Object.freeze({ father: 78, tradeOwn: 10, nickname: 12 });
const BRITTONIC_BLOCK = Object.freeze({
  forms: Object.freeze({ alone: CELTIC_ROW.forms.alone, father: CELTIC_ROW.forms.father, tradeOwn: CELTIC_ROW.forms.tradeOwn, nickname: CELTIC_ROW.forms.nickname }),
  standings: Object.freeze({ sovereign: Object.freeze({ father: 1 }), noble: Object.freeze({ father: 1 }), servant: BRITTONIC_MIDDLING, high: BRITTONIC_MIDDLING,
    bishop: BRITTONIC_MIDDLING, middling: BRITTONIC_MIDDLING, country: Object.freeze({ father: 75, tradeOwn: 10, nickname: 15 }) }),
  alone: CELTIC_ROW.alone,
  marks: Object.freeze(CELTIC_ROW.marks.filter((m) => m.people === 'brittonic')),
  pools: BRITTONIC_BLOCK_POOLS,
});
/**
 * ONE PEOPLE A TOWN (NAMES WIRE 4; the chair's word of 06:21 UTC on 2026-12-22): the Gaels in four towns of five, the Welsh, the
 * Britons' people of the row, in one of five, which was their share of the people of every town before.
 */
const CELTIC = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  ...CELTIC_ROW,
  blocks: Object.freeze({
    gaelic: Object.freeze({ share: 0.8, forms: CELTIC_ROW.forms, standings: CELTIC_ROW.standings, alone: CELTIC_ROW.alone,
      marks: Object.freeze(CELTIC_ROW.marks.filter((m) => m.people === 'gaelic')), pools: Object.freeze({ ...GAELIC_BLOCK_POOLS, ownHalves: GAELIC_HALVES }) }),
    brittonic: Object.freeze({ share: 0.2, ...BRITTONIC_BLOCK }),
  }),
  blockLabel: 'people',
})));

/** THE EAST BLOCK'S FATHERS' NAMES BY THE TABLE (N-28 point 3 (f)): the short forms, the full forms, and the woman's of each. */
const SLAVIC_WOMAN_OF = Object.freeze(Object.fromEntries(SLAVIC_ENDINGS.flatMap(([, short, full, woman, womanFull]) => [[short, woman], [full, womanFull]])));
const SLAVIC_EAST_POOLS = Object.freeze({ ...SLAVIC_POOLS, givens: SLAVIC_POOLS.blocks.east.givens, womanOf: SLAVIC_WOMAN_OF,
  fatherOf: Object.freeze(Object.fromEntries(SLAVIC_ENDINGS.flatMap(([given, short, full]) => [[short, given], [full, given]]))), fathers: Object.freeze(SLAVIC_ENDINGS.map(([, short]) => short)), fullFathers: Object.freeze(SLAVIC_ENDINGS.map(([, , full]) => full)), fatherGenitive: 0 });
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
const SLAVIC_EAST_MARKS = Object.freeze([Object.freeze({ mark: 'Molodoy', share: 1 / 50, standings: ['noble', 'servant', 'high', 'bishop', 'middling', 'country'], sex: 'male' })]);
const SLAVIC = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  ...SLAVIC_EAST,
  houseAlone: true,
  // NAMES 3 (ROWS-1 (iii)): each block's own mark of a generation: the East block's "Molodoy" on a man; the South block none (no
  // native form found, so no such byname is drawn); the row's own list is the East block's, read where no birth is handed
  blocks: Object.freeze({ east: Object.freeze({ share: 0.75, ...SLAVIC_EAST, marks: SLAVIC_EAST_MARKS }), south: Object.freeze({ share: 0.25, ...SLAVIC_SOUTH, marks: Object.freeze([]) }) }),
  womanEnding: 1,
  marks: SLAVIC_EAST_MARKS,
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
 * THE SOUTH-ASIAN-INSPIRED ROW (NAME FORMS D 1): NAME FORMS MEASURE 3's table as N-19 point 8 accepted it, N-32 point 5 (b) and
 * N-34 point 3 amend it, one rule of about 700 to 1250. A given name and no family name; its forms are the row's own
 * (`nameMaker.js :: plainName`): SA1 `father` "son of" or "daughter of" a man of the men's pool; SA2 `trade` "the" and the card's
 * own trade's plain word, the crafts and the trade alone, else the father's; SA3 `from` a village of the culture's halves, never
 * the town's own name; SA4 one name alone, the countryfolk's half, never a famous person's whole name; SA5 `house` "of" the
 * house's seat, one seat a noble power, and the lady's given name in "-devi" ("-devi" no mark of rank: about one woman in four
 * of any other standing). No mark of a generation; no number. NOT BUILT: "wife of" (the maker is handed no husband's card, N-19
 * point 8 (g)); SA6, the cloistered's one religious name (no list stands).
 */
const SOUTH_ASIAN_HIGH = Object.freeze({ father: 50, from: 25, house: 25 });
const SOUTH_ASIAN = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    father: { kind: 'father', kin: 'none', later: 'given', before: false },
    trade: { kind: 'tradeOwn', kin: 'none', later: 'given', before: false },
    from: { kind: 'origin', kin: 'none', later: 'given', before: false },
    house: { kind: 'house', kin: 'house', later: 'given', before: false },
  },
  standings: {
    sovereign: { house: 1 },
    noble: { house: 1 },
    servant: { father: 70, from: 30 },
    high: SOUTH_ASIAN_HIGH,
    bishop: SOUTH_ASIAN_HIGH,
    middling: { father: 50, trade: 25, from: 25 },
    country: { father: 80, from: 20 },
  },
  alone: { thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 2, town: 1 / 2, city: 1 / 2, metropolis: 1 / 2 },
  womanEnding: 0,
  marks: [],
  numbers: { words: [], share: 0 },
  pools: SOUTH_ASIAN_POOLS,
  guard: { shorterThan: 4, words: [] },
})));

/**
 * THE MESOAMERICAN-INSPIRED ROW (NAME FORMS D 3): NAME FORMS MEASURE 3's table as N-19 point 8 (c) and (e) accepted it, N-34
 * point 3 (d) amends it and the twentieth chair's T-2 point 8 and T-5 point 5 (a) rule it. Its forms are the row's own
 * (`nameMaker.js :: mesoamericanName`), one name and no family name, each read whole at a later mention: `alone` one name of
 * everyone's pool (MN1, a woman's birth-order name MN3 seven in ten of the draw first); `lord` a name of the high-born's or of
 * everyone's with "-tzin" (MN4), the lords and their kin and a quarter of the high, never the countryfolk; `day` the numbered
 * day name in plain English (MN2, about one man in twenty below the lords; MZ1, everyone in the day-name block). ONE BLOCK A
 * TOWN by the birth, one in five the day-name block (a tuning value, the owner's to change), two in five the Maya-inspired block
 * (NAMES 5: `lineage` "Ah Kom Pech", `lord` "Napot Xiu"), two in five the Nahua-inspired. Each block's names in its own language
 * (NAMES 5): the day names in Nahuatl and in Zapotec; no "the Younger" (no form of the age found). No seat, no place, no number. A POOL USED UP: the next person takes the numbered day name; a namesake only when both are used up.
 */
const MESOAMERICAN_HIGH = Object.freeze({ lord: 25, alone: 75 });
const MESOAMERICAN_ONE = Object.freeze({ alone: 1 });
const MESOAMERICAN = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    lord: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    day: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    lineage: { kind: 'alone', kin: 'none', later: 'whole', before: false }, // NAMES 5: the Maya-inspired block's "Ah Kom Pech"
  },
  standings: {
    sovereign: { lord: 1 },
    noble: { lord: 1 },
    servant: MESOAMERICAN_ONE,
    high: MESOAMERICAN_HIGH,
    bishop: MESOAMERICAN_HIGH,
    middling: MESOAMERICAN_ONE,
    country: MESOAMERICAN_ONE,
  },
  alone: {},
  womanEnding: 0,
  marks: [], // NAMES 5: no form of the age found for "the Younger" (ROWS-1 (iii); the chair's ruling 6): the row draws none
  numbers: { words: [], share: 0 },
  pools: Object.freeze({
    ...MESOAMERICAN_POOLS,
    shares: Object.freeze({ dayBlock: 1 / 5, mayaBlock: 2 / 5, dayName: 1 / 20, birthOrder: 7 / 10 }),
    seatPrefixes: [], seatEndings: [], originPrefixes: [], originEndings: [],
  }),
  guard: { shorterThan: 0, words: [] },
})));

/**
 * THE ARABIC-INSPIRED ROW (NAME FORMS C 2): NAME FORMS MEASURE 2's table as N-20 points 3 and 6 accept it and N-34 point 3 amends
 * it; its forms are the maker's own branch (`nameMaker.js :: arabicName`). A1 `father` ("Yusuf ibn Ahmad"), A2 `tradeOwn`, A3
 * `tradeInherited` ("ibn al-Haddad"), A4 `origin`, A5 `family`, A6 `tribe`, A7 `nickname`, A8 `kunya` ("Abu Ali Yusuf"), A9 `house`
 * (the father's with the house's name), A10 `sovereign` (a title of reign before the name), A11 `honorific` (a court's, before the
 * name), A12 `client` (the house served). NO ONE NAME ALONE (N-20 point 3 (c)). The high: a fifth a house of their own, a fifth of
 * the men a court's honorific, the rest as the middling (the bishop the same); the lord's servants six in ten the house served,
 * the rest as the countryfolk. The name of honour's weight is the maker's: doubled for a woman, four in ten for an elder.
 */
// THE NICKNAME'S WEIGHT IS THE POOL'S COUNT IN A HUNDRED, never above the measure's own, the freed weight the father's (the chair's
// ruling of 17:02 UTC on 2026-12-14); the high's and the servants' follow in proportion
const NICK_MID = Math.min(ARABIC_POOLS.nicknames.length, 10);
const NICK_COUNTRY = Math.min(ARABIC_POOLS.nicknames.length, 15);
const ARABIC_MIDDLING = Object.freeze({ father: 40 - NICK_MID, tradeOwn: 20, tradeInherited: 10, origin: 12, family: 8, tribe: 5, nickname: NICK_MID, kunya: 5 });
const ARABIC_COUNTRY = Object.freeze({ father: 60 - NICK_COUNTRY, tradeOwn: 15, tribe: 15, nickname: NICK_COUNTRY, kunya: 10 });
const ARABIC_HIGH = Object.freeze({ house: 20, honorific: 20, ...Object.fromEntries(Object.entries(ARABIC_MIDDLING).map(([k, v]) => [k, v * 0.6])) });
const ARABIC = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: {
    father: { kind: 'father', kin: 'none', later: 'given', before: false },
    tradeOwn: { kind: 'tradeOwn', kin: 'none', later: 'second', before: false },
    tradeInherited: { kind: 'tradeInherited', kin: 'none', later: 'given', before: false },
    origin: { kind: 'origin', kin: 'second', later: 'second', before: false },
    family: { kind: 'family', kin: 'second', later: 'second', before: false },
    tribe: { kind: 'tribe', kin: 'second', later: 'second', before: false },
    nickname: { kind: 'nickname', kin: 'none', later: 'given', before: false },
    kunya: { kind: 'kunya', kin: 'none', later: 'given', before: true },
    house: { kind: 'house', kin: 'house', later: 'given', before: false },
    sovereign: { kind: 'sovereign', kin: 'none', later: 'given', before: true },
    honorific: { kind: 'honorific', kin: 'none', later: 'given', before: true },
    client: { kind: 'client', kin: 'house', later: 'second', before: false },
  },
  standings: {
    sovereign: { sovereign: 1 },
    noble: { house: 1 },
    servant: { client: 60, ...Object.fromEntries(Object.entries(ARABIC_COUNTRY).map(([k, v]) => [k, v * 0.4])) },
    high: ARABIC_HIGH,
    bishop: ARABIC_HIGH,
    middling: ARABIC_MIDDLING,
    country: ARABIC_COUNTRY,
  },
  alone: { thorp: 0, hamlet: 0, village: 0, town: 0, city: 0, metropolis: 0 },
  womanEnding: 0,
  marks: [],
  numbers: { words: [], share: 0 },
  pools: ARABIC_POOLS,
  guard: { shorterThan: 0, words: [] },
})));

/**
 * THE STEPPE-INSPIRED ROW (NAME FORMS C 4): NAME FORMS MEASURE 2's table "standing (Steppe)" as N-20 points 4 and 6 accept it and
 * N-34 point 3 (b) amends it; its forms are the maker's own branch (`nameMaker.js :: steppeName`). ONE NAME and no family name;
 * every tag in plain English. T1 `alone`, three in ten of the countryfolk; T2 `clan` ("of the Jalayir"), a woman her birth clan;
 * `lordClan`, the town's noble power's clan, its poorer clansmen, only where the town holds one; T3 `father` ("son of Bayan",
 * "daughter of Bayan"); T4 `trait` ("the Wise"); T5 `town` ("of Qaratala"); T7 `house`, the noble's great clan (a quarter of the
 * high, its younger kin); T8 `sovereign`, "of the Golden Kin". T6, THE OFFICE: every face of an office bears an honorific that
 * names it, so the father's form prints in its place (N-20 point 6 (e), N-19 point 8 (k)): its weight is the father's.
 */
const STEPPE_MIDDLING = Object.freeze({ clan: 30, lordClan: 8, father: 30, trait: 20, town: 20 });
const STEPPE_COUNTRY = Object.freeze({ clan: 35, lordClan: 10, father: 20, trait: 15 });
const STEPPE_HIGH = Object.freeze({ house: 25, ...Object.fromEntries(Object.entries(STEPPE_MIDDLING).map(([k, v]) => [k, v * 0.75])) });
const STEPPE_MONGOL = Object.freeze({
  forms: {
    alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
    clan: { kind: 'clan', kin: 'second', later: 'given', before: false },
    lordClan: { kind: 'clan', kin: 'second', later: 'given', before: false },
    father: { kind: 'father', kin: 'none', later: 'given', before: false },
    trait: { kind: 'byname', kin: 'none', later: 'given', before: false },
    town: { kind: 'origin', kin: 'none', later: 'given', before: false },
    house: { kind: 'house', kin: 'house', later: 'given', before: false },
    sovereign: { kind: 'sovereign', kin: 'house', later: 'given', before: false },
  },
  standings: {
    sovereign: { sovereign: 1 },
    noble: { house: 1 },
    servant: { ...Object.fromEntries(Object.entries(STEPPE_COUNTRY).map(([k, v]) => [k, (v * 28) / 80])), alone: 12, father: 60 + (20 * 28) / 80 },
    high: STEPPE_HIGH,
    bishop: STEPPE_HIGH,
    middling: STEPPE_MIDDLING,
    country: STEPPE_COUNTRY,
  },
  alone: { thorp: 0.3, hamlet: 0.3, village: 0.3, town: 0.3, city: 0.3, metropolis: 0.3 },
  pools: STEPPE_POOLS,
});
/**
 * THE TURKIC BLOCK (NAMES WIRE 4): one given name alone, or with "of the" and a tribe, in the Mongol block's own form (`clan`): three
 * in ten the one name alone at the townsfolk's and the countryfolk's standings, else a tribe, the lord's poorer kin his; the noble
 * and the ruler their house's tribe. No father's form, no trait, no home elsewhere, no Golden Kin: the lists hold none for this people.
 */
const TURKIC_MIDDLING = Object.freeze({ alone: 30, clan: 60, lordClan: 10 });
const TURKIC_HIGH = Object.freeze({ house: 25, alone: 22.5, clan: 45, lordClan: 7.5 });
const STEPPE_TURKIC = Object.freeze({
  forms: Object.freeze({ alone: STEPPE_MONGOL.forms.alone, clan: STEPPE_MONGOL.forms.clan, lordClan: STEPPE_MONGOL.forms.lordClan, house: STEPPE_MONGOL.forms.house }),
  standings: Object.freeze({ sovereign: Object.freeze({ house: 1 }), noble: Object.freeze({ house: 1 }), servant: TURKIC_MIDDLING, high: TURKIC_HIGH, bishop: TURKIC_HIGH,
    middling: TURKIC_MIDDLING, country: Object.freeze({ clan: 60, lordClan: 10 }) }),
  alone: STEPPE_MONGOL.alone,
  pools: Object.freeze({ steppe: true, givens: Object.freeze({ male: TURKIC_PEOPLE.male, female: TURKIC_PEOPLE.female }), fathers: Object.freeze([]), clans: TURKIC_PEOPLE.tribes,
    consortClans: Object.freeze([]), traits: Object.freeze([]), goldenKin: '', refused: Object.freeze([]), seatPrefixes: TURKIC_PEOPLE.tribes, seatEndings: Object.freeze(['']),
    originPrefixes: Object.freeze([]), originEndings: Object.freeze([]),
    ownHalves: Object.freeze({ prefixes: TURKIC_PEOPLE.prefixes, suffixes: TURKIC_PEOPLE.suffixes }), refusedTowns: TURKIC_PEOPLE.refusedTowns }),
});
/** ONE PEOPLE A TOWN (NAMES WIRE 4): the Mongol block, the row as it stood, in seven towns of ten; the Turkic in three. */
const STEPPE = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  ...STEPPE_MONGOL,
  womanEnding: 0,
  marks: [],
  numbers: { words: [], share: 0 },
  guard: { shorterThan: 0, words: [] },
  blocks: Object.freeze({ mongol: Object.freeze({ share: 0.7, ...STEPPE_MONGOL }), turkic: Object.freeze({ share: 0.3, ...STEPPE_TURKIC }) }),
  blockLabel: 'people',
})));

/** THE AFRICAN-INSPIRED ROWS' FORMS (CULTURES WIRE 1): the one name alone, the father's, the Yoruba praise name, a title before. */
const AFRICAN_FORMS = Object.freeze({
  alone: Object.freeze({ kind: 'alone', kin: 'none', later: 'whole', before: false }),
  father: Object.freeze({ kind: 'father', kin: 'none', later: 'given', before: false }),
  praise: Object.freeze({ kind: 'byname', kin: 'none', later: 'given', before: false }),
  office: Object.freeze({ kind: 'office', kin: 'none', later: 'given', before: true }),
});
const AFRICAN_STANDINGS = Object.freeze(Object.fromEntries(['sovereign', 'noble', 'servant', 'high', 'bishop', 'middling', 'country']
  .map((st) => [st, Object.freeze({ father: 1 })])));
const AFRICAN_NONE_ALONE = Object.freeze({ thorp: 0, hamlet: 0, village: 0, town: 0, city: 0, metropolis: 0 });
/** A people as a block of its culture's row: its own given names, its halves of the town's name, its own forms. */
const africanBlock = (/** @type {Record<string, any>} */ people, /** @type {number} */ share, /** @type {Record<string, string>} */ townHalves) => Object.freeze({
  share, forms: AFRICAN_FORMS, standings: AFRICAN_STANDINGS, alone: AFRICAN_NONE_ALONE, marks: Object.freeze([]),
  pools: Object.freeze({ african: people, givens: Object.freeze({ male: peopleGivens(people, 'male'), female: peopleGivens(people, 'female') }),
    townHalves, refusedTowns: people.refusedTowns || Object.freeze([]),
    seatPrefixes: Object.freeze([]), seatEndings: Object.freeze([]), originPrefixes: Object.freeze([]), originEndings: Object.freeze([]) }), // no seat, no origin byname
});
/** Each half of the West's town names to its people (the town's name reads its people's halves alone). */
const WEST_TOWN_HALVES = Object.freeze(Object.fromEntries(Object.values(WEST_AFRICAN_PEOPLES)
  .flatMap((p) => [...p.prefixes, ...p.suffixes].map((h) => [h, p.people]))));
const WEST_BLOCKS = Object.freeze({
  hausa: africanBlock(WEST_AFRICAN_PEOPLES.hausa, 0.5, WEST_TOWN_HALVES),
  yoruba: africanBlock(WEST_AFRICAN_PEOPLES.yoruba, 0.5, WEST_TOWN_HALVES),
});

/**
 * THE WEST-AFRICAN-INSPIRED ROW (CULTURES WIRE 1; N-145 point 8; the chair's rulings 1 and 7): the Hausa and the Yoruba, ONE
 * PEOPLE A TOWN, read once a town by the town's birth under its own label ('people'), half and half (no source gives a share).
 */
const WEST_AFRICAN = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: AFRICAN_FORMS,
  standings: AFRICAN_STANDINGS,
  alone: AFRICAN_NONE_ALONE,
  womanEnding: 0,
  marks: [],
  numbers: { words: [], share: 0 },
  pools: WEST_BLOCKS.hausa.pools,
  guard: { shorterThan: 0, words: [] },
  blocks: WEST_BLOCKS,
  blockLabel: 'people',
  strictHalves: true,
})));

/**
 * THE EAST-AFRICAN-INSPIRED ROW (CULTURES WIRE 1; the chair's rulings 2 to 4): the highland people alone, so no blocks.
 */
const EAST_BLOCK = africanBlock(EAST_AFRICAN_PEOPLES.highland, 1, Object.freeze({}));
const EAST_AFRICAN = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: AFRICAN_FORMS,
  standings: AFRICAN_STANDINGS,
  alone: AFRICAN_NONE_ALONE,
  womanEnding: 0,
  marks: [],
  numbers: { words: [], share: 0 },
  pools: EAST_BLOCK.pools,
  guard: { shorterThan: 0, words: [] },
})));

/** THE EAST-ASIAN-INSPIRED FORM (NAMES WIRE 4): the family name before the given name, at every size and standing; read whole at a later mention. */
const EAST_ASIAN_FORMS = Object.freeze({ family: Object.freeze({ kind: 'family', kin: 'second', later: 'whole', before: true }) });
const EAST_ASIAN_STANDINGS = Object.freeze(Object.fromEntries(Object.keys(AFRICAN_STANDINGS).map((st) => [st, Object.freeze({ family: 1 })])));
/** Each half of the culture's town names to its people, or to both peoples who write it ('ji', 'po'). */
const EAST_ASIAN_TOWN_HALVES = Object.freeze(Object.entries(EAST_ASIAN_PEOPLES).reduce((/** @type {Record<string, string[]>} */ out, [key, p]) => {
  for (const h of [...p.prefixes, ...p.suffixes]) out[h] = [...(out[h] || []), key];
  return out;
}, {}));
const eastAsianBlock = (/** @type {'chinese' | 'japanese' | 'korean'} */ key, /** @type {number} */ share) => {
  const { families, male, female, refusedTowns } = EAST_ASIAN_PEOPLES[key];
  return Object.freeze({
    share, forms: EAST_ASIAN_FORMS, standings: EAST_ASIAN_STANDINGS, alone: AFRICAN_NONE_ALONE, marks: Object.freeze([]),
    pools: Object.freeze({ familyFirst: true, families, givens: Object.freeze({ male, female }), townHalves: EAST_ASIAN_TOWN_HALVES, refusedTowns,
      seatPrefixes: Object.freeze([]), seatEndings: Object.freeze([]), originPrefixes: Object.freeze([]), originEndings: Object.freeze([]) }), // no seat, no origin byname
  });
};
const EAST_ASIAN_BLOCKS = Object.freeze({ chinese: eastAsianBlock('chinese', 0.5), japanese: eastAsianBlock('japanese', 0.25), korean: eastAsianBlock('korean', 0.25) });

/**
 * THE EAST-ASIAN-INSPIRED ROW (NAMES WIRE 4; the owner's words of 2026-12-20, "subcultures kept together"): ONE PEOPLE A TOWN, the
 * Chinese in half the towns, the Japanese in a quarter, the Korean in a quarter, read once a town by its birth.
 */
const EAST_ASIAN = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
  forms: EAST_ASIAN_FORMS,
  standings: EAST_ASIAN_STANDINGS,
  alone: AFRICAN_NONE_ALONE,
  womanEnding: 0,
  marks: [],
  numbers: { words: [], share: 0 },
  pools: EAST_ASIAN_BLOCKS.chinese.pools,
  guard: { shorterThan: 0, words: [] },
  blocks: EAST_ASIAN_BLOCKS,
  blockLabel: 'people',
  strictHalves: true,
})));

/**
 * THE ROWS, BY CULTURE. A culture with no row here is named by today's rule (`npcGenerator.js :: pickFirst`).
 * @type {Readonly<Record<string, NameFormRow>>}
 */
export const NAME_FORM_ROWS = Object.freeze({ germanic: GERMANIC, norse: NORSE, latin: LATIN, celtic: CELTIC, slavic: SLAVIC, greek: GREEK,
  south_asian: SOUTH_ASIAN, mesoamerican: MESOAMERICAN, arabic: ARABIC, steppe: STEPPE, west_african: WEST_AFRICAN,
  east_african: EAST_AFRICAN, east_asian: EAST_ASIAN });
