/**
 * lastChange.js: THE ONE LAST SAVED CHANGE OF A SETTLEMENT, HELD IN MEMORY (UNDO 1; the owner's words of 08:02 UTC on 2026-12-22,
 * "an undo action which undos any last edit, change, addition or removal. Followed by a redo that brings it back to current.", and
 * of 08:04, "The undo turns into a redo up until another change is made outside of undo and redo").
 *
 * ONE CHANGE, ONE STEP. It stands under the store key `lastChange` and nowhere else: the store's persist projection is an allowlist
 * that does not name it, so it is gone when the site is closed or loaded again. A change is remembered only after its write has
 * landed; a second replaces the first. What it holds is WHAT STOOD BEFORE AND WHAT STANDS AFTER, letter for letter, and the road it
 * was saved by; a half is one written thing, and a press of Save that writes two things is one change with two halves
 * (`asOneChange`). The eyes are no change: nothing here is told of them.
 *
 * This module only remembers, compares and forgets, so the bookmark can read the key without the writers. The press that takes the
 * change back and brings it back is `components/lastChange/pressLastChange.js`, whose writers load at the first press.
 *
 * @typedef {'before' | 'after'} Side
 * @typedef {{ road: 'record', before: any, after: any, steps: Array<{ change: any, town: any, delta?: any[], left?: any[] }>, hides?: string[] }} RecordHalf the whole record of the settlement;
 *   `hides`: the cards whose eyes were closed and that the change took off with their cards
 * @typedef {{ road: 'part', address: string, addressBefore?: string, before: any[], after: any[] }} PartHalf the maker's words of one part;
 *   `addressBefore`: where the change gave the part another address with its new name, the one it had
 * @typedef {{ road: 'name', before: string, after: string }} NameHalf the settlement's name
 * @typedef {{ road: 'notes', before: Notes, after: Notes }} NotesHalf the DM's notes and the campaign notes, one pair
 * @typedef {import('../domain/versions/wholeState.js').Whole} Whole
 * @typedef {{ road: 'version', before: Whole, after: Whole, version: { at: string, name: string | null, kind: string } }} VersionHalf a restored version: both sides whole
 * @typedef {{ dmNotes: string, aiGuidance: string }} Notes
 * @typedef {RecordHalf | PartHalf | NameHalf | NotesHalf | VersionHalf} Half
 * @typedef {{ saveId: string, ownerId: string | null, page: string, halves: Half[], undone: boolean, working: boolean, failed: boolean }} LastChange
 */
import { isCanonSave } from '../domain/campaign/canon.js';
import { readEdits } from '../domain/editKit/editEntry.js';
import { rowInState } from '../domain/versions/wholeState.js';
import { addressAt, rowOfSave, viewerOf } from './lastChangeReads.js'; import { tellWriter } from './pressKept.js'; import { takeStood } from './stoodBefore.js';
export { addressAt, rowOfSave, viewerOf };

export const LAST_CHANGE_KEY = 'lastChange';
/** The key of the working copy (`townEditSession.js :: TOWN_EDIT_KEY`, held equal by its case): that module is not loaded with the page. */
export const TOWN_EDIT_KEY_NAME = 'townEdit';

/** @param {unknown} v @returns {v is Record<string, any>} */
const isRecord = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** A record with every object's keys in one order. @param {unknown} v @returns {unknown} */
export const ordered = (v) => (Array.isArray(v) ? v.map(ordered)
  : isRecord(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordered(v[k])])) : v);
/** A record without its public prose stamp (the stamp the server writes beside each record it takes). @param {unknown} v */
export const unstamped = (v) => {
  if (!isRecord(v) || !Object.hasOwn(v, 'publicProse')) return v;
  const { publicProse: _stamp, ...rest } = v;
  return rest;
};
/** The same letters, whatever the order of the keys. @param {unknown} a @param {unknown} b */
const same = (a, b) => a === b || JSON.stringify(ordered(a)) === JSON.stringify(ordered(b));

/** Two records of one settlement, the stamp aside. @param {unknown} a @param {unknown} b */
export const sameRecord = (a, b) => same(unstamped(a), unstamped(b));

/** One part's entries of a row's list of edits, as its Save hands them. @param {unknown} edits @param {string} address */
export const partEntriesOf = (edits, address) => readEdits(edits).filter((e) => e.part === address)
  .map(({ field, html, font, size, ink }) => ({ field, html, font, size, ink }))
  .sort((a, b) => (a.field.join('.') < b.field.join('.') ? -1 : 1));
/** The pair of notes of a row. @param {any} notes @returns {Notes} */
export const notesPairOf = (notes) => ({ dmNotes: String(notes?.dmNotes || ''), aiGuidance: String(notes?.aiGuidance || '') });


/**
 * Does the row hold this side of a half? A half of the record is held by no settlement in play.
 * @param {Half} half @param {Side} side @param {any} row
 */
export function holdsSide(half, side, row) {
  if (!row) return false;
  switch (half.road) {
    case 'record': return !isCanonSave(row) && isRecord(row.settlement) && (row.settlement === half[side] || same(unstamped(row.settlement), unstamped(half[side])));
    case 'part': return same(partEntriesOf(row.dossier_edits, addressAt(half, side)), half[side]);
    case 'version': return rowInState(row, half[side]);
    case 'name': return String(row.settlement?.name || row.name || '') === half[side];
    default: return same(notesPairOf(row.aiData?.dossierNotes), half[side]);
  }
}
/** Does the row still hold the change: every half of it on one of its two sides? @param {LastChange} change @param {any} row */
export const stillHeld = (change, row) => change.halves.every((h) => holdsSide(h, 'after', row) || holdsSide(h, 'before', row));

/** @param {any} state @returns {LastChange | null} */
export const lastChangeOf = (state) => state?.[LAST_CHANGE_KEY] ?? null;

/** THE PAGE THE BOOKMARK STANDS ON, by its own name: the title of the line says where the change was made. */
let pageNow = '';
/** @param {string} name */
export const standOnPage = (name) => { pageNow = String(name || ''); };
/** The halves of the press that is being written as one change, or null. @type {Half[] | null} */
let together = null;

/**
 * REMEMBER ONE WRITTEN THING, once its write has landed. A write that changed no letter is no change.
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set @param {string | number} saveId @param {Half} half
 */
export function rememberChange(get, set, saveId, half) {
  // a whole state is written only where it differs (store/wholeStateWrite.js), so it is always a change
  if (half.road !== 'version' && !('addressBefore' in half) && same(half.road === 'record' ? unstamped(half.before) : half.before, half.road === 'record' ? unstamped(half.after) : half.after)) return;
  if (together) together.push(half);
  /** @type {LastChange} */
  const change = { saveId: String(saveId), ownerId: viewerOf(get()), page: pageNow, halves: together ? [...together] : [half], undone: false, working: false, failed: false };
  set((draft) => { draft[LAST_CHANGE_KEY] = change; });
  if (together) toLog = () => writeLine(get, change.saveId, change.halves); else writeLine(get, change.saveId, change.halves);
}

/**
 * ONE LINE OF THE MAKER'S CHANGE LOG (CHRONICLE 1; components/changeLog/changeLogWriter.js, by way of pressKept.js): after the change has landed and
 * beside it, waited for by nobody. A log that cannot be loaded or written says nothing, and the change stands as it is.
 * @param {() => any} get @param {string} saveId @param {ReadonlyArray<Half>} halves @param {'undo' | 'redo'} [by] @returns {void}
 */
export function writeLine(get, saveId, halves, by) {
  const at = new Date().toISOString();
  const row = rowOfSave(get(), saveId);
  if (row) tellWriter(get, { do: 'change', saveId, halves, at, by, row: { name: row.name, tier: row.tier, settlement: row.settlement, aiData: row.aiData, dossier_edits: row.dossier_edits }, stood: takeStood(saveId) });
}
/** The line of the press that is being written as one change, told when the press has ended. @type {(() => void) | null} */
let toLog = null;
/** The press that is being written was laid back whole: it is no change, and leaves no line. */
export function layBackPress() { if (together) together.length = 0; toLog = null; }

/**
 * ONE PRESS THAT WRITES TWO THINGS IS ONE CHANGE: every write remembered while `write` runs is a half of the same change.
 * @template T @param {() => Promise<T>} write @returns {Promise<T>}
 */
export async function asOneChange(write) {
  if (together) return write();
  together = [];
  try { return await write(); } finally { const line = toLog; together = null; toLog = null; line?.(); }
}

/** The held change forgotten. @param {(fn: (draft: any) => void) => void} set */
export const forgetLastChange = (set) => set((draft) => { draft[LAST_CHANGE_KEY] = null; });
