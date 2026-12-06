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
