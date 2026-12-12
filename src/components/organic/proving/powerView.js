/**
 * proving/powerView.js: THE PROVING POWER TAB'S VIEW (LOOK HOUSES 6, 2026-12-12). What the live Power tab prints, read
 * through the same exported helpers the live tab calls, for the register beside it (PowerRegister.jsx). It computes
 * nothing new: every value is a record field, an exported helper's answer, or one of the live tab's own inline
 * derivations mirrored here UNCHANGED, less what the chair's ruling of Power's measure leaves undrawn (E-66 point 4: no
 * colour, no glyph, no bar).
 *
 * THE DOUBLING EXISTS UNTIL THE SWITCH (the fifteenth chair's ruling on F2, 2026-12-05, item 4, with Power in Economics'
 * place). The live tab keeps its own copy of each mirrored derivation; the guard (tests/ui/powerRegisterProves.test.jsx)
 * holds the printed result equal over the module's table. The mirrored derivations, each named by the live symbol it
 * mirrors in src/components/new/tabs/PowerTab.jsx, power/PowerStrata.jsx or WhoRunsThisTownPanel.jsx:
 *   1. PowerTab's CAPTURE table (its five labels only): CAPTURE_LABEL;
 *   2. PowerStrata's ARCHETYPE_LABEL, RELATIONSHIP_META's labels (metaFor's fallback), `seatListTitle`, `shareKnown`,
 *      `chipDirection`: ARCHETYPE_LABEL, kindLabelOf, seatListTitle, shareKnown, chipDirection;
 *   3. WhoRunsThisTownPanel's PLACE, RANK_WORD, `carriesTitle`, `titleAfter`: PANEL_PLACE, PANEL_RANK_WORD, titleAfter.
 */

/** The live twin this view proves against (the mount walker's PROVING TWIN arm reads it). */
export const PROVING_TWIN = Object.freeze(['src/components/new/tabs/PowerTab.jsx']);

// ── 1 · PowerTab :: CAPTURE, its labels ──
export const CAPTURE_LABEL = Object.freeze({
  none: 'No organised crime',
  adversarial: 'Criminal: Adversarial',
  equilibrium: 'Criminal: Tolerated',
  corrupted: 'Criminal: Corrupted Officials',
  capture: 'Criminal: Governance Captured',
});
/** @param {unknown} key */
export const captureLabelOf = (key) => (Object.hasOwn(CAPTURE_LABEL, String(key)) ? CAPTURE_LABEL[/** @type {keyof typeof CAPTURE_LABEL} */ (String(key))] : CAPTURE_LABEL.none);

// ── 2 · PowerStrata ──
export const ARCHETYPE_LABEL = Object.freeze({
  government: 'Government', noble: 'Noble', military: 'Military', merchant: 'Merchant',
  religious: 'Religious', criminal: 'Criminal', arcane: 'Arcane', craft: 'Craft',
  labor: 'Labour', outsider: 'Outsider', occupation: 'Occupation', civic: 'Civic', other: 'Other',
});
/** @param {string} chip */
export const archetypeLabelOf = (chip) => (Object.hasOwn(ARCHETYPE_LABEL, chip) ? ARCHETYPE_LABEL[/** @type {keyof typeof ARCHETYPE_LABEL} */ (chip)] : 'Other');
const KIND_LABEL = Object.freeze({
  symbiotic: 'Symbiotic', dependent: 'Dependent', subordinate: 'Subordinate', tense: 'Tense', competitive: 'Competitive', corrupted: 'Corrupted',
});
/** A tie's kind as its group's label (metaFor :: label). @param {string} kind */
export const kindLabelOf = (kind) => (Object.hasOwn(KIND_LABEL, kind) ? KIND_LABEL[/** @type {keyof typeof KIND_LABEL} */ (kind)] : (kind || 'Other'));

/** @param {ReadonlyArray<{ role?: string }>} powers @returns {string} */
export function seatListTitle(powers) {
  const held = powers.some((p) => p.role === 'ruler');
  if (!held) return `Contenders for the Seat (${powers.length})`;
  return powers.length > 1 ? `The Seat and Its Contenders (${powers.length})` : 'The Seat';
}

/** @param {{ faction?: { power?: unknown } }} r a roster entry @returns {boolean} */
export function shareKnown(r) {
  const power = r?.faction?.power;
  return typeof power === 'number' && Number.isFinite(power);
}

/** @param {{ pair: string[], direction: string }} e @param {Set<string>} quarrels */
export const chipDirection = (e, quarrels) => (e.direction === 'stable' && quarrels.has(`${e.pair[0]}\u0000${e.pair[1]}`) ? '' : e.direction);

// ── 3 · WhoRunsThisTownPanel ──
export const PANEL_PLACE = Object.freeze({ 1: 'Head', 2: 'Second', 3: 'Third', steward: 'Steward' });
export const PANEL_RANK_WORD = Object.freeze({ 1: 'first', 2: 'second', 3: 'third' });
const carriesTitle = (/** @type {unknown} */ name, /** @type {string} */ title) => new RegExp(`(^|[^\\p{L}])${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu').test(String(name || ''));
/** @param {{ name?: string, title?: string } | null | undefined} face */
export const titleAfter = (face) => (face?.title && !carriesTitle(face.name, String(face.title)) ? `, ${face.title}` : '');
