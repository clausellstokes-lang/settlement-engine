/**
 * useSharedMaps.js: THE LIST BEHIND THE GALLERY'S MAPS TAB AND ITS CAMPAIGNS TAB (NEW WORDS 3, the second pass's rows 156 to 158 and
 * 167). One reader for both: the server narrows, sorts and searches (`list_gallery_maps`), the tab pins its own `kind`. A page holds
 * 36 and the next is asked for by its number, which moves only once a page came, so a press after a failure asks for the page that
 * failed. A failed read is no empty list, and its words are the page's, never the server's.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchGalleryMap, fetchGalleryMaps } from '../lib/gallery.js';
import { activeMapFilterCount, deriveTagVocabulary, emptyMapFilters } from '../components/gallery/galleryMapsFilters.js';

export const SHARED_MAPS_PAGE = 36;

/** @param {'map' | 'map_with_campaign'} kind the tab's own share kind, pinned over whatever is ticked */
export function useSharedMaps(kind) {
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const [filters, setFilters] = useState(emptyMapFilters);
  const [sort, setSort] = useState('newest');
  // `search` mirrors the input; the read keys on the settled word, so typing one asks once (an empty search at once).
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  // The tags offered come from the unfiltered, unsearched list and hold: a narrowed one would leave only the tags already ticked.
  const [tagVocabulary, setTagVocabulary] = useState([]);
  // Which question is being answered: a superseded read may settle, but it may not write.
  const gen = useRef(0);
  const nextPage = useRef(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- debounce: empty search resets instantly
    if (search === '') { setDebouncedSearch(''); return undefined; }
    const id = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(id);
  }, [search]);

  const load = useCallback(async (page) => {
    const mine = gen.current;
    setLoading(true); setFailed(false); setMoreFailed(false);
    try {
      const r = await fetchGalleryMaps({ page, pageSize: SHARED_MAPS_PAGE, sort, search: debouncedSearch, filters: { ...filters, kind: [kind] } });
      if (gen.current !== mine) return;
      const list = Array.isArray(r?.items) ? r.items : [];
      setItems((current) => {
        if (page === 0) return list;
        const seen = new Set(current.map((m) => m.slug));
        return [...current, ...list.filter((m) => !seen.has(m.slug))];
      });
      setHasMore(list.length >= SHARED_MAPS_PAGE);
      nextPage.current = page + 1;
      if (activeMapFilterCount(filters) === 0 && debouncedSearch === '') {
        const tags = deriveTagVocabulary(list);
        setTagVocabulary((current) => (page === 0 ? tags : [...new Set([...current, ...tags])].sort()));
      }
    } catch (err) {
      console.error('[gallery] shared maps read failed', err);
      if (gen.current !== mine) return;
      if (page > 0) { setMoreFailed(true); return; }
      // the rows of the question before this one answer nothing the reader is asking now
      setItems([]); setHasMore(false); setFailed(true);
    } finally {
      if (gen.current === mine) setLoading(false);
    }
  }, [kind, filters, sort, debouncedSearch]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a new question begins a new loading phase
    void load(0);
    return () => { gen.current += 1; };
  }, [load]);

  const toggleArray = useCallback((key, value) => setFilters((prev) => {
    const on = Array.isArray(prev[key]) ? prev[key] : [];
    return { ...prev, [key]: on.includes(value) ? on.filter((v) => v !== value) : [...on, value] };
  }), []);
  const toggleBool = useCallback((key, value) => setFilters((prev) => ({ ...prev, [key]: !!value })), []);
  const clearFilters = useCallback(() => setFilters(emptyMapFilters()), []);

  return {
    items, hasMore, loading, failed, moreFailed, filters, sort, setSort, search, setSearch, tagVocabulary, toggleArray, toggleBool, clearFilters,
    loadMore: () => { if (!loading) void load(nextPage.current); },
    narrowed: activeMapFilterCount(filters) > 0 || !!debouncedSearch.trim(),
  };
}

/** One shared map or campaign by its address: `{ detail, loading, failed }`; one that is gone is `detail: null` with no failure. */
export function useSharedMap(slug) {
  const [read, setRead] = useState({ slug: null, detail: null, failed: false });
  useEffect(() => {
    if (!slug) return undefined;
    let ignore = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a new address begins a new read
    setRead({ slug: null, detail: null, failed: false });
    fetchGalleryMap(slug)
      .then((d) => { if (!ignore) setRead({ slug, detail: d || null, failed: false }); })
      .catch((err) => {
        console.error('[gallery] a shared map did not open', err);
        if (!ignore) setRead({ slug, detail: null, failed: true });
      });
    return () => { ignore = true; };
  }, [slug]);
  const settled = read.slug === slug;
  return { detail: settled ? read.detail : null, failed: settled && read.failed, loading: !!slug && !settled };
}
