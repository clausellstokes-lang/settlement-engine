/**
 * domain/editKit/kinds/relationships.js: THE RELATIONSHIPS TAB'S KIND OF PART (EDIT TABS 1, unit (2); the kit's recipe, step (d)).
 *
 * A TIE between two people is a card of the veil's kind `relationship`, named by the address the page's hiding gives it
 * (`card:relationship:<veil id>`), found in the town's own list of ties (`relationships`). Its fields are the town's stored words
 * of the tie, in the order its card prints them: its description and its line of tension, neither with a lead. Both are printed
 * through the kit wherever a page prints them: the tab and the dossier search's tie card (G-T7, the chair's grant of 21:16 UTC).
 *
 * A QUARREL (QUILLS 1; row 12 of the one table) is a card of the kind `conflict` with TWO HOMES: found in the town's `conflicts`,
 * its words laid in the powers' list too. Its issue is a part of its id, so a reworded one keeps the id its forged words gave it.
 *
 * NO KIND: the neighbours, the cross-settlement contacts and engagements, the neighbour mirror
 * (no card of the veil, so no address of their own).
 */

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const RELATIONSHIP_KINDS = Object.freeze({
  tie: { card: 'relationship', lists: [['relationships']], heading: 'NPC Relationships',
    fields: [['description', null], ['tension', null]] },
  quarrel: { card: 'conflict', lists: [['conflicts']], also: [['powerStructure', 'conflicts']], heading: 'Active Conflicts',
    fields: [['issue', null], ['stakes', 'At stake'], ['plotHooks', 'Hook']] },
});
