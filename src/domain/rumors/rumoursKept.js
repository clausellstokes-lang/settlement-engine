/**
 * domain/rumors/rumoursKept.js: THE RUMOURS A SHARE SHOWS ITS READERS STAY THE ONES THEY WERE. A rumour's lift is held by its id beside the record (the
 * share's own veil), so a surface that knows the lifted ids hands the rumours' readers a copy that names them, as the record itself names those
 * its maker wrote on or took off (`townRumors.js :: handledIdsOf`). The copy is for those readers alone: it is never stored and never served.
 *
 *   withRumoursKept(settlement, ids)   the settlement, with these rumours of its own set kept as they were dealt
 *
 * Pure; the settlement handed in is never changed.
 * @enforced-by tests/domain/coherence/round1VoicesSurfaces.test.js
 */
import { madeFrom, storedRecordOf } from '../display/storedRecord.js';

/** @typedef {Record<string, unknown>} Rec */
/** @type {WeakMap<object, Map<string, object>>} */
const MEMO = new WeakMap();
/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {object} s @param {string[]} kept @returns {Rec} */
const naming = (s, kept) => ({ ...s, dmNotes: { ...rec(rec(s).dmNotes), rumours: { ...rec(rec(rec(s).dmNotes).rumours), kept } } });

/** @template T @param {T} settlement @param {Iterable<string> | null | undefined} ids @returns {T} */
export function withRumoursKept(settlement, ids) {
  const kept = [...new Set(ids ?? [])].filter((id) => typeof id === 'string' && id).sort();
  if (!settlement || typeof settlement !== 'object' || !kept.length) return settlement;
  const s = /** @type {object} */ (/** @type {unknown} */ (settlement));
  let held = MEMO.get(s);
  if (!held) MEMO.set(s, (held = new Map()));
  const key = kept.join('|');
  let copy = held.get(key);
  if (!copy) {
    copy = /** @type {object} */ (naming(s, kept));
    const stored = storedRecordOf(s);
    if (stored !== s) madeFrom(copy, withRumoursKept(stored, kept));
    held.set(key, copy);
  }
  return /** @type {T} */ (/** @type {unknown} */ (copy));
}
