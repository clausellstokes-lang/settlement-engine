/**
 * data/verySafeLines.js — THE VERY SAFE SENTENCES, DECLARED (SURVEY S-D-Y1, Y1-b and Y1-c, the chair's rulings of 15:50, 18:55
 * and 19:56 UTC, 2026-11-28; every word the chair's, for the owner's veto).
 *
 * Each cell is a declared set drawn through the door (`domain/facts/drawDeclared.js :: resolveDeclared`) on the finished
 * record's facts: a sentence that names the streets declares `tier: ≥ village`; below a village its twin (`twinOf`) prints.
 * `{force}` is the force the stored sentence names (`safetyProfile.js`: "; the {lawRef} sees to that"), filled after the draw.
 *   reader / readerNoForce  a READER's page, every stored Very Safe sentence with no crime wave (Y1-b: it reads no house)
 *   wave / waveNoForce      the owner's (i): a crime wave in force; and a READER's, where the wave stands (S-D-Y1-d: a
 *                           tension's existence is never hidden, X-21b)
 *   house / houseNoForce    the owner's (ii): an organised criminal house on the live roster, no wave
 * Read by `domain/display/verySafeLineShown.js`.
 *
 * Pure data.
 * @enforced-by tests/security/verySafeLineFloor.test.jsx
 */

/** @typedef {Readonly<{ text: string, needs?: ReadonlyArray<string>, twinOf?: string }>} VerySafeLine */
/** @type {Readonly<Record<string, ReadonlyArray<VerySafeLine>>>} */
export const VERY_SAFE_LINES = Object.freeze({
  reader: Object.freeze([
    Object.freeze({ text: 'The {force} keeps order in the streets.', needs: ['tier: ≥ village'] }),
    Object.freeze({ text: 'The {force} keeps order here.', twinOf: 'The {force} keeps order in the streets.' }),
  ]),
  readerNoForce: Object.freeze([
    Object.freeze({ text: 'Order holds in the streets.', needs: ['tier: ≥ village'] }),
    Object.freeze({ text: 'Order holds here.', twinOf: 'Order holds in the streets.' }),
  ]),
  wave: Object.freeze([
    Object.freeze({ text: 'The {force} keeps order in the streets, but crime is rising all the same.', needs: ['tier: ≥ village'] }),
    Object.freeze({ text: 'The {force} keeps order, but crime is rising all the same.', twinOf: 'The {force} keeps order in the streets, but crime is rising all the same.' }),
  ]),
  waveNoForce: Object.freeze([
    Object.freeze({ text: 'Order holds in the streets, but crime is rising all the same.', needs: ['tier: ≥ village'] }),
    Object.freeze({ text: 'Order holds, but crime is rising all the same.', twinOf: 'Order holds in the streets, but crime is rising all the same.' }),
  ]),
  house: Object.freeze([
    Object.freeze({ text: 'Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms; the {force} sees to the streets.', needs: ['tier: ≥ village'] }),
    Object.freeze({ text: 'Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms; the {force} sees to the rest.', twinOf: 'Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms; the {force} sees to the streets.' }),
  ]),
  houseNoForce: Object.freeze([
    Object.freeze({ text: 'Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms.' }),
  ]),
});
