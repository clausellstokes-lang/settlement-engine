/**
 * domain/display/verySafeLineShown.js — THE VERY SAFE SENTENCE ON THE FINISHED RECORD (SURVEY S-D-Y1, the chair's ruling of
 * 15:50 UTC, 2026-11-28; the words are the chair's, for the owner's veto).
 *
 * The safety profile writes, for a Very Safe town (`generators/safetyProfile.js`), "Visitors can walk anywhere at any hour,
 * and there is little crime; the {force} sees to that." on its score alone, which reads no crime atom: it printed beside a
 * live crime wave (V 5 pages) and an organised criminal house (V 19). On the page it reads the finished record:
 *   (i) A CRIME WAVE IN FORCE (the live tension: crime is rising faster than it is answered, so "walk anywhere at any hour"
 *       no longer holds either): "The {force} keeps order in the streets, but crime is rising all the same." / no force
 *       named: "Order holds in the streets, but crime is rising all the same."
 *   (ii) AN ORGANISED CRIMINAL HOUSE ONLY (no wave): "Visitors can walk anywhere at any hour, though what crime there is keeps
 *       to the back rooms; the {force} sees to the streets." / no force named: "…keeps to the back rooms."
 * The sentence's other clauses (the gates, the charter hall, the monster note) stay as stored.
 *
 * THE FLOOR, BINDING BOTH (the floor lesson of 122-B-4, 122-B-5 and 122-T-2): a criminal house is hideable by class and a
 * tension card by card (`galleryVeil.js`: kind `tension` over `history.currentTensions`), so a READER's line reads both facts
 * over the veil-invariant floor: the houses less every hideable house (`traditions/traditionFloor.js :: traditionFloorOf`),
 * the tensions less every hideable tension (all of them). No veil state moves the reader's line; the owner's names both.
 *
 * Pure: no randomness, no clock, no write. An audience not stated returns the line as handed (fails closed).
 * @enforced-by tests/security/verySafeLineFloor.test.jsx
 */
import { crimeWaveStands } from '../facts/lawBand.js';
import { criminalStructureKeyOf } from '../facts/criminalStructureKey.js';
import { traditionFloorOf } from '../traditions/traditionFloor.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** The stored Very Safe sentence and its force (`safetyProfile.js`: "; the {lawRef} sees to that", absent with no force). */
const STORED = /^Visitors can walk anywhere at any hour, and there is little crime(?:; the ([^.;]+?) sees to that)?\./;

/**
 * @param {unknown} text the safety line as printed so far
 * @param {unknown} record the FINISHED record the page reads
 * @param {{ audience?: 'owner' | 'reader' }} [options]
 * @returns {unknown} the line, its Very Safe sentence read on the record
 */
export function verySafeLineShown(text, record, options = {}) {
  const audience = options.audience === 'owner' || options.audience === 'reader' ? options.audience : null;
  if (typeof text !== 'string' || !audience || !record || typeof record !== 'object') return text;
  const m = STORED.exec(text);
  if (!m) return text;
  const r = /** @type {{ institutions?: unknown, history?: Record<string, unknown> | null }} */ (record);
  // the reader's floor: every hideable house out, every tension out (a tension is hideable card by card)
  // the houses in business (`liveInstitutions`, the ruin filter: a ruined guild is no organised crime now), the floor's own base
  const houses = audience === 'reader' ? /** @type {{ institutions?: unknown }} */ (traditionFloorOf(r)).institutions : liveInstitutions(/** @type {never} */ (r));
  const tensions = audience === 'reader' ? { ...r, history: { ...(r.history || {}), currentTensions: [] } } : r;
  const wave = crimeWaveStands(tensions);
  // an organised criminal HOUSE (the structure ladder over the houses alone: a criminal power with no premises is not one)
  const organised = criminalStructureKeyOf(/** @type {never} */ ({ institutions: Array.isArray(houses) ? houses : [] })) === 'organized';
  const force = m[1];
  const sentence = wave
    ? (force ? `The ${force} keeps order in the streets, but crime is rising all the same.` : 'Order holds in the streets, but crime is rising all the same.')
    : organised
      ? (force ? `Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms; the ${force} sees to the streets.` : 'Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms.')
      : null;
  return sentence ? text.replace(m[0], sentence) : text;
}
