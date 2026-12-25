/**
 * store/shareVeilFirst.js: THE HIDE GOES FIRST, UNDER BOTH NAMES (LIFT 3, unit H1; the chair's ruling on READER 3's finding).
 * The rename of a power (`settlementRenameHelpers.js`) and the regeneration of the people (`settlementSliceHelpers.js`) move
 * the names and places a share's hides are keyed on. Where the active save holds share overrides and there is a cloud:
 *   (a) `closeShareFirst`, BEFORE anything is laid in the store or sent: the row is read as it stands and the closed set
 *       (`domain/display/veilClosedFirst.js`) is written to it and awaited; a refused read or write refuses the whole change;
 *   (b) `writeCarried`, after it, and only once the changed record has landed (H4): the row read again, and the carried overrides written with every hide it then holds; where
 *       that is refused the closed set stands on the row, which hides more and never less.
 * A row the read does not see refuses the change too: the save holds overrides, so its row is there, and only a session that
 * cannot see it (and whose hide would land nowhere) reads none. With no cloud nothing is read (the callers ask first).
 * Lazy: fetched at the action seam by both callers; it rides no first-paint byte.
 */
import { closedSetOf, withRowHides, withoutShowingsNotHeld } from '../domain/display/veilClosedFirst.js';
import { tellBroken } from '../lib/brokenDossier.js';

/** The last write still on its way, by save: a second change of the same save waits for it. @type {Map<string, Promise<void>>} */
const onItsWay = new Map();

/**
 * @param {string|number} saveId @param {unknown} overrides the store's copy of the row's overrides
 * @param {(overrides: unknown) => unknown} carry the pure carry across the change (the same object where nothing moves)
 * @returns {Promise<{ ok: true, closed: unknown, carried: unknown } | { ok: false }>} `carried` is `overrides` where nothing moves
 */
export async function closeShareFirst(saveId, overrides, carry) {
  try {
    await onItsWay.get(String(saveId));
    const [{ updateGalleryMetadata }, { readRowOverrides }] = await Promise.all([import('../lib/gallery.js'), import('../lib/saves.js')]);
    const row = await readRowOverrides(String(saveId));
    if (row === undefined) return { ok: false };
    // H4: the row rules: a showing it no longer holds is not carried, whatever the store's copy says
    const mine = withoutShowingsNotHeld(row, overrides);
    const held = withRowHides(row, mine, mine);
    const moved = carry(held);
    if (moved === held) return { ok: true, closed: null, carried: overrides };
    const carried = withRowHides(row, mine, moved);
    const closed = closedSetOf(row, carried);
    await updateGalleryMetadata(/** @type {string} */ (saveId), { memberOverrides: closed });
    return { ok: true, closed, carried };
  } catch (e) {
    console.warn('[share veil] the hides were not written first, so the change was not made:', /** @type {any} */ (e)?.message || e);
    tellBroken('share.hides', e);
    return { ok: false };
  }
}

/**
 * The carried overrides, written after the change: the store's row at once, then the cloud's (not awaited by the caller).
 * @param {() => any} get @param {string|number} saveId @param {unknown} before the overrides `next` was made from (the closed
 *   set where it was written first) @param {unknown} next @param {{ cloud: boolean, tag: string, record?: unknown }} how `record` is
 *   the answer of the record's own save; with a cloud, anything but true leaves the closed set, on the row and in the store
 */
export function writeCarried(get, saveId, before, next, { cloud, tag, record }) {
  get().updateSavedSettlement?.(saveId, { gallery_member_overrides: next });
  const key = String(saveId);
  const write = (async () => {
    try {
      if (cloud && (await record) !== true) {
        get().updateSavedSettlement?.(saveId, { gallery_member_overrides: before });
        return;
      }
      const { updateGalleryMetadata } = await import('../lib/gallery.js');
      const row = cloud ? await (await import('../lib/saves.js')).readRowOverrides(key) : undefined;
      const kept = row === undefined ? next : withRowHides(row, before, next);
      if (kept !== next) get().updateSavedSettlement?.(saveId, { gallery_member_overrides: kept });
      await updateGalleryMetadata(/** @type {string} */ (saveId), { memberOverrides: kept });
    } catch (e) {
      const why = String(/** @type {any} */ (e)?.message || e || '');
      if (!/not configured/i.test(why)) { console.warn(`[${tag}] the share's carried hides were not written to the cloud:`, why); tellBroken('share.hides', e); }
    }
  })();
  onItsWay.set(key, write);
  write.then(() => { if (onItsWay.get(key) === write) onItsWay.delete(key); });
}
