/**
 * data/copiedRoleAsHeld.js — CULTURE-TRUE 127 (the fourteenth chair's ruling 127-33 of 2026-12-01): A COPY of a person's role (a
 * tie row's `npc1Role` / `npc2Role`, a link's `npcRole` / `partnerRole`) printed through the one print door
 * (`officeHolderForms.js :: officeAsHeld`), by the person it copies, found by `id`, else by `name`, among `people`; a copy whose
 * person is not found prints as stored. Its own leaf, so first paint carries the door alone.
 */
import { officeAsHeld } from './officeHolderForms.js';

/**
 * THE WORDS A PERSON'S ROLE ANSWERS A SEARCH BY (127-35 (5)): as printed (the door) and as stored, so a DM who types "Elder
 * Priestess" or "Elder Priest", "the senior priestess" or "the dean", finds her. Both searches read it (the people list's box,
 * dossierSearch.js). Here, out of first paint. @param {unknown} card @returns {string[]}
 */
export function roleSearchWordsOf(card) {
  const c = /** @type {Record<string, any> | null} */ (card && typeof card === 'object' ? card : null);
  return [...new Set([officeAsHeld(c), c?.role].filter((w) => typeof w === 'string' && w !== ''))];
}

/** @param {unknown} people the town's cards @param {{ id?: unknown, name?: unknown }} who @param {unknown} role @returns {any} */
export function copiedRoleAsHeld(people, who, role) {
  const list = Array.isArray(people) ? people : [];
  const card = (who.id != null && who.id !== '' && list.find((n) => n && n.id === who.id)) || (who.name ? list.find((n) => n && n.name === who.name) : null);
  if (card?.titled === true) return card.role; // R90: the ruler as the page prints them (rulerTitleShown.js :: personShownOf)
  return officeAsHeld(card, role);
}
