/**
 * galleryFromMaker.js: "FROM THE MAKER"'S PAGES AFTER THE FIRST (GALLERY VISITOR 1; migration 224; the chair's rulings of 09:25 and
 * 11:34 UTC on 2026-12-16). The paged read, by the keyset of the last tile shown: its likes x 20 + views, the day it was published
 * and its id. Each tile is cut by the Gallery's own door (lib/gallery.js :: sanitizeTile), as the first page's are.
 */
import { supabase, isConfigured } from './supabase.js';
import { sanitizeTile } from './gallery.js';
import { withSummaries } from './gallerySummaries.js';

/** The rows a page holds at most (the read's own page). */
export const FROM_MAKER_PAGE = 20;

/**
 * The keyset after a tile, in the read's own order.
 * @param {{ id: string, netVotes?: number, viewCount?: number, publishedAt?: string | null }} tile
 */
export function fromMakerCursor(tile) {
  return {
    after_score: (Math.max(0, Number(tile.netVotes) || 0) * 20) + (Math.max(0, Number(tile.viewCount) || 0)),
    after_published: tile.publishedAt || null,
    after_id: tile.id,
  };
}

/**
 * The page after `last` for the listed settlement `slug`, cut tile by tile; [] when there is none; null when the read fails (the
 * page keeps its "Show more" to try again).
 * @param {string} slug
 * @param {any} last the last tile shown
 */
export async function fetchFromMakerAfter(slug, last) {
  if (!isConfigured || !slug || !last?.id) return [];
  const { data, error } = await supabase.rpc('list_gallery_from_maker', { source_slug: slug, ...fromMakerCursor(last) });
  if (error) return null;
  return (await withSummaries(data)).map(sanitizeTile);
}
