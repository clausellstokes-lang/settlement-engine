import '../../styles/siteLate.css'; import { usedTool } from '../../lib/usage.js'; // the lazy pages' shell rules, loaded with their pages (CURES REDS 2)
import { GALLERY_SORT_OPTIONS } from '../../lib/gallery.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/**
 * GalleryTopbar.jsx: THE SEARCH, THE SORT AND THE COUNT over each of the Gallery's three lists (Settlements, Maps, Campaigns), in the
 * site grammar. `noun` is the singular ('settlement' | 'map' | 'campaign'); `countQualifier` the count's adjective (none for the
 * settlements, 'shared' for the other two). The boxed strip the two other tabs kept is gone (NEW WORDS 3, the second pass's row 194).
 */
/**
 * The count line's words, one source for the three lists (`GalleryCountLine`): empty while a read has failed, "Loading <nouns>..." while one
 * runs, else "N <qualifier> <noun(s)>".
 */
export function countWords({ error = false, loading = false, total = 0, noun = 'settlement', countQualifier = '' }) {
  return error ? '' : loading ? `Loading ${noun}s\u2026` : [total ?? 0, countQualifier, `${noun}${total === 1 ? '' : 's'}`].filter(w => w !== '').join(' ');
}

/** The line beside a search box and a sort that a ticked list turns off (STRICT D, D26: the tick named by the word it prints). */
export function searchOffWords(ticked = 'Only yours') {
  return `Search and sort are off while \u201C${ticked}\u201D is ticked`;
}

/**
 * A list's search and sort in the site grammar (`.sg`, the page's own `galleryPage.css`): the same
 * input (id `gallery-search`, its spoken name, placeholder, disabled state and the line it is described by) and the
 * same select, without a style of their own.
 */
/** A sort box's choices as drawn: the one already made first, then A to Z by the words printed (LISTS 127); the table, read by key, does not move. */
const sortChoices = ([first, ...rest]) => [first, ...orderByName(rest, ([, label]) => label)];

/** The Settlements search's temporary text: what it searches, then ONE example that, typed as it stands, finds a town by the
 *  search's own rule (the phrase, whole, against name, description or a tag: every town carries its size as a tag by default). */
export const GALLERY_SEARCH_EXAMPLE = 'Search this Gallery: village';

export function GalleryFindFields({ search, setSearch, sort, setSort, offWhile = null, sortOptions = GALLERY_SORT_OPTIONS, noun = 'settlement' }) {
  // `offWhile`: the printed name of the ticked list that comes whole, to which neither field applies (GallerySidebar's `wholeListName`)
  const disabled = !!offWhile;
  const nounPlural = `${noun}s`;
  return (
    <>
      {/* Each field's label stays printed while it is typed in (T-49 3 (g); STRICT D, D12 and D15): the grammar's own
          field label; the spoken names begin with the printed words. The placeholder is the temporary text: what it searches and an example. */}
      <div className="sg-field">
        <label htmlFor="gallery-search">
          <span className="sg-field-label">Search</span>
          <input
            id="gallery-search"
            className="gx-input"
            type="search"
            maxLength={100}
            aria-label={`Search ${nounPlural}`}
            aria-describedby={disabled ? 'gallery-search-off' : undefined}
            placeholder={noun === 'settlement' ? GALLERY_SEARCH_EXAMPLE : undefined}
            value={search}
            onChange={event => setSearch(event.target.value)} onBlur={event => { if (event.target.value.trim()) usedTool('gallery', 'search'); }}
            disabled={disabled}
          />
        </label>
        {disabled && <p id="gallery-search-off" className="gx-off">{searchOffWords(offWhile)}</p>}
      </div>
      <div className="sg-field">
        <label htmlFor="gallery-sort">
          <span className="sg-field-label">Sort by</span>
          <select id="gallery-sort" value={sort} onChange={event => { usedTool('gallery', 'sort'); setSort(event.target.value); }} aria-label="Sort by"
            disabled={disabled} aria-describedby={disabled ? 'gallery-search-off' : undefined}>
            {sortChoices(sortOptions).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
    </>
  );
}

/** A list's count line in the site grammar: the one polite live region, the focus target after Retry. */
// The Settlements list counts with no qualifier (the chair's ruling of D58): the Gallery lists shared settlements alone.
export function GalleryCountLine({ total, loading, error = false, countRef = null, noun = 'settlement', countQualifier = '' }) {
  // No zero in sight: the line under it says it in words. A screen reader still hears it when a search finds nothing.
  const unseen = !loading && !error && !total;
  return (
    <p ref={countRef} tabIndex={-1} className={unseen ? 'sr-only' : 'gx-count'} role="status" aria-live="polite">
      {countWords({ error, loading, total, noun, countQualifier })}
    </p>
  );
}
