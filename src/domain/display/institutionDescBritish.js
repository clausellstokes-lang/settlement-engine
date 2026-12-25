/**
 * domain/display/institutionDescBritish.js — THE ONE SPELLING, PRINTED, AT THE ONE READER OF A HOUSE's DESCRIPTION
 * (SPELLING 3, group (B) of the chair's ruling on the count, 01:49 UTC on 2026-12-20; rule (b) of Z-32 point 4; the
 * owner's word of 2026-12-19, "Do British spelling everywhere", the -ize ending kept).
 *
 * A PRINT STEP: it changes what a person reads and nothing that is stored, keyed, compared or sent. The variant tables
 * keep their keys letter for letter, a saved house keeps its `desc`, and every lookup reads the stored line first
 * (`institutionDescShown.js` calls this last, on its own return). It turns a line British only where the line is one the
 * catalogue's tables know (`isKnownDescLine`); a DM's own words, a custom house's words and the fail-closed road (no
 * audience) never reach it and print as stored.
 *
 * BY MEANING (the chair's ruling (B)): "License" the verb stays (met in no description); a tale's "story" stays and a
 * floor's turns "storey"; a draught animal's and a boat's draught turn "draught" (choice (f)); a noun "practice" and a verb
 * "checks" stay; "toward" turns "towards" (choice (f)); an -ise form turns -ize (rule (e)); "appraise" and "practised" are
 * left (-ise in every spelling, and the British verb). Only the words the tables hold are listed: the case walks every
 * line the tables know against the one spelling's table (`tests/lint/oneSpelling.table.json`) and goes red on one left.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/copy/houseDescBritish.test.js
 */
import { DESC_LATE_SIBLINGS, DESC_VARIANT_SIBLINGS, INSTITUTION_DESC_VARIANTS } from '../../data/institutionDescVariants.js';
import { institutionalCatalog } from '../../data/institutionalCatalog.js';
import { lineText } from '../facts/drawDeclared.js'; import { asThePoolsSpell } from './poolSpelling.js';
import { speakTierNoun } from './stateProse/stateProseKernel.js';
import { twinIdentityOf } from './institutionDescChurchTwins.js';
import { DESC_PLAIN } from './institutionDescPlain.js';

// the print step itself, which carries no table
export { DESC_BRITISH_WORDS, descPrintedBritish } from './descWordsBritish.js';

/** Every line the catalogue's tables hold: the catalogue's own descriptions, the variants' lines and both sibling tables. */
function tableLines() {
  /** @type {string[]} */ const lines = [];
  for (const tier of Object.values(institutionalCatalog || {})) for (const cat of Object.values(tier || {})) for (const row of Object.values(cat || {})) {
    const d = row && typeof row === 'object' ? /** @type {{ desc?: unknown }} */ (row).desc : null;
    if (typeof d === 'string') lines.push(d);
  }
  for (const table of [INSTITUTION_DESC_VARIANTS, DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS]) for (const set of Object.values(table)) for (const l of Array.isArray(set) ? set : []) lines.push(lineText(l));
  return lines.filter((l) => typeof l === 'string');
}

/** @type {Map<string, Set<string>>} tier noun → every table line, spoken in that noun */
const KNOWN = new Map();

/**
 * Whether a stored description is a line the catalogue's tables know (spoken in the town's tier noun), or a line of the
 * church twins' pools. A custom house's words and a DM's are not. @param {string} own @param {string} noun @returns {boolean}
 */
export function isKnownDescLine(own, noun) {
  if (typeof own !== 'string' || !own.trim()) return false;
  let known = KNOWN.get(noun);
  // the plain table's keys too: a catalogue line since replaced by its plain form is still stored in older saves
  if (!known) { known = new Set([...tableLines(), ...DESC_PLAIN.map(([stored]) => stored)].map((l) => speakTierNoun(l, noun).trim())); KNOWN.set(noun, known); }
  return known.has(asThePoolsSpell(own.trim())) || twinIdentityOf(own) !== null;
}

/** @returns {ReadonlyArray<string>} every line the tables hold (for the case's walk) */
export const descTableLines = () => Object.freeze(tableLines());
