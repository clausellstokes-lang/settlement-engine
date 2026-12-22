/**
 * galleryCovers.js: A COVER LEAVES WITH ITS SHARE (MEND 1, unit (I); the twenty-fifth chair's order of 23:29 UTC on 2026-12-21). A
 * cover's file stands at a public address of its own (each upload is named anew, lib/imageUpload.js), and two places of one
 * settlement can hold it: the maker's row, and the copy its readers are served (migration 225). No other record does: an import
 * carries no cover (store/galleryImportSettlement.js), a private link's page serves none, a shared map's cover is its own upload.
 *
 * So after each write THE SERVER HAS CONFIRMED, the two places are read again, and a file that stood in one of them before and
 * stands in neither now is removed. Where either read fails nothing is removed. Nothing is said to the person.
 */
import { supabase } from './supabase.js';
import { isOwnGalleryUpload, removeGalleryCover } from './imageUpload.js';

/** Both places as the server holds them now, or null where that is not known. */
async function coversOf(settlementId) {
  try {
    const { data, error } = await supabase.from('settlements')
      .select('is_public, unlisted_slug, gallery_image_url, served:shared_copy->>gallery_image_url')
      .eq('id', settlementId).maybeSingle();
    if (error || !data) return null;
    return { row: data.gallery_image_url || '', served: data.served || '', shared: data.is_public === true || !!data.unlisted_slug };
  } catch {
    return null;
  }
}

async function leave(settlementId, before) {
  const was = [...new Set([before.row, before.served])].filter(isOwnGalleryUpload);
  if (!was.length) return;
  const now = await coversOf(settlementId);
  if (!now) return;
  // a copy that is no longer shared is served to no one, and a share that begins takes a new one
  const held = [now.row, now.shared ? now.served : ''];
  await Promise.all(was.filter((url) => !held.includes(url)).map((url) => removeGalleryCover(url)));
}

/**
 * Runs `write`; once the server has confirmed it, the covers it let go leave. The write's own answer or refusal is returned as it
 * is, and never waits on the leaving.
 * @template T
 * @param {string} settlementId
 * @param {() => Promise<T>} write
 * @returns {Promise<T>}
 */
export async function lettingCoversGo(settlementId, write) {
  const before = await coversOf(settlementId);
  const answer = await write();
  if (before) leave(settlementId, before).catch(() => {});
  return answer;
}

/**
 * A share has ended (confirmed): the row lets its uploaded cover go, and the file leaves. True where the row let it go, so the
 * page can stop drawing it; a row that refuses (a locked settlement) keeps both.
 * @param {string} settlementId
 * @returns {Promise<boolean>}
 */
export async function coverLeavesWithShare(settlementId) {
  const before = await coversOf(settlementId);
  if (!before) return false;
  if (!isOwnGalleryUpload(before.row)) { await leave(settlementId, before); return false; }
  try {
    const { error } = await supabase.from('settlements').update({ gallery_image_url: null }).eq('id', settlementId);
    if (error) return false;
  } catch {
    return false;
  }
  await leave(settlementId, before);
  return true;
}

/** The longest a delete waits to learn which files its settlements hold; past it, what the Library already knows is enough. */
const READ_WAIT_MS = 2000;

/**
 * A SETTLEMENT DELETED TAKES ITS COVER'S FILE WITH IT (MEND 1, unit (K); the chair's ruling of 23:57 UTC on 2026-12-21). Called with
 * the Library's rows before they are deleted; answers the act to call once the delete itself has landed, and never before. Neither
 * half refuses: a read that fails or lingers leaves the addresses the rows carry, a removal that fails leaves the file.
 * @param {any[]} saves the Library's rows about to be deleted
 * @returns {Promise<() => Promise<void>>}
 */
export async function coversOfDeleted(saves) {
  const rows = (saves || []).filter((s) => s && (s.gallery_image_url || s.public_slug || s.unlisted_slug));
  const urls = new Set(rows.map((s) => s.gallery_image_url));
  if (rows.length) {
    let timer;
    const late = new Promise((resolve) => { timer = setTimeout(() => resolve([]), READ_WAIT_MS); });
    const held = await Promise.race([Promise.all(rows.map((s) => coversOf(s.id))), late]);
    clearTimeout(timer);
    for (const h of held) { urls.add(h?.row); urls.add(h?.served); }
  }
  const files = [...urls].filter(isOwnGalleryUpload);
  return async () => { await Promise.all(files.map((url) => removeGalleryCover(url))); };
}
