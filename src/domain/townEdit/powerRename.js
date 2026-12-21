/**
 * domain/townEdit/powerRename.js: RENAMING A TOWN'S POWERS (TOWN SECOND 7, unit 6; the owner's words of 2026-12-20, about 18:41 UTC:
 * "A user should be able to rename the town's power.", and 18:44 UTC: one quill on the Power tab opening one page that lists every power
 * as written, each with a field; the chair's ruling of 19:03 UTC, point 1).
 *
 * ONE STEP, `rename-powers`, carries the page's renames together: `renames` is a list of `[from, to]` pairs, `from` a power's name as the
 * roster writes it (a hidden power too), `to` the name typed. Each pair is the site's own cascade
 * (`factionRename.js :: applyFactionRenameToSettlement`) on the door's copy, in the list's order, with the stored kind and the former name
 * (`storeKind`, `keepFormer`), as the store's rename calls it: every key and sentence that cascade declares follows, the maker's pushes of
 * whom a house backs keep their points, and the power's kind, its share, its word, its seat and its hidden stamp stay as they were.
 *
 * REFUSALS, the record untouched: `bad_change` (not a list of pairs of words, an empty list, a power named twice); `unknown_power`; the
 * typed name's, as a typed person's name has them (`personAttribute.js`): `bad_name` (a line break, a control or an unseen character),
 * `name_too_long` (detail: TYPED_NAME_MAX), `name_refused` (the civility guard), `not_an_option` (nothing left, or the name it has);
 * the rename guard's (`powerNameHeld.js :: powerNameHeldBy`, asked of the town as the earlier pairs left it): `name_held_<kind>` (power,
 * person, carried). A typed name is trimmed and its runs of spaces made one.
 *
 * WHAT IT LISTS AND DOES NOT WRITE (`left`): where the record still names an old name outside the power's former names (by the same
 * codes as a person's rename: the history, the receipts, the settings, the maker's words), the neighbour saves' links, and the save's
 * narrative copy (`leftOnRow`). The door changes one town's record only.
 */
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { powerNameHeldBy } from '../powerNameHeld.js';
import { nameOf } from '../rulingPower.js';
import { checkCivility } from '../../lib/civility.js';
import { FORMAT_CLASS, TYPED_NAME_MAX } from './typedWords.js';
import { wholeNameTest } from './removePerson.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

export const RENAME_POWERS = 'rename-powers';

/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);

/** The keys of the record the cascade does not write, by the codes a person's rename lists them under (`personAttribute.js`). */
const NAME_HELD = Object.freeze(/** @type {Record<string, string>} */ ({ history: 'history_names_old', generationCoherenceReceipt: 'receipt_names_old', simulationTrace: 'receipt_names_old', config: 'settings_name_old', _config: 'settings_name_old', aiOverlays: 'ai_copy_name_old', userCanon: 'words_name_old' }));

/** Every string under a value, with its path. @param {unknown} v @param {string} at @param {Array<[string, string]>} out */
const stringsAt = (v, at, out) => {
  if (typeof v === 'string') out.push([at, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => stringsAt(x, `${at}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) stringsAt(x, at ? `${at}.${k}` : k, out);
  return out;
};

/**
 * A typed name's fault, as a typed person's name holds one, or the name trimmed.
 * @param {unknown} raw @param {string} from @returns {{ code: string, detail?: number } | { name: string }}
 */
function typedName(raw, from) {
  const text = String(raw);
  if ([...text].some((ch) => { const c = ch.codePointAt(0) ?? 0; return c < 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029 || FORMAT_CLASS.test(ch); })) return { code: 'bad_name' };
  const name = text.trim().replace(/ {2,}/g, ' ');
  if (!name || name === from) return { code: 'not_an_option' };
  if ([...name].length > TYPED_NAME_MAX) return { code: 'name_too_long', detail: TYPED_NAME_MAX };
  if (checkCivility(name).blocked) return { code: 'name_refused' };
  return { name };
}

/**
 * @param {Rec} settlement the door's copy @param {Rec} change `{ kind, renames: [from, to][] }`
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[], renamed: Array<[string, string]> } | { ok: false, code: string, detail?: number }}
 */
function apply(settlement, change) {
  const renames = change.renames;
  if (!Array.isArray(renames) || !renames.length) return { ok: false, code: 'bad_change' };
  if (renames.some((p) => !Array.isArray(p) || p.length !== 2 || typeof p[0] !== 'string' || typeof p[1] !== 'string')) return { ok: false, code: 'bad_change' };
  if (new Set(renames.map((p) => p[0])).size !== renames.length) return { ok: false, code: 'bad_change' };
  const held = new Set(list(settlement.powerStructure?.factions).map((f) => nameOf(f)).filter(Boolean));
  if (renames.some(([from]) => !held.has(from))) return { ok: false, code: 'unknown_power' };
  /** @type {Array<[string, string]>} */
  const named = [];
  for (const [from, raw] of renames) {
    const typed = typedName(raw, from);
    if ('code' in typed) return { ok: false, ...typed };
    named.push([from, typed.name]);
  }
  const before = structuredClone(settlement);
  for (const [from, to] of named) {
    const refused = readsAsHiddenName(settlement, from, to) ? { kind: 'power' } : powerNameHeldBy(settlement, from, to, null); // a name that reads as a hidden power's is another power's name, in every form
    if (refused) return { ok: false, code: `name_held_${String(refused.kind || 'text')}` };
    applyFactionRenameToSettlement(settlement, from, to, { storeKind: true, keepFormer: true });
  }
  /** @type {DeltaLine[]} */
  const delta = named.map(([, to]) => ({ op: 'change', thing: { kind: 'power', name: to }, field: 'name', cause: 'power_renamed' }));
  for (const key of new Set([...Object.keys(before), ...Object.keys(settlement)])) {
    if (JSON.stringify(before[key]) !== JSON.stringify(settlement[key])) delta.push({ op: 'change', thing: { kind: 'part', name: key }, cause: 'name_followed' });
  }
  /** @type {LeftLine[]} */
  const left = [];
  for (const [from, to] of named) {
    const test = wholeNameTest(from);
    if (!test) continue;
    for (const [path, str] of stringsAt(settlement, '', [])) {
      if (!test.test(str) || /\.formerNames\[\d+\]$/.test(path)) continue;
      const key = path.split(/[.[]/)[0];
      left.push({ thing: { kind: 'power', name: to }, cause: NAME_HELD[key] ?? 'still_names_old', where: path });
    }
    if (list(settlement.neighbourNetwork).length || list(settlement.interSettlementRelationships).length) left.push({ thing: { kind: 'power', name: to }, cause: 'neighbour_links_name_old', where: 'neighbourNetwork' });
  }
  // the pairs handed to the door, so the step's end reads the record before the step through them (backsFeed.js :: stepEnd)
  return { ok: true, settlement, delta, left, renamed: named };
}

/**
 * What the renames leave on the saved ROW (read by the door alone): the save's narrative copy (`aiData`), which the store's rename moves
 * and the door does not, listed where it names an old name (`ai_copy_name_old`).
 * @param {Rec} row the row as it stood before the step @param {Rec} change @returns {LeftLine[]}
 */
function leftOnRow(row, change) {
  /** @type {LeftLine[]} */
  const out = [];
  for (const pair of list(change.renames)) {
    if (!Array.isArray(pair) || typeof pair[0] !== 'string' || typeof pair[1] !== 'string') continue;
    const test = wholeNameTest(pair[0]);
    if (!test) continue;
    const to = pair[1].trim().replace(/ {2,}/g, ' ');
    for (const [where] of stringsAt(row.aiData, 'aiData', []).filter(([, str]) => test.test(str))) out.push({ thing: { kind: 'power', name: to }, cause: 'ai_copy_name_old', where });
  }
  return out;
}

export default { kind: RENAME_POWERS, apply, leftOnRow };

/** A name as it is read: its case folded, '_' as a space, its spaces single and trimmed, a leading article left out. @param {unknown} name @returns {string} */
const readName = (name) => foldCase(String(name ?? '')).replaceAll('_', ' ').replace(/\s+/g, ' ').trim().replace(/^the /, '');

/**
 * Whether a new name reads as the name of ANOTHER power the town keeps hidden, in any form: the name itself, with a leading
 * article, in any letter case, with spaces about it or doubled inside it, with '_' for a space. The rename's door refuses it
 * with the refusal a name another power has is given.
 * @param {Rec} settlement @param {string} from the renamed power's present name @param {string} to the name asked for @returns {boolean}
 */
function readsAsHiddenName(settlement, from, to) {
  const asked = readName(to);
  if (!asked) return false;
  return list(settlement.powerStructure?.factions).some((f) => f && f.hidden === true && nameOf(f) && nameOf(f) !== from && readName(nameOf(f)) === asked);
}
import { foldCase } from '../display/publicSafe.js'; // the veil's one case fold (at the end of the file, so no cited line moves)
