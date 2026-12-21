/**
 * src/data/people/widenedTieLines.js: the new kinds of tie, as DATA (TIES 2; the owner's order of 2026-12-21,
 * "Update and expand ties and quarrels"; the sheet docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md, part B, for
 * the owner to strike: a struck kind leaves by the revert of its own commit).
 *
 * In every line `r` is the card the kind's row of the sheet names first and `s` the other (the tie draw writes
 * the two in that order: `generators/npc/tieWiden.js :: WIDENED_TIE_FACTS`). desc[i] and tension[i] are written as a
 * pair: one index picks both (`relationshipArchetypes.js :: createTieProseDraw`). Every line is marked
 * `colour: true`: none names a house, an office, a faith or a count of years, so none presumes a fact of the
 * record. `npcData.js` wraps these arrays in its own `pairProse` and joins the kinds into
 * STRESS_ECONOMIC_EFFECTS; each rides one of the ten standing type words, so every reader of a tie's type
 * (the hiding among them) reads a new kind as it reads the standing ones.
 */

/** @typedef {{ name?: string }} TieCard */
/** @typedef {Readonly<{ line: (r: TieCard, s: TieCard) => string, colour: boolean }>} TieRow */

export const WIDENED_TIE_LINES = Object.freeze({

});

/**
 * THE WIDENING (the sheet, part A): the new kinds that may stand in a rolled kind's place, where their fact holds
 * of the two people. A rolled kind not listed here does not widen.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const TIE_WIDENS = Object.freeze({
});
