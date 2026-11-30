/**
 * servedEditRecords.js — THE READERS OF AN EDIT RECORD THAT MAY HAVE BEEN SERVED (the
 * ledger-leak cure, unit 6; moved here by 6k, LL-SIZE-1 as amended, 2026-11-30).
 *
 * A served record carries each DM edit as the bare fact `{}` (neither the DM's value nor the
 * words it replaced). Two readers answer such a record: `editedValueOf` (the Power tab's
 * backing, domain/dossier/powerSupport.js, and the crisis cast, domain/crisis/crisisCast.js)
 * and `fillBareEditRecords` (the import, lib/importScrub.js). Every importer of either is
 * LAZY, so they live here, off the first paint: `userEdits.js` rides the eager store and
 * keeps only what the store needs (the bare Revert stays there, in `revertUserEdit`).
 * Pinned lazy in vite.config.js (FIRSTPAINT2_LAZY_DOMAIN); the move changed no behaviour.
 *
 * PURE.
 */
import { getAtPath, getEditRecord, getEditedPaths } from './userEdits.js';

/**
 * @typedef {import('./userEdits.js').EditRecord} EditRecord
 * @typedef {import('./userEdits.js').EditableEntity} EditableEntity
 */

/**
 * The DM's word at `path`: the edit record's `value`, else (a bare record, as a served
 * record carries it) the field itself, which an edit always mirrors. undefined when the path
 * is not edited. The one reader for a record that may have been served (the ledger leak).
 * @param {EditableEntity | null | undefined} entity @param {string} path @returns {unknown}
 */
export function editedValueOf(entity, path) {
  const record = getEditRecord(entity, path);
  if (!record || typeof record !== 'object') return undefined;
  return 'value' in record ? record.value : getAtPath(entity, path);
}

/**
 * THE IMPORT's LEDGER (the ledger-leak cure, ruling (ii)): a served record carries each edit
 * as the bare fact `{}`. The importer's copy keeps the author's edited cards as user canon
 * (so a reroll keeps them, as before) with each bare record made whole FROM THE FIELD,
 * `{ value: field, originalValue: field }`, so Revert is a no-op rather than writing a
 * missing original into the field. A record that is already whole is left as it is. Pure:
 * returns the very input when no bare record is found.
 * @template T
 * @param {T} record
 * @returns {T}
 */
export function fillBareEditRecords(record) {
  /** @param {unknown} v @returns {boolean} */
  const hasBare = (v) => {
    if (Array.isArray(v)) return v.some(hasBare);
    if (!v || typeof v !== 'object') return false;
    const o = /** @type {EditableEntity} */ (v);
    if (getEditedPaths(o).some(path => isBareRecord(getEditRecord(o, path)))) return true;
    return Object.entries(o).some(([k, c]) => k !== '_userEdits' && hasBare(c));
  };
  if (!hasBare(record)) return record;
  /** @param {unknown} v @returns {unknown} */
  const fill = (v) => {
    if (Array.isArray(v)) return v.map(fill);
    if (!v || typeof v !== 'object') return v;
    /** @type {EditableEntity} */
    const out = {};
    for (const [k, c] of Object.entries(v)) out[k] = k === '_userEdits' ? c : fill(c);
    const paths = getEditedPaths(out);
    if (paths.length) {
      /** @type {Record<string, EditRecord>} */
      const next = {};
      for (const path of paths) {
        const field = getAtPath(out, path);
        const rec = /** @type {EditRecord} */ (getEditRecord(out, path));
        next[path] = isBareRecord(rec) ? { value: field, originalValue: field } : rec;
      }
      out._userEdits = next;
    }
    return out;
  };
  return /** @type {T} */ (fill(record));
}

/** @param {unknown} record @returns {boolean} */
function isBareRecord(record) {
  return !!record && typeof record === 'object' && !Array.isArray(record)
    && !('value' in record) && !('originalValue' in record);
}

