/**
 * tests/helpers/refusedRenameLegacyRoad.js — POINT 124d, CUT-3 (K12-S22 (2), the fourteenth chair's ruling of 02:42 UTC on
 * 2026-12-02). The guard at a person's rename door now REFUSES a name another entity of the town goes by (a bracket dropped
 * while a namesake remains; another's exact name; a first name another person bears; a house's name). Towns an EARLIER line
 * left in such a state stay loadable and editable, and the rules of 124d still answer for them (K12-S2 to K12-S17). A test whose
 * SET-UP drove such an act through the store now:
 *   1. asserts the product REFUSES it (`renameNPC` returns `{ refused }`, the record and the AI copy byte for byte as before);
 *   2. reaches the same state by the road the line took (`renameNpcImpl` as it stood, with no guard: the record's cascade, the
 *      persist, and the AI copy's pass by the one registered writer), so every assertion that follows is the one it was.
 * Nothing here is a product path.
 */
import { expect } from 'vitest';
import { applyNpcRenameToSettlement } from '../../src/domain/factionRename.js';

/**
 * @param {{ getState: () => any, setState: (fn: (s: any) => void) => void }} store the real store (`useStore`)
 * @param {number} npcIndex @param {string} newName
 * @returns {Promise<boolean>} whether the line's road moved anything
 */
export async function refusedThenAsTheLine(store, npcIndex, newName) {
  const before = JSON.stringify({ record: store.getState().settlement, saves: store.getState().savedSettlements });
  const out = await store.getState().renameNPC(npcIndex, newName);
  expect(out && typeof out === 'object' && out.refused, `the guard refuses "${newName}"`).toBeTruthy();
  expect(JSON.stringify({ record: store.getState().settlement, saves: store.getState().savedSettlements }), `"${newName}": refused, nothing moved`).toBe(before);
  // the line's road (renameNpcImpl before CUT-3, line for line, the guard left out)
  const trimmed = String(newName || '').trim();
  const oldName = String(store.getState().settlement?.npcs?.[npcIndex]?.name || '');
  if (!trimmed || !oldName || oldName === trimmed) return false;
  let changed = false;
  store.setState((state) => { changed = applyNpcRenameToSettlement(state.settlement, oldName, trimmed).changed; });
  if (changed) store.getState().persistActiveSaveEdit?.();
  const activeSaveId = store.getState().activeSaveId;
  if (changed && activeSaveId != null) store.getState().applyCosmeticRename?.({ saveId: activeSaveId, oldName, newName: trimmed, kind: 'person' });
  return changed;
}

/**
 * A SET-UP LOOP over acts some of which the guard refuses (a walk of acts; a bar over every bracketed person): each act the guard
 * refuses (the domain's own verdict, `personNameRefusal`, on the record and the AI copy as they stand: K12-S26) is asserted refused by the store and then
 * taken by the line's road (`refusedThenAsTheLine`); every other act goes through the store as before.
 * @param {{ getState: () => any, setState: (fn: (s: any) => void) => void }} store @param {number} npcIndex @param {string} newName
 * @returns {Promise<unknown>}
 */
export async function renameAsTheLineWhereRefused(store, npcIndex, newName) {
  const { personNameRefusal } = await import('../../src/domain/factionRename.js');
  const rec = store.getState().settlement;
  return personNameRefusal(rec, store.getState(), String(rec?.npcs?.[npcIndex]?.name || ''), newName)
    ? refusedThenAsTheLine(store, npcIndex, newName)
    : store.getState().renameNPC(npcIndex, newName);
}
