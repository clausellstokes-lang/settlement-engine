/**
 * domain/editKit/personLines.js: THE LINES OF A PERSON THAT THEIR PAGE LETS A MAKER WRITE BY HAND, and where each stands on the person's card
 * (components/townPages/TownPersonPage.jsx, SENTENCES). The one table of the parts (partFields.js) names a person's constraint alone; the other five are
 * written on the person's own page. An enhancement writes all six anew, and names each by the person's address and the line's field here
 * (`card:npc:<veil id>`), so the page and the server read this list and no other.
 */

/** @typedef {{ line: string, field: Array<string|number>, lead: string }} PersonLine  `line`: the page's own key of the part */

/** @type {ReadonlyArray<PersonLine>} */
export const PERSON_LINES = Object.freeze([
  { line: 'goal-short', field: ['goal', 'short'], lead: 'Wants now' },
  { line: 'goal-long', field: ['goal', 'long'], lead: 'Wants in life' },
  { line: 'secret', field: ['secret', 'what'], lead: 'Secret' },
  { line: 'presentation', field: ['presentation', 'impression'], lead: 'Way of dealing with others' },
  { line: 'hook', field: ['plotHooks', 0], lead: 'Hook' },
  { line: 'constraint', field: ['activeConstraint'], lead: 'Constraint' },
]);
