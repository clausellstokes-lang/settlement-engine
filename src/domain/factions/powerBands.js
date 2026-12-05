/**
 * domain/factions/powerBands.js — A POWER'S BAND WORD FROM ITS SHARE, in one home the birth and the players' page both read
 * (FIGURES, the fifteenth chair's ruling ARM P of 2026-12-05). Moved verbatim from `generators/factionDynamics.js`, which
 * re-exports both; the page's projection (`display/printedFigures.js`) labels the shares it prints by the same ladder.
 * Pure.
 */

/**
 * A POWER'S LABEL FROM ITS FINAL SHARE (TAIL-POWERS batch 2: one home for the ladder the multipliers set, so a sentence
 * that measures a power by its strength (the chair's ruling P1) reads the same bands the card prints).
 * @param {number} power the renormalised share @returns {'Dominant' | 'Strong' | 'Significant' | 'Minor' | 'Suppressed'}
 */
export function powerLabelOf(power) {
  const p = Number(power) || 0;
  return p >= 35 ? 'Dominant' : p >= 25 ? 'Strong' : p >= 18 ? 'Significant' : p >= 10 ? 'Minor' : 'Suppressed';
}

/**
 * RECORD-MEASURE-2 G1 (candidate): ONE DOMINANT POWER. "Dominant" is the strongest power's word alone: a second power at
 * the Dominant share reads "Strong", and where the two strongest hold the same share neither dominates (both "Strong").
 * Labels only; no share moves. @param {Array<{ power?: number, powerLabel?: string }>} factions
 */
export function keepOneDominant(factions) {
  const ranked = [...(factions || [])].filter((f) => f?.powerLabel === 'Dominant').sort((a, b) => (b.power || 0) - (a.power || 0));
  if (ranked.length < 2) return;
  const tie = (ranked[0].power || 0) === (ranked[1].power || 0);
  ranked.forEach((f, i) => { if (i > 0 || tie) f.powerLabel = 'Strong'; });
}

/**
 * THE OLD SAVE SHAPE OF THE POWERS (an open item, not a design): a roster in which every row's `power` is a word. It carries
 * no figure at all, so there is no share to take and no band to read off one; it passes as stored until that shape is
 * migrated. A roster with one number among the words is not this shape.
 * @param {unknown} list the roster @returns {boolean}
 */
export function isOldPowerShape(list) {
  return Array.isArray(list) && list.length > 0
    && list.every((row) => !!row && typeof row === 'object' && typeof /** @type {{ power?: unknown }} */ (row).power === 'string');
}

/**
 * POWER WORDS (the fifteenth chair's ruling P1 of 2026-12-05): THE WORD OF EVERY POWER IS THE LADDER OF ITS STORED SHARE, then
 * one Dominant (`keepOneDominant`). The one function every writer of the word calls once the shares are final: a birth after its
 * last power write (`steps/assembleSettlement.js`, after `conserveSeatPower`), every load (`domain/normalizeSettlement.js`), and
 * the players' page over the shares it prints (`display/printedFigures.js`). Only a family whose every row carries a finite numeric
 * share is relabelled: the old save shape (a word in `power`) and a mixed family pass untouched.
 * Labels only; no share moves; idempotent. Mutates the rows in place and returns the list handed in.
 * @template {Array<{ power?: unknown, powerLabel?: string }> | null | undefined} T @param {T} factions @returns {T}
 */
export function powerWordsOfShares(factions) {
  if (!Array.isArray(factions) || !factions.every((f) => f && typeof f.power === 'number' && Number.isFinite(f.power))) return factions; // the old save shape (isOldPowerShape) and a mixed family pass untouched
  for (const f of factions) f.powerLabel = powerLabelOf(/** @type {number} */ (f.power));
  keepOneDominant(/** @type {Array<{ power?: number, powerLabel?: string }>} */ (factions));
  return factions;
}

/**
 * The power structure with `powerWordsOfShares` applied, copied on write: the structure handed in where no word moves (by
 * reference, so a record already true is byte-identical), else a copy whose moved rows are copies. Never mutates its input.
 * @template P @param {P} powerStructure @returns {P}
 */
export function withPowerWordsOfShares(powerStructure) {
  const factions = /** @type {{ factions?: unknown } | null | undefined} */ (powerStructure)?.factions;
  if (!Array.isArray(factions)) return powerStructure;
  const rows = powerWordsOfShares(factions.map((f) => (f && typeof f === 'object' ? { ...f } : f)));
  if (rows.every((f, i) => !f || typeof f !== 'object' || f.powerLabel === factions[i].powerLabel)) return powerStructure;
  return /** @type {P} */ ({ ...powerStructure, factions: rows.map((f, i) => (f && typeof f === 'object' && f.powerLabel !== factions[i].powerLabel ? f : factions[i])) });
}
