/**
 * lib/saveRestoreState.js: ONE WHOLE STATE LAID OVER A SAVED ROW IN ONE ACT (VERSIONS, 2026-12-24), a part of lib/saves.js that loads with the press:
 * the record with its public prose, as every save writes it, the maker's own words, the narration, the name and the size.
 *
 * `seen` is the row's own time as it was read: where the row is no longer that one the server writes nothing and says `moved`. What comes back is the
 * row as the server then holds it, admitted as every row is, and the server's words of what was hidden before and is after. Notes are not named, so they
 * stay; what is hidden from readers the server settles in the same act, from what was hidden in that state.
 *
 * @typedef {import('../domain/versions/wholeState.js').Whole} Whole
 * @typedef {{ campaignState?: any, expectedOwnerId?: string | null, isSessionCurrent?: null | (() => boolean) }} With
 * @typedef {{ closed: string[], closings: number, eyes: any }} Hidden what is hidden of the settlement, in the server's words
 * @typedef {{ ownerOf: Function, stillOurs: Function, publicProseForRow: Function, withPublicProse: Function, aiDataWithPublicProse: Function, admit: Function }} Road
 *   the steps every write of lib/saves.js takes
 */
import { supabase } from './supabase.js';
import { ACTIVE_SAVE_STATE } from './saveAccess.js';

export const RESTORE_STATE_FUNCTION = 'restore_settlement_state';

/** What a whole state changes of an entry of the library. */
const STATE_KEYS = ['name', 'tier', 'timestamp', 'savedAt', 'settlement', 'aiData', 'campaignState', 'dossier_edits', 'gallery_member_overrides'];
/** @param {any} entry @returns {Record<string, any>} */
export const stateOfRow = (entry) => Object.fromEntries(STATE_KEYS.filter((k) => entry[k] !== undefined).map((k) => [k, entry[k]]));

/** A state in which the settlement had no narration: its own fields empty, and nothing else of the row's touched. */
const NO_NARRATION = Object.freeze({ aiSettlement: null, aiDailyLife: null, narrativeMode: 'raw', narrativeGeneratedAt: null, narrativeSourceFingerprint: null, enhancement: null });

/**
 * @param {Road} road @param {string} id @param {string} seen @param {Whole} state @param {With} with_
 * @returns {Promise<{ moved: true } | { moved?: undefined, row: Record<string, any>, before: Hidden | null, after: Hidden | null }>}
 */
export async function restoreState(road, id, seen, state, { campaignState, expectedOwnerId = null, isSessionCurrent = null }) {
  const ownerId = await road.ownerOf(expectedOwnerId, isSessionCurrent);
  // no rumour is shown after it: each is shown again by hand, and composed then
  const publicProse = await road.publicProseForRow({ id, settlement: state.settlement, aiData: state.aiData, memberOverrides: null });
  road.stillOurs(ownerId, isSessionCurrent, ownerId);
  const { data, error } = await supabase.rpc(RESTORE_STATE_FUNCTION, {
    p_settlement: id,
    p_seen: seen,
    p_state: {
      name: state.name,
      tier: state.tier,
      data: road.withPublicProse(state.settlement, publicProse?.data),
      neighbour_links: state.settlement.neighbourNetwork || null,
      narration: road.aiDataWithPublicProse(state.aiData ?? NO_NARRATION, publicProse?.ai),
      dossier_edits: state.dossierEdits,
      closed: state.closed,
      closings: state.closings,
      ...(state.eyes && state.over ? { eyes: { lay: state.eyes, over: state.over } } : null),
      ...(campaignState === undefined ? null : { campaign_state: campaignState }),
    },
  });
  if (error) throw error;
  if (data?.moved === true) return { moved: true };
  const admitted = await road.admit([{ ...data, id, access_state: ACTIVE_SAVE_STATE, version_history: null, gallery_tags: null }]);
  const entry = admitted.entries.find((/** @type {any} */ one) => String(one?.id) === String(id));
  if (!entry) throw Object.assign(new Error('Settlement state was not confirmed.'), { code: 'settlement_state_unconfirmed' });
  return { row: stateOfRow(entry), before: data.before ?? null, after: data.after ?? null };
}
