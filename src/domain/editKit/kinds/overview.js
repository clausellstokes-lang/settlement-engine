/**
 * domain/editKit/kinds/overview.js: THE OVERVIEW TAB'S KINDS OF PART (EDIT TABS 1, unit (4); the kit's recipe, step (d)).
 *
 * Single parts, each a fixed name with no position in it, found on the town's own record (`home` is the record itself):
 *   - THE SETTLEMENT (`part:overview.arrival`): the arrival scene, the town's stored sentence printed under "The settlement";
 *   - SETTLEMENT ORIGIN (`part:overview.origin`): why the town is here, the stored lines printed under "Settlement Origin" (a list
 *     of lines, each a field by its place inside the part; an origin kept as one sentence is the one field).
 * Each is printed in one place on a page the maker stands on (rule (m)): the Overview (the PDF is an export; the old Summary tab is
 * mounted nowhere).
 *
 *   - THE PRESSURE LINE (`part:overview.pressure`) and THE LINE IN QUOTES at the head (`part:history.character`, printed on History's
 *     head and this page's, one address): QUILLS 1, rows 2 and 5 of the one table.
 *
 * NO KIND, by the rules of a hang: a tension (History's kind `tension` serves it on both tabs); the notable connection (it is a tie
 * said again, and takes the tie's own marks); the systems health, the crisis pointer, the site lines, the steadings, the world's pressure and the
 * living conditions (worked out or composed as the page draws); the coherence notes (a section the share holds back to start
 * with: the chair's ruling of 22:50 UTC).
 */

/** The single parts' fixed addresses. */
export const OVERVIEW_ARRIVAL = 'part:overview.arrival';
export const OVERVIEW_ORIGIN = 'part:overview.origin';
export const OVERVIEW_PRESSURE = 'part:overview.pressure';
export const HISTORY_CHARACTER = 'part:history.character';

/** The marks of the line in quotes at the head, the same on both pages that print it. */
export const CHARACTER_MARKS = Object.freeze({ address: HISTORY_CHARACTER, eyeAddress: 'block:history.character', label: 'the line in quotes', quill: true });

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const OVERVIEW_KINDS = Object.freeze({
  arrival: { address: OVERVIEW_ARRIVAL, home: [], heading: 'The settlement', fields: [['arrivalScene', null]] },
  origin: { address: OVERVIEW_ORIGIN, home: [], heading: 'Settlement Origin', fields: [['settlementReason', null]] },
  pressure: { address: OVERVIEW_PRESSURE, home: [], heading: 'Pressure', fields: [['pressureSentence', null]] },
  character: { address: HISTORY_CHARACTER, home: ['history'], heading: 'Character', fields: [['historicalCharacter', null]] },
});
