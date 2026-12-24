/**
 * lib/settlementChanges.js: THE ONE CLIENT OF THE CHRONICLE'S TABLE (CHRONICLE 2; public.settlement_changes, migration 265). A maker reads their own rows
 * by plain select and writes through one function, which lays an entry once and fills in what it opens to once; there is no other way to change or take
 * out a line. Without a server the same face stands over one key of this browser for each settlement.
 *
 * A SITE NEWER THAN ITS DATABASE breaks nothing: where the table or the function is not there yet, the list is empty and a write says so by
 * `notThereYet`, and the caller holds the entry.
 */
import { isConfigured, supabase } from './supabase.js';
import { readHead, readThings, storedEntry } from '../domain/changeLog/changeLog.js';

/** @typedef {import('../domain/changeLog/changeLog.js').Entry} Entry */
/** @typedef {import('../domain/changeLog/changeLog.js').Head} Head */
/** @typedef {import('../domain/changeLog/changeLog.js').Kind} Kind */
/** @typedef {{ kind?: Kind | null, from?: string | null, to?: string | null, before?: { at: string, id: string } | null }} Asked `from`, `to`: moments,
 *   the first one of the first day and the first one after the last; `before`: the last entry of the page before */

export const PAGE_SIZE = 50;
const NOT_THERE = Object.freeze(['42P01', '42883', 'PGRST202', 'PGRST205']);
/** Is it only that the database is older than the site? @param {any} error */
export const notThereYet = (error) => NOT_THERE.includes(String(error?.code));

// ── without a server: one key a settlement ──────────────────────────────────
const localKey = (/** @type {string} */ saveId) => `sf_settlement_changes:${saveId}`;
/** @param {string} saveId @returns {any[]} */
function localRows(saveId) {
  try { const v = JSON.parse(localStorage.getItem(localKey(saveId)) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
/** @param {string} saveId @param {any} row */
function localWrite(saveId, row) {
  const rows = localRows(saveId);
  const at = rows.findIndex((r) => r?.id === row.id);
  if (at < 0) rows.push(row);
  else if (rows[at].things != null) return;
  else rows[at] = { ...row, at: rows[at].at };
  localStorage.setItem(localKey(saveId), JSON.stringify(rows));
}
const newestFirst = (/** @type {{ at: string, id: string }} */ a, /** @type {{ at: string, id: string }} */ b) => (Date.parse(b.at) - Date.parse(a.at)) || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0);

/** One entry laid, or filled in. It throws where it did not land. @param {string} saveId @param {Entry} entry @returns {Promise<void>} */
export async function addChange(saveId, entry) {
  const stored = storedEntry(entry);
  if (!isConfigured || !supabase) { localWrite(saveId, stored); return; }
  const { error } = await supabase.rpc('add_settlement_change', { p_settlement: saveId, p_entry: stored });
  if (error) throw error;
}

/** @param {{ entry_id?: unknown, at?: unknown, kinds?: unknown, head?: unknown }} row */
const headOf = (row) => readHead({ id: row.entry_id, at: row.at, kinds: row.kinds, head: row.head });
/** A value inside a filter's own punctuation. @param {string} v */
const quoted = (v) => `"${v.replace(/["\\]/g, '\\$&')}"`;

/**
 * One page of a settlement's Chronicle, newest first, without what each line opens to.
 * @param {string} saveId @param {Asked} [asked] @returns {Promise<{ entries: Head[], next: { at: string, id: string } | null }>} `next`: where the page after begins, null after the last
 */
export async function listChanges(saveId, { kind = null, from = null, to = null, before = null } = {}) {
  /** @type {Array<{ entry_id?: any, at?: any, kinds?: any, head?: any }>} */
  let rows;
  if (!isConfigured || !supabase) {
    rows = localRows(saveId).sort(newestFirst).filter((r) => (!kind || r.kinds?.includes(kind)) && (!from || Date.parse(r.at) >= Date.parse(from)) && (!to || Date.parse(r.at) < Date.parse(to)) && (!before || newestFirst(before, r) < 0))
      .slice(0, PAGE_SIZE).map((r) => ({ entry_id: r.id, at: r.at, kinds: r.kinds, head: r.head }));
  } else {
    let ask = supabase.from('settlement_changes').select('entry_id, at, kinds, head').eq('settlement_id', saveId);
    if (kind) ask = ask.overlaps('kinds', [kind]);
    if (from) ask = ask.gte('at', from);
    if (to) ask = ask.lt('at', to);
    if (before) ask = ask.or(`at.lt.${quoted(before.at)},and(at.eq.${quoted(before.at)},entry_id.lt.${quoted(before.id)})`);
    const { data, error } = await ask.order('at', { ascending: false }).order('entry_id', { ascending: false }).limit(PAGE_SIZE);
    if (error) { if (notThereYet(error)) return { entries: [], next: null }; throw error; }
    rows = Array.isArray(data) ? data : [];
  }
  const last = rows.length === PAGE_SIZE ? rows[rows.length - 1] : null;
  return { entries: rows.map(headOf).filter((e) => e !== null), next: last ? { at: String(last.at), id: String(last.entry_id) } : null };
}

/** A read of everything takes this many rows at a time, no more than the server gives in one answer. */
const EVERYTHING = 1000;
/** Every entry of every settlement of the signed-in maker, for their own data file, each settlement's newest first. @param {ReadonlyArray<string>} saveIds @returns {Promise<Map<string, Head[]>>} */
export async function allChanges(saveIds) {
  /** @type {Map<string, Head[]>} */
  const by = new Map(saveIds.map((id) => [id, []]));
  const take = (/** @type {string} */ id, /** @type {any} */ row) => { const head = headOf(row); if (head) by.get(id)?.push(head); };
  if (!isConfigured || !supabase) {
    for (const id of saveIds) for (const r of localRows(id).sort(newestFirst)) take(id, { ...r, entry_id: r.id });
    return by;
  }
  for (let from = 0; ; from += EVERYTHING) {
    const { data, error } = await supabase.from('settlement_changes').select('settlement_id, entry_id, at, kinds, head').order('settlement_id').order('at', { ascending: false }).order('entry_id', { ascending: false }).range(from, from + EVERYTHING - 1);
    if (error) { if (notThereYet(error)) return by; throw error; }
    for (const row of data || []) take(String(row.settlement_id), row);
    if ((data || []).length < EVERYTHING) return by;
  }
}

/** One entry's own row: its head, and what it opens to, null while that is still being read. @param {string} saveId @param {string} id @returns {Promise<Entry | null>} */
export async function readChange(saveId, id) {
  /** @type {any} */
  let row;
  if (!isConfigured || !supabase) {
    const found = localRows(saveId).find((r) => r?.id === id);
    row = found && { ...found, entry_id: found.id };
  } else {
    const { data, error } = await supabase.from('settlement_changes').select('entry_id, at, kinds, head, things').eq('settlement_id', saveId).eq('entry_id', id).limit(1);
    if (error) { if (notThereYet(error)) return null; throw error; }
    row = Array.isArray(data) ? data[0] : null;
  }
  const head = row ? headOf(row) : null;
  return head && { ...head, things: row.things == null ? null : readThings(row.things) };
}
