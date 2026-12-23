/**
 * power/stabilityUnderLegitimacy.js: moved whole out of the end of rulingStructure.js on 2026-12-23, letter for letter
 * (F31's module-line ceiling: a split, never a raise). Pure of draws; it imports nothing.
 */

/**
 * THE STABILITY UNDER A LEGITIMACY CRISIS (TAIL-POWERS-3 P16 (G2), lifted out of the power step's return for the tail of
 * the ruler's place, the chair's ruling of 15:34 UTC on 2026-12-20, point 4 (b); the same rule): no bare "Stable" beside
 * a Legitimacy Crisis. Draw-free and idempotent (the rewritten word no longer matches). At the END of the file so no
 * cited line moves.
 * @param {unknown} stability @param {{ label?: unknown } | null | undefined} publicLegitimacy @returns {any}
 */
export function stabilityUnderLegitimacy(stability, publicLegitimacy) {
  return /^Stable(;|$)/.test(String(stability)) && publicLegitimacy?.label === 'Legitimacy Crisis'
    ? String(stability).replace(/^Stable/, "Tense (the seat has lost the people's trust)") : stability;
}
