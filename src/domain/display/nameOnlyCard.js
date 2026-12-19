/**
 * nameOnlyCard.js: A CARD SERVED BY ITS NAME ALONE (EDIT PAGE 3; the chair's ruling of 22:03 UTC on the readers' side, (A)).
 *
 * A reader's page is handed a record in which a card its maker closed stands by its name and its own id alone (225's
 * `_closed_cards_cut`; a person keeps no id). Such a card is drawn by its name alone: no fold, no chip, no number, no empty
 * box. THIS FILE ONLY SAYS WHETHER A CARD IS ONE: it reads the card's own keys and nothing else, never a word of the maker's.
 * A card of a kind not named here is never one (an institution and a defence force already draw their name alone; a
 * conflict and a tie are never sent closed).
 */

/** Each kind's name keys, in the order the cut reads them; `id` is allowed beside them. */
const NAME_KEYS = Object.freeze({
  npc: Object.freeze(['name']),
  faction: Object.freeze(['faction', 'name']),
  event: Object.freeze(['name', 'title', 'label']),
  tension: Object.freeze(['name']),
});

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRec = (v) => v != null && typeof v === 'object' && !Array.isArray(v);

/**
 * Whether a card is served by its name alone: an object whose every key that holds a value is one of its kind's name keys
 * or `id` (a reader's page lays a person out in a fixed shape, its absent keys null). A card with no name at all (only an
 * id, or nothing) is one too: it draws nothing.
 * @param {string} kind @param {unknown} card @returns {boolean}
 */
export function isNameOnlyCard(kind, card) {
  const names = NAME_KEYS[/** @type {keyof typeof NAME_KEYS} */ (kind)];
  if (!names || !isRec(card)) return false;
  return Object.entries(card).every(([k, v]) => v == null || k === 'id' || names.includes(k));
}

/**
 * The name such a card is drawn by: the first of its kind's name keys that holds words, else ''.
 * @param {string} kind @param {unknown} card @returns {string}
 */
export function nameOnlyOf(kind, card) {
  const names = NAME_KEYS[/** @type {keyof typeof NAME_KEYS} */ (kind)];
  if (!names || !isRec(card)) return '';
  for (const k of names) {
    const v = card[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return '';
}

/**
 * The cards of a list that are not served by their name alone (a list that is not one comes back empty).
 * @template T @param {string} kind @param {T[] | unknown} list @returns {T[]}
 */
export function openCardsOf(kind, list) {
  return Array.isArray(list) ? list.filter((c) => !isNameOnlyCard(kind, c)) : [];
}

/**
 * The cards of a list that are served by their name alone and have a name to be drawn by.
 * @template T @param {string} kind @param {T[] | unknown} list @returns {T[]}
 */
export function nameOnlyCardsOf(kind, list) {
  return Array.isArray(list) ? list.filter((c) => isNameOnlyCard(kind, c) && nameOnlyOf(kind, c) !== '') : [];
}

/**
 * The power a page names, as the record holds it (the seat's list carries the name alone, not the card).
 * @param {unknown} settlement @param {unknown} name @returns {unknown}
 */
export function powerCardNamed(settlement, name) {
  const ps = isRec(settlement) ? settlement.powerStructure : null;
  const list = isRec(ps) && Array.isArray(ps.factions) ? ps.factions : [];
  return list.find((f) => isRec(f) && (f.faction === name || f.name === name)) ?? null;
}
