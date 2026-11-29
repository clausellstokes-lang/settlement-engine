/**
 * data/institutionDescRange.js — THE LINES ADDED TO THE HOUSE DESCRIPTIONS (point 125, RANGE; the twelfth chair's ruling of
 * 2026-11-29). EMPTY until the words are ruled.
 *
 * A house's description is drawn at birth and STORED (`steps/institutionDescDraw.js`), so a saved town keeps the words its
 * DM has read. The pools in `institutionDescVariants.js` are FROZEN in their count (`tests/generators/
 * institutionDescRange.test.js` holds every key's count): a line appended there would re-deal the births of every holder.
 * A new line is written HERE instead, under the table key it is true of (`<tier>|<category>|<name>`: ONE size each, so a
 * line that names the size is written for that size alone), with an id of its own (`R<n>`, never reused, never `@<n>`).
 * The birth draw keeps its pick over the frozen pool and takes an added line only where it outranks every original
 * (`kernel/proseHash.js :: addedAtHead`): a born house moves only TO an added line, in about k of every n + k holders.
 * Each row declares as the variant table's column does (`needs`, `excludes`, `crisis`; silence admits everywhere).
 *
 * @type {Readonly<Record<string, ReadonlyArray<Readonly<{ id: string, text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string>, crisis?: ReadonlyArray<string> }>>>>}
 */
export const INSTITUTION_DESC_RANGE = Object.freeze({});
