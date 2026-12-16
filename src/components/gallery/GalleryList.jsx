import { useRef, useState } from 'react';

import { t } from '../../copy/index.js';
import { isGuidanceDismissed, markGuidanceDismissed } from '../../lib/guidance.js';
import Button from '../primitives/Button.jsx';
import { activeFilterCount } from './galleryUtils.js';
import GalleryListCard from './GalleryListCard.jsx';
import GallerySidebar, { appliedValues } from './GallerySidebar.jsx';
import { GalleryCountLine, GalleryFindFields } from './GalleryTopbar.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';

/**
 * The Gallery's list (`/gallery`, the Settlements tab), in the site grammar: it stands inside GalleryPage's `.sg`
 * sheet, under the head and the view switch. Search and sort first (the keyboard reaches the search box before any
 * filter), then the filters (a left column at a desk, one fold on a phone, 900 px and under, as the accepted sample
 * draws it), then the results: the count line, the notices, the cards, Load more.
 *
 * Every state is today's, set by the grammar's notice (device 13): an action's error or notice (their roles kept),
 * the list's error with "Try again" beside it, the empty gallery (the invitation, its dismiss control, "Forge your
 * own" on the plain face since the head holds the page's one gold action) and the filtered nothing ("Clear
 * filters"). The words are today's, every one.
 */

// The applied line's own button (device 9's `.sg-linkbtn`): the primitive as drawn, its face taken off by the
// caller's style (Button's documented override), the grammar's link ink and underline.
const LINK = { padding: 0, border: 0, '--sf-btn-bg': 'transparent', color: 'inherit', fontFamily: 'inherit', fontSize: 'inherit', textDecoration: 'underline' };

function StatusMessage({ tone = 'info', children }) {
  return (
    <div className="sg-notice" role={tone === 'danger' ? 'alert' : 'status'} aria-live={tone === 'danger' ? 'assertive' : 'polite'}>
      <p>{children}</p>
    </div>
  );
}

export default function GalleryList({
  items,
  total,
  hasMore,
  listLoading,
  listError,
  actionError,
  actionNotice,
  sort,
  setSort,
  search,
  setSearch,
  filters,
  voteBusyId,
  loadMore,
  onRetryList,
  openDossier,
  toggleArrayFilter,
  toggleBoolFilter,
  clearFilters,
  voteOn,
  onNavigate,
  isSignedIn,
}) {
  // A filtered-empty result (active facets or a search term) is a recoverable
  // dead-end; a never-published gallery is not. Drives the empty-state branch.
  const isFiltered = activeFilterCount(filters) > 0 || !!search.trim();
  // content-immersion-r2-3: the registered gallery_empty_invitation whisper —
  // the empty-gallery community-voice sentence is dismissible through the unified
  // sf:guidance store (the forge CTA below always stays).
  const [invited, setInvited] = useState(() => !isGuidanceDismissed('gallery_empty_invitation'));
  // Where focus goes when "Try again" unmounts itself (see the control below).
  const countRef = useRef(null);
  // The phone's one fold below 901 px (the sample's 900 px), the desk's column above it: one of the two is mounted.
  const folded = useIsMobile(901);
  const active = activeFilterCount(filters);
  const filterProps = { filters, onToggleArray: toggleArrayFilter, onToggleBool: toggleBoolFilter, isSignedIn };
  return (
    <>
      <div className="gx-find" role="search">
        <GalleryFindFields search={search} setSearch={setSearch} sort={sort} setSort={setSort} disabled={!!filters.mine} />
        {folded && <GallerySidebar form="phone" {...filterProps} />}
      </div>
      <div className="gx-browse">
        {!folded && <GallerySidebar form="side" {...filterProps} />}
        <div className="gx-results">
          {/* The applied line (RULED-1 G6): "Filters: <the applied values>", with "Clear all" as its own button in
              place of the filter box's "Clear" (it clears what that did: the filters, not the search or the sort).
              Its spoken name (the chair's ruling, SITE-PAGE GALLERY 5): at a desk the words it shows, nothing more;
              on a phone the name the base's phone sheet gave its clear control. */}
          {active > 0 && (
            <p className="sg-applied">
              <span>
                {'Filters: '}
                {appliedValues(filters).map((v, i) => (
                  <span key={v.key}>{i > 0 ? ', ' : ''}<span className={v.cased ? 'gx-cap' : undefined}>{v.label}</span></span>
                ))}
              </span>
              {/* It clears the filters and not the search or the sort, and says so (STRICT D, D56); its spoken name is the
                  word it prints at every width (D57). */}
              <Button variant="ghost" size="sm" onClick={clearFilters} style={LINK}>
                {t('gallery.clearFilters')}
              </Button>
            </p>
          )}
          <GalleryCountLine total={total} loading={listLoading} error={!!listError} countRef={countRef} />
          {actionError && <StatusMessage tone="danger">{actionError}</StatusMessage>}
          {actionNotice && <StatusMessage tone="success">{actionNotice}</StatusMessage>}
          {/* The house line, not the backend's. `listError` carries the raw
              PostgREST/network message; the hook consoles it for diagnosis and
              the reader gets the register's own sentence (P10/P11 — a reader is
              never shown a transport string they cannot act on).
              THE RETRY SITS BESIDE THE ALERT, NOT INSIDE IT: the alert element's
              whole text must stay the house sentence, or a screen reader
              announces "…Try again" as part of the message and the P10/P11
              guarantee — that the alert IS the house line and nothing else —
              stops being checkable. */}
          {listError && (
            <div className="sg-notice gx-notice-row">
              <p role="alert">{t('gallery.loadError')}</p>
              {/* ⛔ aria-disabled, NEVER the native `disabled` (which Button also
                  sets from `busy`): the browser blurs a control the instant it
                  becomes disabled, dropping focus to <body>. And this control
                  unmounts as soon as the retry clears `listError`, so there is
                  nothing left to restore focus to afterwards — the handler hands
                  it to the count line on the way out instead of letting a
                  keyboard reader fall back to the top of the document. */}
              {onRetryList && (
                <Button
                  variant="secondary"
                  size="sm"
                  aria-disabled={listLoading}
                  onClick={() => {
                    if (listLoading) return;
                    onRetryList();
                    countRef.current?.focus();
                  }}
                >
                  {t('gallery.retry')}
                </Button>
              )}
            </div>
          )}
          {/* First-paint loading: six placeholders in the listings' own places and form (the plate's ring standing empty,
              SITE-PAGE GALLERY 12), so the
              region reads as loading, not broken. The one polite live region is the
              count line, so these are aria-hidden: no double announcement. */}
          {listLoading && items.length === 0 && !listError && (
            <ul className="sg-cards" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i} className="gx-card gx-ph">
                  <figure className="sg-plate"><div className="sg-plate-ring"><div className="gx-ph-pic" /></div></figure>
                </li>
              ))}
            </ul>
          )}
          {!listLoading && items.length === 0 && !listError && (
            <div className="sg-notice">
              {/* Two dead-ends share this notice: a filtered query with no matches
                  offers a "clear filters" recovery; a genuinely empty gallery
                  offers the forge next-step. Branch both copy and action on the
                  filter state. */}
              {(isFiltered || invited) && (
                <div className="gx-notice-row">
                  <p>{isFiltered ? t('gallery.emptyFilteredBody') : t('gallery.emptyTitle')}</p>
                  {/* The dismiss prints its word (T-42 point 4 (c), ruled for this page at T-45 point 2 (d)): the
                      shortest plain word its spoken name begins with, in the applied line's quiet link form; the
                      spoken name unchanged by one letter. */}
                  {!isFiltered && (
                    <Button
                      variant="ghost" size="sm" style={LINK}
                      aria-label="Dismiss the gallery invitation"
                      title="Dismiss the gallery invitation"
                      onClick={() => { markGuidanceDismissed('gallery_empty_invitation'); setInvited(false); }}
                    >
                      Dismiss
                    </Button>
                  )}
                </div>
              )}
              {/* The unfiltered gallery offers no "Forge your own" (the owner's word of about 05:21 UTC on 2026-12-16, "Also remove
                  the forge your own in the gallery page"; GALLERY VISITOR 1, (45)(b)): the row stands only for "Clear filters". */}
              {isFiltered && (
                <p className="sg-actions">
                  <Button variant="secondary" onClick={() => { clearFilters(); setSearch(''); }}>
                    {t('gallery.showAll')}
                  </Button>
                </p>
              )}
            </div>
          )}
          {items.length > 0 && (
            <ul className="sg-cards">
              {items.map(item => (
                <GalleryListCard
                  key={item.slug}
                  item={item}
                  onOpen={openDossier}
                  onVote={voteOn}
                  voting={voteBusyId === item.id}
                />
              ))}
            </ul>
          )}
          {/* No line of its own while more listings load (STRICT D, D68): the count line, the one live region, and the
              button pressed both say it. */}
          {hasMore && (
            <p className="gx-more">
              <Button
                variant="secondary"
                onClick={loadMore}
                busy={listLoading}
                disabled={listLoading}
              >
                {listLoading ? 'Loading\u2026' : 'Load more'}
              </Button>
            </p>
          )}
        </div>
      </div>
    </>
  );
}
