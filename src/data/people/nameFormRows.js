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

/** @typedef {'alone' | 'tradeOwn' | 'tradeInherited' | 'father' | 'origin' | 'dwelling' | 'nickname' | 'house' | 'sovereign' | 'office'} FormKind */
/** @typedef {{ kind: FormKind, kin: 'second' | 'stem' | 'house' | 'none', later: 'second' | 'house' | 'given' | 'whole', before: boolean, woman?: 'in' }} FormColumns */
/** @typedef {Record<string, number> & { mix?: string, house?: number, houseTiers?: string[] }} StandingWeights */
/**
 * @typedef {{ forms: Record<string, FormColumns>, standings: Record<string, StandingWeights>, alone: Record<string, number>,
 *   womanEnding: number, marks: Array<{ mark: string, share: number, standings: string[], sex: 'male' | 'female' | 'any', old?: boolean }>,
 *   numbers: { words: string[], share: number }, pools: Record<string, any>, guard: { shorterThan: number, words: string[] } }} NameFormRow
 */

/**
 * THE ROWS, BY CULTURE. A culture with no row here is named by today's rule (`npcGenerator.js :: pickFirst`).
 * @type {Readonly<Record<string, NameFormRow>>}
 */
export const NAME_FORM_ROWS = Object.freeze({});
