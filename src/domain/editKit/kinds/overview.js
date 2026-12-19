/**
 * domain/editKit/kinds/overview.js: THE OVERVIEW TAB'S KINDS OF PART (EDIT TABS 1, unit (4); the kit's recipe, step (d)).
 *
 * Two single parts, each a fixed name with no position in it, found on the town's own record (`home` is the record itself):
 *   - THE SETTLEMENT (`part:overview.arrival`): the arrival scene, the town's stored sentence printed under "The settlement";
 *   - SETTLEMENT ORIGIN (`part:overview.origin`): why the town is here, the stored lines printed under "Settlement Origin" (a list
 *     of lines, each a field by its place inside the part; an origin kept as one sentence is the one field).
 * Each is printed in one place on a page the maker stands on (rule (m)): the Overview (the PDF is an export; the old Summary tab is
 * mounted nowhere).
 *
 * NO KIND, by the rules of a hang: a tension (History's kind `tension` serves it on both tabs); a conflict (an eye only); the
 * pressure sentence (no line of its own to carry its marks: it stands in the crisis block or alone, composed as the page draws
 * whether it shows at all); the notable connection (`prominentRelationship.phrasing`, under a key of the record: the frozen shape
 * names a field by one key); the systems health, the crisis pointer, the site lines, the steadings, the world's pressure and the
 * living conditions (worked out or composed as the page draws); the coherence notes (a section the share holds back to start
 * with: the chair's ruling of 22:50 UTC).
 */

/** The two single parts' fixed addresses. */
export const OVERVIEW_ARRIVAL = 'part:overview.arrival';
export const OVERVIEW_ORIGIN = 'part:overview.origin';

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const OVERVIEW_KINDS = Object.freeze({
  arrival: { address: OVERVIEW_ARRIVAL, home: [], heading: 'The settlement', fields: [['arrivalScene', null]] },
  origin: { address: OVERVIEW_ORIGIN, home: [], heading: 'Settlement Origin', fields: [['settlementReason', null]] },
});
