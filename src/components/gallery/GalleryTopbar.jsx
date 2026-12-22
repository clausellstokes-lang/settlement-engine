import '../../styles/siteLate.css'; // the lazy pages' shell rules, loaded with their pages (CURES REDS 2)
import { GALLERY_SORT_OPTIONS } from '../../lib/gallery.js';
import {
  BORDER, CARD, BODY, FS, INK, SP, sans } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

/**
 * The search + sort + result-count strip shared by all three gallery tabs
 * (Settlements / Maps / Campaigns). The Settlements tab keeps the defaults; the
 * Maps and Campaigns tabs pass their own noun + the server-honored sort catalog
 * (MAP_SORT_OPTIONS) so the SAME single aria-live count region and control
 * layout serve every tab. `noun` is the singular ('settlement' | 'map' |
 * 'campaign'); `countQualifier` is the count adjective (none for the
 * community feed, 'shared' for the maps/campaigns feeds).
 */
/**
 * The count line's words, one source for every form of the strip (the tabs' strip below and the Settlements list's
 * own line in the site grammar, `GalleryCountLine`): empty while a read has failed, "Loading <nouns>..." while one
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
 * The Settlements list's search and sort in the site grammar (`.sg`, the page's own `galleryPage.css`): the same
 * input (id `gallery-search`, its spoken name, placeholder, disabled state and the line it is described by) and the
 * same select, without a style of their own. The Maps and Campaigns tabs keep `GalleryTopbar` below, unchanged.
 */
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
            aria-label={`Search ${nounPlural}`}
            aria-describedby={disabled ? 'gallery-search-off' : undefined}
            placeholder={noun === 'settlement' ? GALLERY_SEARCH_EXAMPLE : undefined}
            value={search}
            onChange={event => setSearch(event.target.value)}
            disabled={disabled}
          />
        </label>
        {disabled && <p id="gallery-search-off" className="gx-off">{searchOffWords(offWhile)}</p>}
      </div>
      <div className="sg-field">
        <label htmlFor="gallery-sort">
          <span className="sg-field-label">Sort by</span>
          <select id="gallery-sort" value={sort} onChange={event => setSort(event.target.value)} aria-label="Sort by"
            disabled={disabled} aria-describedby={disabled ? 'gallery-search-off' : undefined}>
            {sortOptions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
    </>
  );
}

/** The Settlements list's count line in the site grammar: the one polite live region, the focus target after Retry. */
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

export default function GalleryTopbar({
  search, setSearch, sort, setSort, total, loading, disabled = false,
  sortOptions = GALLERY_SORT_OPTIONS,
  noun = 'settlement',
  countQualifier = '',
  // A failed list read has NO count to report (see the strip below), and
  // countRef lets the list hand focus to this strip when the control the reader
  // pressed unmounts under them. Both default off, so the Maps and Campaigns
  // tabs keep the behaviour they had.
  error = false,
  countRef = null,
}) {
  const mobile = useIsMobile();
  const nounPlural = `${noun}s`;
  return (
    <div className="gallery-topbar" style={{
      display: 'grid',
      gap: SP.sm,
      alignItems: 'center',
      marginBottom: SP.md,
    }}>
      <label htmlFor="gallery-search" style={{ position: 'relative', minWidth: 0 }}>
        <input
          id="gallery-search"
          type="search"
          aria-label={`Search ${nounPlural}`}
          aria-describedby={disabled ? 'gallery-search-off' : undefined}
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder={`Search ${nounPlural}`}
          disabled={disabled}
          style={{
            width: '100%',
            minHeight: 44,
            boxSizing: 'border-box',
            padding: '8px 10px',
            border: `1px solid ${BORDER}`,
            background: CARD,
            color: INK,
            fontFamily: sans,
            fontSize: FS.sm,
            fontWeight: 800,
            cursor: disabled ? 'not-allowed' : 'text',
            opacity: disabled ? 0.6 : 1,
          }}
        />
      </label>
      <select
        value={sort}
        onChange={event => setSort(event.target.value)}
        aria-label={`Sort ${nounPlural}`}
        style={{
          minHeight: 44,
          border: `1px solid ${BORDER}`,
          background: CARD,
          color: INK,
          fontFamily: sans,
          fontSize: FS.sm,
          fontWeight: 850,
          padding: '8px 10px',
        }}
      >
        {sortOptions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
      {/* The single polite live region for list-load status: always mounted, its
          text transitions 'Loading <nouns>...' → 'N <qualifier> <noun(s)>'
          across first load, query change, and load-more. The list/detail
          skeletons stay aria-hidden so the load is announced exactly once. */}
      <div ref={countRef} tabIndex={-1} className="sf-readable-strip" role="status" aria-live="polite" style={{
        // The strip keeps its readable ground and hairline, square and flat (the look's laws; LOOK SITE 1, unit 3):
        // the shared class in index.css is read by the first paint and is not changed for this one caller.
        borderRadius: 0,
        boxShadow: 'none',
        gridColumn: '1 / -1',
        color: BODY,
        fontFamily: sans,
        fontSize: chromeFontSize(FS.xs, mobile),
        fontWeight: 850,
        justifySelf: 'start',
      }}>
        {/* ⛔ A FAILED READ HAS NO COUNT. `total` is zeroed when a query change
            fails (the rows it described are gone), and announcing "0 public
            settlements" into this polite region would tell the reader the
            gallery is EMPTY — the precise false claim this file's error work
            exists to remove, said in the one region a screen reader is
            listening to. Say nothing; the alert beside it says what happened. */}
        {countWords({ error, loading, total, noun, countQualifier })}
      </div>
      {/* "My Settlements" mode swaps to the owner-scoped feed, which the search
          field cannot filter — disable it and surface the cause next to the
          control so the disabled state reads as intentional, not broken. */}
      {disabled && (
        <div id="gallery-search-off" style={{
          gridColumn: '1 / -1',
          color: BODY,
          fontFamily: sans,
          fontSize: chromeFontSize(FS.xs, mobile),
          fontWeight: 750,
          justifySelf: 'start',
        }}>
          {searchOffWords()}
        </div>
      )}
    </div>
  );
}
