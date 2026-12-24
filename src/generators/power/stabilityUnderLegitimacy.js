/**
 * power/stabilityUnderLegitimacy.js: moved whole out of the end of rulingStructure.js on 2026-12-23, letter for letter
 * (F31's module-line ceiling: a split, never a raise). Pure of draws; it imports nothing.
 */

/** What stands in place of a bare "Stable", by the ruler's standing. @type {Readonly<Record<string, string>>} */
const TENSE_UNDER = Object.freeze({
  'Legitimacy Crisis': "Tense (the seat has lost the people's trust)",
  Contested: 'Tense (the right to rule is contested)',
});

/**
 * THE STABILITY UNDER A RULER WHOSE STANDING FAILS: no bare "Stable" beside a Legitimacy Crisis, nor beside a right to
 * rule that is contested. Draw-free and idempotent (the rewritten word no longer matches).
 * @param {unknown} stability @param {{ label?: unknown } | null | undefined} publicLegitimacy @returns {any}
 */
export function stabilityUnderLegitimacy(stability, publicLegitimacy) {
  const said = TENSE_UNDER[String(publicLegitimacy?.label ?? '')];
  return said && /^Stable(;|$)/.test(String(stability)) ? String(stability).replace(/^Stable/, said) : stability;
}
