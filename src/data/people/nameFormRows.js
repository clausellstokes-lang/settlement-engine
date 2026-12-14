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

/** @typedef {'alone' | 'tradeOwn' | 'tradeInherited' | 'father' | 'origin' | 'dwelling' | 'nickname' | 'house' | 'sovereign' | 'office' | 'kindred' | 'lordsKin'} FormKind */
/**
 * `particle` and `womanParticle` stand before the second part ("mac", a woman's "ingen"); `woman: 'daughter'` is a kindred's
 * daughter's form ("O'Reilly", "Ní Reilly"; "MacQuarrie", "NicQuarrie"; NAME FORMS B 1, N-27 point 3 (a)).
 * @typedef {{ kind: FormKind, kin: 'second' | 'stem' | 'house' | 'none', later: 'second' | 'house' | 'given' | 'whole', before: boolean, woman?: 'in' | 'daughter', particle?: string, womanParticle?: string }} FormColumns
 */
/** @typedef {Record<string, number> & { mix?: string, house?: number, houseTiers?: string[] }} StandingWeights */
/**
 * @typedef {{ forms: Record<string, FormColumns>, standings: Record<string, StandingWeights>, alone: Record<string, number>,
 *   womanEnding: number, marks: Array<{ mark: string, share: number, standings: string[], sex: 'male' | 'female' | 'any', old?: boolean }>,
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

/**
 * THE ROWS, BY CULTURE. A culture with no row here is named by today's rule (`npcGenerator.js :: pickFirst`).
 * @type {Readonly<Record<string, NameFormRow>>}
 */
export const NAME_FORM_ROWS = Object.freeze({ germanic: GERMANIC, celtic: CELTIC });
