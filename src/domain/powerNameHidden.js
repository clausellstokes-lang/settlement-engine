/**
 * powerNameHidden.js: ONE READING FOR EVERY ROAD THAT NAMES A POWER. Whether a new name reads as the name of ANOTHER power
 * the town keeps hidden, in any form: the name itself, with a leading article, in any letter case, with spaces about it or
 * doubled inside it, with '_' for a space.
 *
 * `powerNameHeld.js :: powerNameHeldBy` asks it first, so every place that names a power refuses alike, as a name another
 * power has, in the words that refusal already has. The town editor's door (`townEdit/powerRename.js`) asks it with the
 * veil's own case fold.
 *
 * A LEAF beside the held-name leaf: the name is read through `rulingPower.js :: nameOf`, the one accessor. It is no matcher
 * of the cascade's and rewrites nothing.
 */
import { nameOf } from './rulingPower.js'; import { layHiddenNameReading } from './hiddenNameDoor.js';
import { foldCase } from './display/caseFold.js'; // F3 (fold): the veil's case fold, read beside this leaf's own; from its leaf, never through the veil (the first load reads this file)

/**
 * @param {{ powerStructure?: { factions?: unknown } | null } | null | undefined} settlement
 * @param {unknown} own the renamed power's present name
 * @param {unknown} asked the name asked for
 * @param {(text: string) => string} [fold] the case fold (this leaf's own: the engine's lower case of the upper case)
 * @returns {boolean}
 */
export function readsAsHiddenPowerName(settlement, own, asked, fold = (t) => t.toUpperCase().toLowerCase()) {
  /** @param {unknown} n @param {(text: string) => string} f */
  const readBy = (n, f) => f(String(n ?? '')).replaceAll('_', ' ').replace(/\s+/g, ' ').trim().replace(/^the /, '');
  const folds = [fold, foldCase];
  const read = (/** @type {unknown} */ n) => folds.map((f) => readBy(n, f));
  const want = read(asked);
  if (!want.some(Boolean)) return false;
  const mine = typeof own === 'string' ? own.trim() : '';
  const rows = settlement?.powerStructure?.factions;
  return (Array.isArray(rows) ? rows : []).some((row) => {
    if (!row || typeof row !== 'object' || /** @type {{ hidden?: unknown }} */ (row).hidden !== true) return false;
    const label = String(nameOf(/** @type {import('./rulingPower.js').RulingFaction} */ (row)) ?? '').trim();
    return !!label && label !== mine && read(label).some((r, i) => !!r && r === want[i]);
  });
}

layHiddenNameReading(readsAsHiddenPowerName); // the store asks it there: this file is not on the first page
