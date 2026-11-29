/**
 * data/viewRangeLines.js — THE LINES ADDED TO TWO VIEW-TIME POOLS THAT DRAW BY A MODULO OR BY NO DRAW (point 125, RANGE;
 * the twelfth chair's ruling of 2026-11-29). EMPTY until the words are ruled.
 *
 * Each pool keeps its own pick over its original lines, and an added line takes the place only where it outranks every
 * original in the rendezvous rank (`kernel/proseHash.js :: addedAtHead`): a page moves only TO an added line.
 *   SEAT_SENTENCE_RANGE  the seat sentence (`display/governanceAccount.js`, its pick `arrangementOf(seed, 'seat', 3)` over
 *                        three arrangements): a row is `{ id, text, occupied }`, `text` a template over `{place}`, `{ruler}`,
 *                        `{Ruler}`, `{who}` (the holder with a trailing comma where a role follows) and `{whoEnd}`, and
 *                        `occupied` its twin under an occupation (declared `crisis: ['occupied']` by the site, as the
 *                        three originals' twins are), over the same slots.
 *   CRISIS_MARK_RANGE    the mark before a row a crisis stops (`display/crisisStoppedRow.js :: crisisMarkText`, one line a
 *                        kind): a row is `{ id, kind, text, needs }` as the originals are; ONE WORDING A TOWN for each kind
 *                        (the pick is keyed on the town and the kind, never on the row).
 * Ids are the row's own (`S<n>`, `M<n>`), never reused, never of the form `@<n>`.
 */

/** @type {ReadonlyArray<Readonly<{ id: string, text: string, occupied: string }>>} */
export const SEAT_SENTENCE_RANGE = Object.freeze([]);

/** @type {ReadonlyArray<Readonly<{ id: string, kind: string, text: string, needs: ReadonlyArray<string> }>>} */
export const CRISIS_MARK_RANGE = Object.freeze([]);
