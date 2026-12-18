/**
 * domain/editKit/kinds/npcs.js: THE NPCs TAB'S KIND OF PART (EDIT TABS 1, unit (1); the kit's recipe, step (d)).
 *
 * A PERSON is a card of the veil's kind `npc`, named by the address the page's hiding gives it (`card:npc:<veil id>`), found
 * in the town's own roster alone (`npcs`; the powers' rosters hold copies of the same people, and a part is one part). Its
 * fields are the town's own stored words of a person that the maker may change, in the order the card prints them: the
 * name, the title, and the constraint after its lead.
 *
 * NO FIELD, by the rules of a hang (the start file's (c) and (d)): the role, the house, the standing, the power tail, the
 * ties, the wants and the goal, the whereabouts, the disposition, how they deal and the allegiance lines (composed as the
 * page draws, or worked out by the engine); the structural position (the engine's reading of a person's standing in the
 * powers); and nothing of how a person looks, talks or fidgets. The secret and the traits kept under a key of the record
 * (`personality`, `goal`, `secret`) wait for the chair's word: a field here is named by one key of the part.
 */

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const NPC_KINDS = Object.freeze({
  person: { card: 'npc', lists: [['npcs']], heading: 'Key NPCs',
    fields: [['name', null], ['title', null], ['activeConstraint', 'Constraint']] },
});
