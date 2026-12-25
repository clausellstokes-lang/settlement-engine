/**
 * lib/gallerySearchWords.js: WHAT THE GALLERY'S SEARCH SENDS WITH THE WORDS TYPED, and what of its answer is only related (SEARCH IDEAS,
 * 2026-12-25; domain/search/searchGalleryWords.js, migration 269).
 */

/**
 * THE WORDS THAT GO WITH THE TYPED ONES (SEARCH IDEAS, 2026-12-25): what the site's own table gives for them, at most twelve, as two keys of
 * `filters` a database that does not know them ignores (migration 269). The table comes with the first search, never with the page; where
 * it cannot be fetched the typed words go alone, as before. Nothing else is sent, and nothing without a typed word.
 * @param {string} search @returns {Promise<{ words?: string[], related?: string[] }>}
 */
export async function galleryWordsWith(search) {
  if (!String(search || '').trim()) return {};
  try {
    const { galleryWordsSoon } = await import('../domain/search/searchGalleryWords.js');
    const { words, related } = await galleryWordsSoon(search);
    return { ...(words.length ? { words } : {}), ...(related.length ? { related } : {}) };
  } catch { return {}; }
}

/** Tells of each listed settlement that only belongs to the words (`related`), by the database's own reading of what it prints. */
export async function markRelated(items, search, words) {
  try {
    const { onlyRelated } = await import('../domain/search/searchGalleryWords.js');
    for (const item of items) if (onlyRelated(item, search, words)) item.related = true;
  } catch { /* without the reading the list stands as one */ }
}
