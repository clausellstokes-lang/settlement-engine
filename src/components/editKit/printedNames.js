import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';

/**
 * editKit/printedNames.js: A HOUSE IS FOUND BY THE NAME ITS PAGE PRINTS (QUILLS 1, (b)). The name reader matches a house by the name the
 * record keeps ("Bakers (5-15)"), and a maker writes the one they read ("Bakers"). For a maker's own words the reader is handed the
 * dossier's index with each such house a second time, under its printed name and its own id; two things of one name still link to
 * neither. The index itself is not changed, and the forged prose reads as before.
 */

/** @type {WeakMap<object, object>} */
const READ = new WeakMap();

/** @template T @param {T} index the dossier's entity index @returns {T} */
export function withPrintedNames(index) {
  if (!index || typeof index !== 'object') return index;
  const held = READ.get(index);
  if (held) return /** @type {T} */ (held);
  const { institutions, settlement } = /** @type {any} */ (index);
  const again = (Array.isArray(institutions) ? institutions : []).flatMap((/** @type {any} */ entry) => {
    const printed = institutionHouseLabelShownIn(entry.currentName, settlement?.raw);
    return printed && printed !== entry.currentName ? [{ id: entry.id, type: entry.type, tab: entry.tab, identity: entry.identity, currentName: printed }] : [];
  });
  const read = again.length ? { ...index, institutions: [...institutions, ...again] } : index;
  READ.set(index, read);
  return /** @type {T} */ (read);
}
