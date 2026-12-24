/**
 * notesDraft.js: THE NOTES NOT YET SAVED (NEW WORDS 16, sheet 10 rows 1154 and 1155).
 *
 * The words of DM notes and Campaign context that a person has typed and not saved, kept by the settlement they belong
 * to, so that another tab and back loses nothing. A lazy leaf with its own small store: only the notes pages, the
 * dossier's leave question and the two save roads load it.
 *
 * Keys: `save:<save id>` for a saved settlement, `draft:<identity>` for one not yet saved. The first save moves a
 * draft's words to the new row's key and writes them once that row is in the store (updateDossierNotes needs it).
 * The campaign context is what a narration reads, and a narration reads the ROW: nothing here is sent before it is
 * written there. A change of account drops every kept word.
 */
import { create } from 'zustand';
import { heldStore, whenStoreHeld } from './heldStore.js';
import { writeLine } from './lastChange.js';

/** @typedef {{ dmNotes?: string, aiGuidance?: string }} Words */

/** Which settlement a dossier shows, before it is a saved row. @param {any} settlement */
export function identityOf(settlement) {
  return `${settlement?._seed ?? settlement?.id ?? ''}|${settlement?.name ?? ''}`;
}
export const draftKeyOf = (settlement) => `draft:${identityOf(settlement)}`;
export const saveKeyOf = (saveId) => `save:${saveId}`;

export const useNotesDraft = create(() => ({
  /** @type {Record<string, Words>} */ drafts: {},
  /** @type {null | { key: string, go: () => void, n: number }} the leave question standing */ asking: null,
}));

function setEntry(key, entry) {
  useNotesDraft.setState((s) => {
    const drafts = { ...s.drafts };
    if (entry && Object.keys(entry).length) drafts[key] = entry;
    else delete drafts[key];
    return { drafts };
  });
}

/** Keep one field as typed; a field typed back to what is stored is no longer unsaved. */
export function keepNote(key, field, value, stored = '') {
  const entry = { ...useNotesDraft.getState().drafts[key] };
  if (value === stored) delete entry[field];
  else entry[field] = value;
  setEntry(key, entry);
}

/** Drop the fields that now stand as they were written (words typed during the write stay). @param {string} key @param {Words} written */
export function settleNotes(key, written) {
  const entry = { ...useNotesDraft.getState().drafts[key] };
  for (const field of Object.keys(written)) if (entry[field] === written[field]) delete entry[field];
  setEntry(key, entry);
}

export const dropNotes = (key) => setEntry(key, null);

export function askToLeave(key, go) {
  useNotesDraft.setState((s) => ({ asking: { key, go, n: (s.asking?.n || 0) + 1 } }));
}
export const putQuestionAway = () => useNotesDraft.setState({ asking: null });

// ── THE FIRST SAVE ───────────────────────────────────────────────────────────
/** @type {Map<string, { words: Words, of: string }>} words a save has claimed and not yet written, by save id */
const claimed = new Map();

function write(saveId) {
  const id = String(saveId);
  const claim = claimed.get(id);
  if (!claim) return;
  const state = heldStore()?.getState();
  if (!state) return;
  const row = state.savedSettlements?.find((e) => String(e.id) === id);
  if (!row) return;
  claimed.delete(id);
  // never into another settlement's row (a save of something else than the draft in the editor keeps the draft's words)
  if (identityOf(row.settlement) !== claim.of) return;
  const { words } = claim;
  // words typed after the save, before its row was here, move too and stay unsaved
  const later = useNotesDraft.getState().drafts[`draft:${claim.of}`];
  dropNotes(`draft:${claim.of}`);
  setEntry(saveKeyOf(row.id), { ...words, ...later });
  if (!Object.keys(words).length) return;
  const stored = row.aiData?.dossierNotes || {};
  const pair = { dmNotes: words.dmNotes ?? stored.dmNotes ?? '', aiGuidance: words.aiGuidance ?? stored.aiGuidance ?? '' };
  // A write that does not land keeps the words here as unsaved, under "Save notes"; the outbox retries it too.
  writeLine(() => heldStore()?.getState(), id, [{ road: 'notes', before: { dmNotes: String(stored.dmNotes || ''), aiGuidance: String(stored.aiGuidance || '') }, after: pair }]);
  state.updateDossierNotes(row.id, pair).then(() => settleNotes(saveKeyOf(row.id), words)).catch(() => {});
}

/**
 * A save made of a settlement whose notes were typed: write them to its row once the row is there.
 * @param {string|number} saveId @param {Words|undefined} words  (none typed yet: only the move is made) @param {string} of the saved settlement's identity
 */
export function claimNotes(saveId, words, of) {
  if (saveId == null) return;
  claimed.set(String(saveId), { words: { ...words }, of });
  write(saveId);
  if (claimed.has(String(saveId)) && Object.keys(words || {}).length) {
    // the row is not in the store yet: the Library's own read brings it (store/freshSaveListRead.js)
    import('./freshSaveListRead.js').then(({ readListAfterFreshSave }) => readListAfterFreshSave(saveId)).catch(() => {});
  }
}

whenStoreHeld((store) => store.subscribe((state, before) => {
  // another account (or none) after this one: nothing kept passes to it
  const was = before.auth?.user?.id ?? null;
  if (was !== null && (state.auth?.user?.id ?? null) !== was) {
    claimed.clear();
    useNotesDraft.setState({ drafts: {}, asking: null });
    return;
  }
  if (claimed.size && state.savedSettlements !== before.savedSettlements) for (const id of [...claimed.keys()]) write(id);
  // the draft in the editor became a saved row: every create road stamps the id on the settlement it saved
  if (before.activeSaveId == null && state.activeSaveId != null && state.settlement && state.settlement === before.settlement) {
    const words = useNotesDraft.getState().drafts[draftKeyOf(state.settlement)];
    claimNotes(state.activeSaveId, words, identityOf(state.settlement));
  }
}));
