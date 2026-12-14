/**
 * domain/people/officeFace.js: NAMES PAIR 1, unit 4. THE OFFICE'S PRINT DOOR KNOWS ITS FACE (N-73 point 1 (b), the owner's
 * word as the chair ruled it, his to strike). One door over `officeHolderForms.js :: officeAsHeld`, the one print door of a
 * person's office, which stays a zero-import leaf for first paint:
 *   PAIR   on a person's card, in a list, in a table: the plain word first, the culture's own title after it in brackets;
 *   OWN    with a name, anywhere, and where the town's people speak: the culture's own title;
 *   PLAIN  where the page itself explains and names no one: the plain word.
 * Where no own title is searched and right for the office and its age (`cultureOfficeTitles.js :: officeOwnTitleOf`), the
 * plain word prints alone, in every face. The culture is the town's, read as the honorific's door reads it
 * (`cardDoor.js`: `resolveCulture.js`); the holder's sex as the honorific's (`holderTitleForms.js :: honorificSexOf`).
 * The door acts on ONE word only: the card's own seat office, as today's table writes it for this town's government at
 * its size (a town made before keeps its stored word, printed as it stands); every other word prints as `officeAsHeld`
 * prints it. An office of a faith has no own title (N-73 point 1 (a)).
 */
import { officeAsHeld } from '../../data/officeHolderForms.js';
import { officeFamilyOfForm, officeOwnTitleOf, officePlainTitleOf, TODAY_FAMILIES, todayOfficeTitle } from '../../data/cultureOfficeTitles.js';
import { honorificSexOf } from '../../data/holderTitleForms.js';
import { resolveSettlementCulture } from '../resolveCulture.js';
import { caretakerFormOf, cardOfficeOf } from './cardPowers.js';
import { governmentOf } from './seatKeeper.js';

/** The three faces a caller names. @type {Readonly<{ PAIR: 'pair', OWN: 'own', PLAIN: 'plain' }>} */
export const OFFICE_FACES = Object.freeze({ PAIR: 'pair', OWN: 'own', PLAIN: 'plain' });

/**
 * The office's two words for this card in this town, or null where the word is not the card's seat office as today's
 * table writes it here. @param {unknown} card @param {unknown} settlement @param {unknown} word
 * @returns {{ plain: string | null, own: string | null } | null}
 */
function officeWordsOf(card, settlement, word) {
  if (typeof word !== 'string' || !card || !settlement || typeof settlement !== 'object') return null;
  if (cardOfficeOf(card) !== word) return null;
  const government = governmentOf(settlement);
  const tier = /** @type {Record<string, unknown>} */ (settlement).tier;
  if (typeof government !== 'string' || typeof tier !== 'string' || word !== todayOfficeTitle(government, tier)) return null;
  const family = officeFamilyOfForm(government);
  if (!family || !TODAY_FAMILIES.includes(family)) return null;
  const culture = resolveSettlementCulture(/** @type {object} */ (settlement));
  const sex = honorificSexOf(card) === 'female' ? 'female' : 'male';
  const args = { family, tier, culture, sex };
  return { plain: officePlainTitleOf(args), own: officeOwnTitleOf(args) };
}

/**
 * THE OFFICE IN ITS FACE: `role` (default: the card's own) as `officeAsHeld` prints it, in the face the caller names.
 * @param {unknown} card the person @param {unknown} settlement the town (its culture, size and government)
 * @param {'pair' | 'own' | 'plain'} face @param {unknown} [role] @returns {any}
 */
export function officeInFace(card, settlement, face, role) {
  const held = officeAsHeld(card, role);
  const words = officeWordsOf(card, settlement, role === undefined ? /** @type {any} */ (card)?.role : role);
  if (!words) return held;
  const plain = words.plain ?? held;
  if (face === OFFICE_FACES.PLAIN || !words.own) return plain;
  return face === OFFICE_FACES.OWN ? words.own : `${plain} (${words.own})`;
}

/**
 * A COPY OF A PERSON'S ROLE IN ITS FACE (NAMES PAIR 4): `copiedRoleAsHeld.js :: copiedRoleAsHeld` with the face named. The
 * person it copies is found as there (by `id`, else by `name`, among `people`); a copy whose person is not found prints as
 * stored. @param {unknown} people @param {{ id?: unknown, name?: unknown }} who @param {unknown} role
 * @param {unknown} settlement @param {'pair' | 'own' | 'plain'} face @returns {any}
 */
export function copiedRoleInFace(people, who, role, settlement, face) {
  const list = Array.isArray(people) ? people : [];
  const card = (who.id != null && who.id !== '' && list.find((n) => n && n.id === who.id)) || (who.name ? list.find((n) => n && n.name === who.name) : null);
  return officeInFace(card, settlement, face, role);
}

/**
 * THE CARD'S SEAT OFFICE IN ITS FACE (NAMES PAIR 2, the callers): the card's own seat office (`cardPowers.js ::
 * cardOfficeOf`) in the face the caller names, or as `officeAsHeld` prints it where the card holds none. The keeper of an
 * empty seat holds it in the caretaker's form (`cardPowers.js :: caretakerFormOf`) of the office in its face: "Acting Mayor
 * (Burgomaster)". No crown passes this door (`TODAY_FAMILIES` holds no sovereign), so no Regent is made from a pair.
 * @param {unknown} card @param {unknown} settlement @param {'pair' | 'own' | 'plain'} face @param {boolean} [keeper]
 * @returns {any}
 */
export function seatOfficeInFace(card, settlement, face, keeper = false) {
  const office = cardOfficeOf(card);
  if (!office) return officeAsHeld(card, office);
  const shown = officeInFace(card, settlement, face, office);
  return keeper && shown ? caretakerFormOf(shown, governmentOf(settlement)) : shown;
}
