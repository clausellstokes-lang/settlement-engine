/**
 * THE HIDE GOES FIRST IN THE LIBRARY (LIFT 3, unit H2; the chair's order of 22:57 UTC on 2026-12-21): a power renamed in "Edit
 * names". Each town the rename moves that holds share overrides closes its own row before the batch
 * (`store/shareVeilFirst.js :: closeShareFirst`). The town whose power it is refused, the rename is refused and nothing moves; a
 * neighbour refused stays as it was and the others go on; either is told by the line the Library has for a change that was not
 * saved. The last write follows the batch. With no overrides, or no cloud, the caller lands the rename at once and asks nothing here.
 */
import { saves as savesService } from '../../lib/saves.js';
import { useStore } from '../../store/index.js';
import { captureSavedSettlementsHydration, isCurrentSavedSettlementsHydration } from '../../store/savedSettlementsHydration.js';

/** @param {any} row */
const overridesOf = (row) => (row?.gallery_member_overrides && typeof row.gallery_member_overrides === 'object' ? row.gallery_member_overrides : null);
/** @param {any[]} rows @param {unknown} id */
const rowAt = (rows, id) => rows.find((row) => String(row.id) === String(id));

/** Must this rename close a row first? @param {any[]} saves @param {any[]} ids the towns it moves */
export function renameClosesFirst(saves, ids) {
  return savesService.isConfigured === true && ids.some((id) => overridesOf(rowAt(saves, id)));
}

/**
 * @param {{ saves: any[], renamed: any[], ids: any[], hostId: unknown, ownerId: any,
 *   land: (rows: any[], ids: any[]) => Promise<boolean>, refused: () => void }} act `saves` as they stood, `renamed` after the
 *   rename, `ids` the towns it moves; `land` lays the rows and saves the batch; `refused` says the line
 */
export async function renameHidesFirst({ saves, renamed, ids, hostId, ownerId, land, refused }) {
  const hydration = captureSavedSettlementsHydration(useStore.getState(), ownerId);
  if (!hydration) return;
  const current = () => isCurrentSavedSettlementsHydration(useStore.getState(), hydration);
  const [{ closeShareFirst, writeCarried }, { carryVeilAcrossRename }] = await Promise.all([
    import('../../store/shareVeilFirst.js'), import('../../domain/display/veilRename.js'),
  ]);
  const isHost = (/** @type {unknown} */ id) => String(id) === String(hostId);
  /** @type {Map<string, { id: any, overrides: any, first: any }>} */
  const going = new Map();
  for (const id of [...ids].sort((a, b) => Number(isHost(b)) - Number(isHost(a)))) {
    const [was, now] = [rowAt(saves, id), rowAt(renamed, id)];
    const overrides = overridesOf(was);
    const first = overrides
      ? await closeShareFirst(id, overrides, (o) => carryVeilAcrossRename(o, was.settlement, now.settlement)) : { ok: true, closed: null, carried: null };
    if (first.ok) going.set(String(id), { id, overrides, first });
    else if (isHost(id)) { if (current()) refused(); return; }
  }
  if (!current()) return;
  // a town that moved while the rows were written is not written over
  const rows = useStore.getState().savedSettlements || [];
  for (const [key, { id }] of going) if (rowAt(rows, id) !== rowAt(saves, id)) going.delete(key);
  if (ids.some(isHost) && !going.has(String(hostId))) { refused(); return; }
  const written = await land(rows.map((row) => (going.has(String(row.id)) ? rowAt(renamed, row.id) : row)), [...going.values()].map((g) => g.id));
  if (!written || !current()) return;
  if (going.size < ids.length) refused();
  for (const { id, overrides, first } of going.values()) {
    if (overrides && first.carried !== overrides) writeCarried(useStore.getState, id, first.closed, first.carried, { cloud: true, tag: 'rename', record: written });
  }
}
