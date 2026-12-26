/**
 * lib/settlementVersions.js: THE ONE CLIENT OF A SETTLEMENT'S VERSIONS (VERSIONS, 2026-12-24): the list, one version's copy, a snapshot by hand and its
 * name. The server keeps them, takes the daily one and lets each go after 30 days; a maker reads their own alone. What "Restore" writes goes through
 * lib/saves.js, with every other write of a saved row.
 *
 * WHERE THE SERVER HAS NO VERSIONS YET (its table or its functions are not there), and in a library kept on this device alone, nothing is kept: the
 * list is empty.
 *
 * @typedef {import('../components/settlement/versionPreview.js').Version} Version
 */
import { supabase, isConfigured } from './supabase.js';

export const VERSIONS_KEPT = isConfigured;
export const TAKE_SNAPSHOT_FUNCTION = 'take_settlement_snapshot';
export const NAME_VERSION_FUNCTION = 'name_settlement_version';

const NOT_THERE = new Set(['42P01', 'PGRST205', '42883', 'PGRST202']);
/** @param {any} error */
const notThere = (error) => NOT_THERE.has(String(error?.code));

/** @param {any} row @returns {Version} */
const versionOf = (row) => ({ id: String(row.id), at: row.taken_at, kind: row.kind, name: typeof row.name === 'string' && row.name.trim() ? row.name : null,
  ...(row.enhancement_id ? { enhancement: String(row.enhancement_id) } : {}) });

/** The versions kept of a settlement, the newest first. @param {string} saveId @returns {Promise<Version[]>} */
export async function listVersions(saveId) {
  if (!isConfigured) return [];
  const read = (/** @type {string} */ columns) => supabase.from('settlement_versions').select(columns).eq('settlement_id', saveId)
    .order('taken_at', { ascending: false }).order('id', { ascending: false });
  let { data, error } = await read('id, taken_at, kind, name, enhancement_id');
  if (String(error?.code) === '42703') ({ data, error } = await read('id, taken_at, kind, name')); // a server that has no enhancements yet
  if (error) { if (notThere(error)) return []; throw error; }
  return (Array.isArray(data) ? data : []).map(versionOf);
}

/** One version's copy; null where it is no longer kept. @param {string} id @returns {Promise<any>} */
export async function readVersionCopy(id) {
  const { data, error } = await supabase.from('settlement_versions').select('copy').eq('id', id).limit(1);
  if (error) throw error;
  return data?.[0]?.copy ?? null;
}

/** @param {string} saveId @returns {Promise<Version>} */
export async function takeSnapshot(saveId) {
  const { data, error } = await supabase.rpc(TAKE_SNAPSHOT_FUNCTION, { p_settlement: saveId });
  if (error) throw error;
  if (!data?.id) throw new Error('The snapshot was not confirmed.');
  return versionOf(data);
}

/** @param {string} id @param {string} name @returns {Promise<string | null>} the name as kept */
export async function nameVersion(id, name) {
  const { data, error } = await supabase.rpc(NAME_VERSION_FUNCTION, { p_version: id, p_name: name });
  if (error) throw error;
  return typeof data === 'string' && data ? data : null;
}

/** The refusals of a snapshot that have a sentence of their own. @type {Readonly<Record<string, 'many' | 'fast'>>} */
const REFUSALS = Object.freeze({ version_full: 'many', version_limit: 'fast' });
/** @param {any} error @returns {'many' | 'fast' | null} */
export const refusalOf = (error) => REFUSALS[String(error?.message)] ?? null;
