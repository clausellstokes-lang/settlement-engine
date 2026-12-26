/**
 * domain/facts/stabilityUnderLegitimacy.js: moved whole out of the end of rulingStructure.js on 2026-12-23, letter for letter
 * (F31's module-line ceiling: a split, never a raise), and to the facts on 2026-12-26, for the pages ask it too. Pure of draws; it imports nothing.
 * @enforced-by tests/generators/power/tiesToday.test.js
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

/** Where the armed power takes no orders from the ruler (the coherence pass of 2026-12-24): the tie beside the word says so. */
const REFUSED = "Tense (the hall's orders are refused)";
/** The words that only stand in for a bare "Stable". */
const STAND_INS = Object.freeze([...Object.values(TENSE_UNDER), REFUSED]);

/** Does the ruler's tie with the armed power say that it takes no orders? A place the criminals rule says nothing of it: the word is one its readers see. @param {any} ps */
function ordersRefused(ps) {
  const rows = Array.isArray(ps?.factions) ? ps.factions : [];
  const ruler = rows.find((/** @type {any} */ f) => f?.isGoverning === true);
  if (!ruler || ruler.category === 'criminal') return false;
  const armed = new Set(rows.filter((/** @type {any} */ f) => f !== ruler && f?.category === 'military').map((/** @type {any} */ f) => f.faction));
  return (Array.isArray(ps.factionRelationships) ? ps.factionRelationships : [])
    .some((/** @type {any} */ r) => r?.type === 'competitive' && r.captureState === undefined && Array.isArray(r.pair) && r.pair.includes(ruler.faction) && r.pair.some((/** @type {string} */ name) => armed.has(name)));
}

/**
 * THE WORD AS THE RECORD STANDS: "Stable" is given back where a stand-in held its place, then the stand-in that is so today is laid: the
 * ruler's standing first, then the refused orders. Every other word stays. Draw-free and idempotent.
 * @param {any} stability @param {any} ps the power structure: its legitimacy, its powers and their ties @returns {any}
 */
export function stabilityAsItStands(stability, ps) {
  if (typeof stability !== 'string') return stability;
  const held = STAND_INS.find((word) => stability === word || stability.startsWith(`${word};`));
  const said = stabilityUnderLegitimacy(held ? `Stable${stability.slice(held.length)}` : stability, ps?.publicLegitimacy);
  return ordersRefused(ps) ? said.replace(/^Stable(?=;|$)/, REFUSED) : said;
}
