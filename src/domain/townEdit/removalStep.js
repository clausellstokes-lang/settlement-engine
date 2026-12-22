/**
 * domain/townEdit/removalStep.js: FROM A CARD'S ADDRESS TO ITS REMOVAL, AND WHAT OF THE SAVED ROW GOES WITH IT (REMOVING 1, (r) and (s);
 * the owner's word of 08:21 UTC on 2026-12-22, "Here you can also choose to just delete it").
 *
 *   removalStepOf(address)     the one change that deletes the card, for the one door (door.js), or null for a part that is not deleted whole
 *   addressesGone(delta)       the cards of a past event, a tension, a tie or a quarrel that a change's delta removes, each by its address
 *   rowHalfOf(row, addresses)  what the saved row holds on those cards beside the record: the maker's words on them, and the eyes that hide them
 *
 * Pure, and a leaf: it loads no simulator, so a page may import it eagerly. It writes nothing.
 * @enforced-by tests/domain/townEdit/removeEntry.test.js
 */
import { parseVeilAddress, readShareVeil } from '../display/galleryVeil.js';

/** @typedef {{ kind: string, id: string }} RemovalStep */

/** Each kind of card that is deleted whole: the door's word for it, and what the delta calls the thing. */
const REMOVED_WHOLE = Object.freeze({
  npc: Object.freeze({ step: 'remove-person', thing: 'person' }),
  event: Object.freeze({ step: 'remove-event', thing: 'event' }),
  tension: Object.freeze({ step: 'remove-tension', thing: 'tension' }),
  relationship: Object.freeze({ step: 'remove-tie', thing: 'tie' }),
  conflict: Object.freeze({ step: 'remove-quarrel', thing: 'quarrel' }),
});

/** @param {unknown} address a card's address, as its eye and its quill have it (`card:event:<id>`) @returns {RemovalStep | null} */
export function removalStepOf(address) {
  const card = parseVeilAddress(address);
  if (!card || card.type !== 'card' || !Object.hasOwn(REMOVED_WHOLE, card.kind)) return null;
  return { kind: REMOVED_WHOLE[/** @type {keyof typeof REMOVED_WHOLE} */ (card.kind)].step, id: card.id };
}

/** The card kinds whose words and hide go with the card. A person's stay on the row, listed by the removal of a person (removePerson.js, R-9). */
/** @type {ReadonlyMap<string, string>} */
const CARD_OF_THING = new Map(Object.entries(REMOVED_WHOLE).filter(([card]) => card !== 'npc').map(([card, { thing }]) => [thing, card]));

/** @param {ReadonlyArray<import('./delta.js').DeltaLine>} delta @returns {string[]} each once, in the delta's order */
export function addressesGone(delta) {
  return [...new Set((delta || []).filter((l) => l?.op === 'remove' && CARD_OF_THING.has(l.thing?.kind)).map((l) => `card:${CARD_OF_THING.get(l.thing.kind)}:${l.thing.id}`))];
}

/**
 * What the saved row holds on some cards: each part's words, as the kit's door takes them, and the addresses that hide it.
 * @typedef {{ words: Array<{ part: string, entries: Array<Record<string, unknown>> }>, hides: string[] }} RowHalf
 * @param {{ dossier_edits?: unknown, gallery_member_overrides?: Parameters<typeof readShareVeil>[0] } | null | undefined} row the saved row @param {ReadonlyArray<string>} addresses @returns {RowHalf}
 */
export function rowHalfOf(row, addresses) {
  const edits = /** @type {Array<Record<string, unknown>>} */ (Array.isArray(row?.dossier_edits) ? row.dossier_edits : []);
  const words = addresses.map((part) => ({ part, entries: edits.filter((e) => e?.part === part).map(({ part: _part, ...entry }) => entry) })).filter((p) => p.entries.length > 0);
  // the last writing of an address is the one that stands
  const hidden = new Map(readShareVeil(row?.gallery_member_overrides).deltas.map((d) => [d.address, d.hidden]));
  return { words, hides: addresses.filter((a) => hidden.get(a) === true) };
}
