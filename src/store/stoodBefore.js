/**
 * store/stoodBefore.js: A SETTLEMENT AS IT STOOD BEFORE A PRESS (CHRONICLE 2), for the doors whose change says only what it did: a new name, the
 * narration, a neighbour's deletion, "Undo". The door notes the row before it writes; the Chronicle's writer takes it once and lays it beside the row
 * that stands after. References alone, in memory; a leaf that imports the reads and nothing else.
 */
import { rowOfSave } from './lastChangeReads.js';

/** @typedef {{ settlement: any, dossierEdits?: any, aiData?: any, name?: string, tier?: string }} State */
/** @type {Map<string, State>} */
const stood = new Map();

/** A row as the pages are drawn from it. @param {any} row @returns {State} */
export const stateOfRow = (row) => ({ settlement: row.settlement, dossierEdits: row.dossier_edits, aiData: row.aiData, name: row.name, tier: row.tier });
/** @param {() => any} get @param {unknown} saveId @returns {void} */
export function noteStood(get, saveId) {
  const row = rowOfSave(get(), saveId);
  if (row?.settlement) stood.set(String(saveId), stateOfRow(row)); else stood.delete(String(saveId));
}
/** What was noted, once. @param {unknown} saveId @returns {State | null} */
export function takeStood(saveId) {
  const held = stood.get(String(saveId)) || null;
  stood.delete(String(saveId));
  return held;
}
