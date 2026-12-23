/**
 * galleryByMaker.js: A PERSON'S SETTLEMENTS BY THEIR PUBLIC NAME (MAKERS 1, (c); migration 231). One read, a page at a
 * time, by the keyset of the last tile shown (224's: likes x 20 + views, the day published, the id). Each tile is cut by the
 * Gallery's own door (lib/gallery.js :: sanitizeTile), with its maker's Summary. A name that breaks the public name's rule is never sent.
 */
import { supabase, isConfigured } from './supabase.js';
import { sanitizeTile } from './gallery.js';
import { withSummaries } from './gallerySummaries.js';
import { fromMakerCursor, FROM_MAKER_PAGE } from './galleryFromMaker.js';
import { isPublicName } from './routes.js';

/** The rows a page holds at most (the read's own page, 224's). */
export const BY_MAKER_PAGE = FROM_MAKER_PAGE;

/**
 * The page of `name`'s settlements after `last` (the first page when `last` is absent).
 * @param {string} name the public name as typed
 * @param {any} [last] the last tile shown
 * @returns {Promise<{ found: false } | { found: true, name: string, count: number, takesMessages: boolean, items: any[] }>} rejects when the read fails
 */
export async function fetchByMaker(name, last) {
  if (!isConfigured || !isPublicName(name)) return { found: false };
  const { data, error } = await supabase.rpc('list_gallery_by_maker_name', {
    maker_name: name,
    ...(last?.id ? fromMakerCursor(last) : {}),
  });
  if (error) throw new Error('gallery by maker read failed');
  if (!data || typeof data !== 'object' || typeof data.maker_name !== 'string' || !isPublicName(data.maker_name)) return { found: false };
  return {
    found: true,
    name: data.maker_name,
    takesMessages: data.takes_messages === true,
    count: Math.max(0, Number(data.settlement_count) || 0),
    items: (await withSummaries(data.settlements)).map(sanitizeTile).filter((t) => t?.slug),
  };
}
