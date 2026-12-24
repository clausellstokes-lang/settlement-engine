/**
 * lib/changeLogRow.js: THE ONE WRITE OF THE MAKER'S CHANGE LOG (CHRONICLE 1): the saved row's campaign state with the log in it, and nothing else
 * of the row. It is asked for by components/changeLog/changeLogWriter.js after a change has landed, never with it.
 *
 * ONE REQUEST. The write says which campaign state it knew, by the time of its last edit and the last entry of its log; a row that has moved since
 * takes nothing, and only then the row is read once and the write made again on what it holds, the two logs joined. A write that cannot be made
 * throws, and the caller holds the entry.
 */
import { supabase } from './supabase.js';
import { saves } from './saves.js';

/** @typedef {import('../domain/changeLog/changeLog.js').Entry} Entry */

/** @param {any} state */
const markOf = (state) => ({ editedAt: state?.editedAt ?? null, last: Array.isArray(state?.changeLog) && state.changeLog.length ? state.changeLog[state.changeLog.length - 1]?.id ?? null : null });

/** @param {{ saveId: string, ownerId: string }} row @param {any} known the campaign state the row is thought to hold @param {unknown[]} log
 *  @param {any} [base] what the log is laid in, where the row holds no state yet @returns {Promise<boolean>} did a row take it? */
async function write({ saveId, ownerId }, known, log, base = known) {
  const { editedAt, last } = markOf(known);
  let ask = supabase.from('settlements').update({ campaign_state: { ...(base || {}), changeLog: log } }).eq('id', saveId).eq('user_id', ownerId);
  ask = known == null ? ask.is('campaign_state', null) : editedAt == null ? ask.is('campaign_state->>editedAt', null) : ask.eq('campaign_state->>editedAt', editedAt);
  ask = last == null ? ask.is('campaign_state->changeLog->-1->>id', null) : ask.eq('campaign_state->changeLog->-1->>id', last);
  const { data, error } = await ask.select('id');
  if (error) throw error;
  return Array.isArray(data) && data.length > 0;
}

/**
 * @param {{ saveId: string, ownerId: string | null, known: any, fold: (stored: unknown[]) => Entry[] }} what `known`: the campaign state as this device
 *   holds it; `fold`: the stored logs joined, with the new entries laid in
 * @returns {Promise<Entry[] | null>} the log the row now holds; null where there is no such row
 */
export async function writeChangeLog({ saveId, ownerId, known, fold }) {
  if (!saves.isConfigured) {
    const held = await saves.read(saveId);
    if (!held) return null;
    const log = fold([known?.changeLog, held.campaignState?.changeLog]);
    await saves.update(saveId, { campaignState: { ...held.campaignState, changeLog: log } });
    return log;
  }
  if (!supabase || !ownerId) throw new Error('signed out');
  const row = { saveId, ownerId };
  const log = fold([known?.changeLog]);
  if (await write(row, known, log)) return log;
  const { data, error } = await supabase.from('settlements').select('campaign_state').eq('id', saveId).eq('user_id', ownerId).limit(1);
  if (error) throw error;
  if (!Array.isArray(data) || !data[0]) return null;
  const now = data[0].campaign_state;
  const joined = fold([known?.changeLog, now?.changeLog]);
  if (await write(row, now, joined, now ?? known)) return joined;
  throw new Error('the row is moving');
}
