/**
 * domain/display/ownWords.js — A DM's OWN WORDS, ON EVERY PAGE (SURVEY S-D-Y1-e, the chair's ruling as the ruling reader
 * amended it, 2026-11-29 00:03 UTC).
 *
 * Two stored lines are re-answered at view time on the Defense tab: the public-order line (`safetyProfile.safetyDesc`:
 * `defenseDisplay.js :: deriveSafetyLine`, its Very Safe sentence, BAR6's foothold clause and force, and
 * `guardLineUnderTheLaw.js :: safetyLineSaidOnce`) and the guard line (`safetyProfile.guardEffectivenessDesc`:
 * `defenseDisplay.js :: guardLineAsPrinted`). A DM's own words in either are never re-answered. The owner's page knows them
 * by the settlement's ledger (`userEdits.js :: isEdited`); a READER's page is handed the projection, which never carries the
 * settlement's own ledger, so it knows them by THE OWNER's STAMP: `publicProse.ownWords`, drawn at every save
 * (`components/new/publicProseCompose.js`), FIXED KEYS set `true` for the edited fields of the closed list below. Never a
 * path string (a string under the stamp is masked text: a hidden power's name rewrites it), never an original, a value or a
 * date. An empty object is "none edited".
 *
 *   isOwnWords(record, path, 'owner')   the ledger alone
 *   isOwnWords(record, path, 'reader')  the stamp alone; a stamp with NO `ownWords` key (a save stamped before this) FAILS
 *                                       CLOSED: the DM's words are presumed, so both fields print AS STORED, no re-answer,
 *                                       until the record is stamped again. The owner's page never takes this arm.
 *   no audience stated                  TRUE: FAILS CLOSED (the chair's ruling of 01:40 UTC, as `printRecordOf`'s default, S-E-1):
 *                                       the field is the DM's, printed AS STORED, no re-answer; a caller that says nothing can
 *                                       never rewrite a DM's words. An owner's surface says `owner`, a reader's `reader`
 *                                       (`tests/lint/houseDescReader.walker.test.js` ARM 3 reds a display caller that says none).
 *
 * THE CLOSED LIST: only the paths a reader-surface rewrite asks (the reader retyped the settlement's other twelve editable
 * paths: no view-time re-answer exists for them). A path off the list is a caller's fault and throws.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/security/ownWordsStamp.test.jsx
 */
import { isEdited } from '../userEdits.js';
import { ownWordsOf } from './publicProse.js';
import { isMakersWords } from './makersWords.js';

/** The closed list: each field's ledger path → its fixed key on the stamp. */
export const OWN_WORDS = /** @type {ReadonlyMap<string, string>} */ (new Map([
  ['economicState.safetyProfile.safetyDesc', 'safetyDesc'],
  ['economicState.safetyProfile.guardEffectivenessDesc', 'guardEffectivenessDesc'],
]));

/**
 * The stamp's `ownWords`: the fixed key of each listed field the ledger marks edited, set `true`.
 * @param {unknown} settlement the OWNER's record (its ledger)
 * @returns {Record<string, true>}
 */
export function ownWordsStampOf(settlement) {
  /** @type {Record<string, true>} */
  const out = {};
  if (!settlement || typeof settlement !== 'object') return out;
  for (const [path, key] of OWN_WORDS) if (isEdited(/** @type {never} */ (settlement), path)) out[key] = true;
  return out;
}

/**
 * Whether the field at `path` holds the DM's own words, as the page of `audience` knows it.
 * @param {unknown} record the record the page is handed (the owner's, or a reader's projection)
 * @param {string} path one of `OWN_WORDS`
 * @param {'owner' | 'reader' | undefined} [audience]
 * @returns {boolean}
 */
export function isOwnWords(record, path, audience) {
  const key = OWN_WORDS.get(path);
  if (!key) throw new Error(`ownWords: ${path} is not on the closed list`);
  if (isMakersWords(record, path.split('.').reduce((o, k) => /** @type {Record<string, unknown> | null | undefined} */ (o)?.[k], record))) return true; // QUILLS 1: the maker's own words laid in a printed record
  if (audience !== 'owner' && audience !== 'reader') return true; // no audience stated: fails closed, as stored
  if (audience === 'owner') return !!record && typeof record === 'object' && isEdited(/** @type {never} */ (record), path);
  const own = ownWordsOf(record); // the stamp's one reader (publicProse.js): SURVEY JOIN, the chair's try 2
  if (!own || typeof own !== 'object' || Array.isArray(own)) return true; // no key: fails closed, as stored
  return /** @type {Record<string, unknown>} */ (own)[key] === true;
}
