/**
 * gallerySummaries.js: the makers' Summaries for a page of listings (MEND 1, unit (B); the read of migrations 222 and 225). One
 * call for the rows just served; each row that has a Summary leaves with it as `gallery_summary`, the column's own name, for the
 * Gallery's door (lib/gallery.js :: sanitizeTile) to cut. A decoration: a call that fails leaves the rows as they were served.
 */
import { supabase } from './supabase.js';

/**
 * @param {any[] | null | undefined} rows listing rows as served (`public_slug`)
 * @returns {Promise<any[]>}
 */
export async function withSummaries(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const slugs = [...new Set(list.map((row) => row?.public_slug).filter(Boolean))];
  if (!slugs.length) return list;
  try {
    const { data, error } = await supabase.rpc('get_gallery_summaries', { p_slugs: slugs });
    if (error || !Array.isArray(data)) return list;
    const bySlug = new Map(data.map((s) => [s?.public_slug, s?.gallery_summary]));
    return list.map((row) => (bySlug.get(row?.public_slug) ? { ...row, gallery_summary: bySlug.get(row.public_slug) } : row));
  } catch {
    return list;
  }
}
