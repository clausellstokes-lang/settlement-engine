/**
 * domain/people/leadTieToday.js: THE NOTABLE CONNECTION SAYS WHAT THE TIE SAYS TODAY (ROUND 3, COPIES). The settlement keeps the words of its lead tie a
 * second time, by value (`prominentRelationship`). A change that gives the two people another kind of tie leaves that copy behind, and the first page
 * then tells a tie that stands nowhere else. Where the two still have a tie and none of theirs says the copy's words, the copy is read from the tie.
 *
 * A maker's own words are never touched, a pair with no tie left is the removal's to answer, and nothing is written. Pure.
 * @enforced-by tests/domain/coherence/round3CopiesChanges.test.js
 */
import { isMakersWords } from '../display/makersWords.js';

/** @typedef {Record<string, any>} Rec */
const isRow = (/** @type {unknown} */ v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** @template T @param {T} settlement @returns {T} the same object where the copy stands */
export function withLeadTieToday(settlement) {
  const s = /** @type {Rec} */ (/** @type {unknown} */ (settlement));
  const lead = s?.prominentRelationship;
  if (!isRow(lead) || !Array.isArray(s.relationships)) return settlement;
  const theirs = s.relationships.filter((/** @type {Rec} */ t) => isRow(t) && typeof t.description === 'string' && [t.npc1Name, t.npc2Name].includes(lead.npc1) && [t.npc1Name, t.npc2Name].includes(lead.npc2) && t.npc1Name !== t.npc2Name);
  if (!theirs.length || theirs.some((/** @type {Rec} */ t) => t.typeName === lead.type)) return settlement;
  if ([lead.phrasing, lead.full, lead.tension].some((line) => isMakersWords(s, line))) return settlement;
  const [tie] = theirs;
  const phrasing = lead.phrasing === lead.full || !tie.tension ? tie.description : lead.phrasing === lead.tension ? tie.tension : `${tie.description} ${tie.tension}`;
  return /** @type {T} */ (/** @type {unknown} */ ({ ...s, prominentRelationship: { ...lead, type: tie.typeName, full: tie.description, tension: tie.tension, phrasing } }));
}
