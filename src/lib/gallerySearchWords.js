/**
 * lib/gallerySearchWords.js: WHAT THE GALLERY'S SEARCH SENDS WITH THE WORDS TYPED, and what of its answer is only related (SEARCH IDEAS,
 * 2026-12-25; domain/search/searchGalleryWords.js, migration 269).
 */

/**
 * THE WORDS THAT GO WITH THE TYPED ONES (SEARCH IDEAS, 2026-12-25): what the site's own table gives for them, at most twelve, as two keys of
 * `filters` a database that does not know them ignores (migration 269). The table comes with the first search, never with the page; where
 * it cannot be fetched the typed words go alone, as before. Nothing else is sent, and nothing without a typed word.
 *
 * NO SEARCH WAITS FOR THE TABLE longer than a moment (`WAIT`): the typed words are asked by themselves, and `later` tells whether the same
 * question is worth asking again once the table is there (useGalleryPageState.js asks it only while the same words stand).
 * @param {string} search @returns {Promise<{ more: { words?: string[], related?: string[] }, later?: Promise<boolean> }>}
 */
export async function galleryWordsWith(search) {
  if (!String(search || '').trim()) return { more: {} };
  const coming = wordsWhenThere(search);
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  const more = await Promise.race([coming, new Promise((late) => { timer = setTimeout(() => late(null), WAIT); })]);
  clearTimeout(timer);
  return more ? { more } : { more: {}, later: coming.then((then) => Object.keys(then).length > 0) };
}
/** How long the first search waits for the table, in thousandths of a second. */
const WAIT = 400;
/** @param {string} search @returns {Promise<{ words?: string[], related?: string[] }>} */
async function wordsWhenThere(search) {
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
