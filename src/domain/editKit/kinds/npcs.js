/**
 * domain/editKit/kinds/npcs.js: THE NPCs TAB'S KIND OF PART (EDIT TABS 1, unit (1); the kit's recipe, step (d)).
 *
 * A PERSON is a card of the veil's kind `npc`, named by the address the page's hiding gives it (`card:npc:<veil id>`), found
 * in the town's own roster alone (`npcs`; the powers' rosters hold copies of the same people, and a part is one part). Its
 * one field is the constraint after its lead: the town's own stored words of a person, printed on the person's own card alone.
 *
 * NO FIELD (the chair's ruling of 19:39 UTC on 2026-12-18, and rule (m): a field takes a quill only where its words stand in one
 * place on the page): the name and the title (printed in ties, powers, the seat and the prose too; a rename is the town
 * editor's); Temperament, Flaw and Goal (options a maker picks, the town editor's); the secret (it keeps its live editor); the
 * structural position (worked out); the role, the house, the standing, the power tail, the ties, the wants, the whereabouts,
 * the disposition, how they deal and the allegiance lines (composed as the page draws, or worked out by the engine); and
 * nothing of how a person looks, talks or fidgets.
 */

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const NPC_KINDS = Object.freeze({
  person: { card: 'npc', lists: [['npcs']], heading: 'Key NPCs',
    fields: [['activeConstraint', 'Constraint']] },
});
