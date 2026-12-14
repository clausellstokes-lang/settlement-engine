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
import { NORSE_POOLS } from './nameFormPoolsNorse.js';
import { LATIN_POOLS } from './nameFormPoolsLatin.js';
import { ARABIC_POOLS } from './nameFormPoolsArabic.js';
import { STEPPE_POOLS } from './nameFormPoolsSteppe.js';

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

/** @typedef {'alone' | 'roman' | 'tradeOwn' | 'tradeInherited' | 'father' | 'mother' | 'origin' | 'dwelling' | 'nickname' | 'byname' | 'tradeOrigin' | 'house' | 'sovereign' | 'office' | 'family' | 'tribe' | 'kunya' | 'honorific' | 'client' | 'clan'} FormKind */
/** @typedef {{ kind: FormKind, kin: 'second' | 'stem' | 'house' | 'none', later: 'second' | 'house' | 'given' | 'whole', before: boolean, woman?: 'in' }} FormColumns */
/** @typedef {Record<string, number> & { mix?: string, house?: number, houseTiers?: string[] }} StandingWeights */
/**
 * `aloneElse`: the share of the one name alone at every standing but the countryfolk's and the sovereign's (the Norse-inspired,
 * N-25 point 4 (a)). A mark's `sameFather`: borne only where the father's name the form draws is the bearer's own.
 * @typedef {{ forms: Record<string, FormColumns>, standings: Record<string, StandingWeights>, alone: Record<string, number>,
 *   aloneElse?: number,
 *   womanEnding: number, marks: Array<{ mark: string, share: number, standings: string[], sex: 'male' | 'female' | 'any', old?: boolean, sameFather?: boolean }>,
 *   numbers: { words: string[], share: number }, pools: Record<string, any>, guard: { shorterThan: number, words: string[] } }} NameFormRow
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
 * THE NORSE-INSPIRED ROW (NAME FORMS BUILD 8): NAME FORMS MEASURE 1's table as N-18 point 5 accepted it and N-25 point 4, N-26
 * point 6 and N-27 point 4 amend it. N1 the father's name with "-son" or "-dottir", kept in marriage; N2 a byname in plain
 * English; N3 the mother's name, one in a hundred (N-25 point 4 (c)); N4 the trade or a home elsewhere; N5 the ruler's byname, no
 * number. No form implies nobility: the noble's byname one in four of those with a second part (N-25 point 4 (b)). THE ONE NAME
 * ALONE at every standing (N-25 point 4 (a)): the countryfolk by the town's size, as N-18 point 3 (c) words it; every other
 * standing one in five; the ruler keeps the ruler's form. THE MARK "the Young" only where the father's name is his own, a man of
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
  marks: [{ mark: 'the Young', share: 1, standings: ['middling', 'noble'], sex: 'male', sameFather: true }],
  numbers: { words: [], share: 0 },
  pools: NORSE_POOLS,
  guard: { shorterThan: 4, words: ['Bard', 'Finn', 'Pall', 'Aslaug'] },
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
  marks: [{ mark: 'the Younger', share: 1 / 25, standings: ['country', 'middling', 'high', 'bishop', 'noble'], sex: 'male' }],
  numbers: { words: [], share: 0 },
  pools: LATIN_POOLS,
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
const STEPPE = Object.freeze(/** @type {NameFormRow} */ (/** @type {unknown} */ ({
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
  womanEnding: 0,
  marks: [],
  numbers: { words: [], share: 0 },
  pools: STEPPE_POOLS,
  guard: { shorterThan: 0, words: [] },
})));

/**
 * THE ROWS, BY CULTURE. A culture with no row here is named by today's rule (`npcGenerator.js :: pickFirst`).
 * @type {Readonly<Record<string, NameFormRow>>}
 */
export const NAME_FORM_ROWS = Object.freeze({ germanic: GERMANIC, norse: NORSE, latin: LATIN, arabic: ARABIC, steppe: STEPPE });
