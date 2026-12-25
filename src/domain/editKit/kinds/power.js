/**
 * domain/editKit/kinds/power.js: THE POWER PAGE'S KINDS OF PART (QUILLS 1; rows 9 to 11 of the one table, `QUILL-PARTS.md`).
 *
 *   - A POWER (`card:faction:<veil id>`): its description. Its name is renamed on the powers' page, its share is worked out.
 *   - THE RECENT CONFLICT (`part:power.conflict`): the sentence that closes the account of who governs.
 *   - A TIE BETWEEN TWO POWERS: an item with no id, marked by its pair as the record keeps it.
 *   - A QUARREL (row 12 of the table) is a card of the kind `conflict` with TWO HOMES: found in the town's `conflicts`, its words laid in
 *     the powers' list too. Its issue is a part of its id, so a reworded one keeps the id its forged words gave it.
 */

/** The recent conflict's fixed address, and its eye's. */
export const POWER_CONFLICT = 'part:power.conflict';

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const POWER_KINDS = Object.freeze({
  power: { card: 'faction', lists: [['powerStructure', 'factions']], heading: 'The Powers',
    // the print reads a power's `description` before its `desc`
    twins: { desc: ['description'] }, fields: [['desc', null]] },
  recentConflict: { address: POWER_CONFLICT, home: ['powerStructure'], heading: 'Recent conflict', fields: [['recentConflict', null]] },
  powerTie: { item: ['powerStructure', 'factionRelationships'], heading: 'Ties between the powers',
    marked: (tie) => (Array.isArray(tie?.pair) && tie.pair.length === 2 ? `${tie.pair[0]}|${tie.pair[1]}` : null), fields: [['narrative', null]] },
  quarrel: { card: 'conflict', lists: [['conflicts']], also: [['powerStructure', 'conflicts']], heading: 'Active conflicts',
    fields: [['issue', null], ['stakes', 'At stake'], ['plotHooks', 'Hook']] },
});
