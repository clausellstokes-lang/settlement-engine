/**
 * GalleryHubPage.jsx — a programmatic FACET HUB landing (GALLERY-2 phase 2).
 *
 * One component serves all 15 hubs (src/lib/galleryHubs.js): a crawlable
 * landing page listing the public dossiers matching one high-value facet —
 * terrain kinds, tiers, at-war. The listing is the ordinary
 * list_gallery_dossiers query with the hub's filters/sort LOCKED (curated
 * dossiers included — a hub is a browse surface, not the community feed).
 *
 * ANON-FIRST (the phase-1 finding carried forward): everything here renders
 * for a signed-out crawler/visitor — the caps bind ACTIONS (voting routes to a
 * sign-in notice), never rendering. The head is upgraded client-side
 * (setGalleryHubMeta); the canonical was already stamped by applyDocumentHead
 * via viewToPath's hub branch. The body remains client-rendered — the standing
 * open crawlability item (phase-1), unchanged by this wave.
 *
 * The footer cross-links every sibling hub — the crawl mesh that lets an
 * indexer walk the whole hub set from any entry point.
 *
 * THE FORM (SITE-PAGE GALLERY 10; the site roadmap's row Take out 2; the accepted form, the seventeenth chair's
 * gallery STATE, section HUBS): the Gallery list's sheet in the site grammar (GalleryPage's sheets) without the
 * search, the switch and the folds. One plain link back above the title; the grammar's head (the title, the blurb as
 * the line under it), the count; each listing drawn by the list's own card in the list's columns; "More collections"
 * a rubric head over a ruled list of links; the loading, failed and empty lines in the notice's form, their words
 * unchanged. The fetch, the vote's handler and the routes are as they were. Tests:
 * tests/design/galleryHubForm.test.jsx.
 *
 * AN UNKNOWN COLLECTION (NOT FOUND 1, unit (n2); the owner's word of 2026-12-16): the site's page not found
 * (components/NotFoundPage.jsx), its one gold button "Browse the Gallery" to /gallery, and its head (the title,
 * robots noindex, no canonical) as the page not found's.
 */
import { useEffect, useState, useCallback, useRef } from 'react';
import { GALLERY_HUBS, resolveHub } from '../../lib/galleryHubs.js';
import { fetchPublicGallery } from '../../lib/gallery.js';
import { setGalleryHubMeta } from '../../lib/seoDossier.js';
import { setViewStateNotFound, setViewStateTitle } from '../../lib/seo.js';
import useLibraryPlace from '../../hooks/useLibraryPlace.js';
import { navigate } from '../../hooks/useRoute.js';
import { t } from '../../copy/index.js';
import { useGalleryCardVote } from '../../hooks/useGalleryCardVote.js';
import GalleryListCard from './GalleryListCard.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import NotFoundPage from '../NotFoundPage.jsx';
import { orderByName } from '../../design/organic/lookOrder.js';

// "More collections" as drawn: the sizes in their steps, then the lands A to Z, then any other (LISTS 133); the table does not move.
const HUBS_DRAWN = [
  ...GALLERY_HUBS.filter(h => h.query.filters?.tier),
  ...orderByName(GALLERY_HUBS.filter(h => h.query.filters?.terrain), h => h.link),
  ...GALLERY_HUBS.filter(h => !h.query.filters?.tier && !h.query.filters?.terrain),
];

const PAGE_SIZE = 24;

export default function GalleryHubPage({ routeHub }) {
  const hub = resolveHub(routeHub);
  // A client-side sibling-hub navigation reuses GalleryHubPage. Key the actual
  // listing owner by hub identity so page/items from one collection can never
  // be appended to another collection before an effect-driven reset lands.
  return <GalleryHubContent key={hub?.id || 'unknown'} hub={hub} />;
}

// The link back and the mesh's links: real hrefs for crawlers, SPA navigation for readers.
function backToGallery(event) {
  event.preventDefault();
  navigate('gallery');
}

function GalleryHubContent({ hub }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [nextPage, setNextPage] = useState(0);
  const busy = useRef(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [moreFailed, setMoreFailed] = useState(false);

  // The tab takes the collection's heading, through the head's one writer (lib/seo.js), so the route's title never writes over it.
  useEffect(() => {
    if (!hub) return undefined;
    setGalleryHubMeta(hub);
    setViewStateTitle('gallery', hub.title); // the collection's own name stays the tab's (NEW WORDS 2, row 70)
    return () => setViewStateTitle('gallery', null);
  }, [hub]);

  // An unknown collection's head says what the page not found's says while it shows (lib/seo.js, the head's one
  // writer; the chair's X-18 point 1 (g)): its title, robots noindex, no canonical. Both given back when it goes.
  useEffect(() => {
    if (hub) return undefined;
    setViewStateTitle('gallery', t('notFound.title'));
    setViewStateNotFound('gallery', true);
    return () => { setViewStateTitle('gallery', null); setViewStateNotFound('gallery', false); };
  }, [hub]);

  // A page is counted as read only once it came, so a press after a failure asks again for the page that failed.
  const load = useCallback(async (page) => {
    if (!hub || busy.current) return;
    busy.current = true;
    setLoading(true); setError(null); setMoreFailed(false);
    try {
      const r = await fetchPublicGallery({
        page,
        pageSize: PAGE_SIZE,
        // Hubs list EVERY matching public dossier, curated included.
        excludeCurated: false,
        sort: hub.query.sort || 'relevant',
        filters: hub.query.filters || {},
      });
      setItems(current => page === 0 ? (r.items || []) : [...current, ...(r.items || [])]);
      setTotal(Number(r.total) || 0);
      setHasMore(!!r.hasMore);
      setNextPage(page + 1);
    } catch (e) {
      // The hub's own house lines, never the backend's words (P10/P11): the first page's at the head, a next page's at the foot.
      console.error('[gallery] hub list fetch failed', e);
      if (page > 0) setMoreFailed(true); else setError(t('errors.galleryLoadFail'));
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [hub]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the first page's fetch begins the loading phase
  useEffect(() => { void load(0); }, [load]);

  useLibraryPlace(items.length > 0, true);
  const openDossier = useCallback((slug) => {
    if (slug) navigate('gallery', { params: { slug } });
  }, []);

  const { voteOn, busyId: voteBusyId, failedId: voteFailedId } = useGalleryCardVote(setItems);

  if (!hub) {
    // Unknown hub value (a mistyped URL): the site's page not found, its door the Gallery (NOT FOUND 1, unit (n2)).
    return <NotFoundPage action={t('notFound.toGallery')} to="/gallery" />;
  }

  return (
    <div className="sg">
      <div className="sg-sheet">
        <p className="gx-back">
          <a href="/gallery" onClick={backToGallery}>{t('gallery.backToList')}</a>
        </p>
        <header className="sg-head">
          <h1>{hub.title}</h1>
          <p className="sg-deck">{hub.blurb}</p>
        </header>
        {total > 0 && (
          <p className="gx-count">{total} settlement{total === 1 ? '' : 's'}</p>
        )}

        {loading && items.length === 0 && <div className="sg-notice"><p>Loading settlements…</p></div>}
        {error && <div className="sg-notice"><p role="alert">{error}</p></div>}
        {!loading && !error && items.length === 0 && (
          <div className="sg-notice"><p>No settlements here yet.</p></div>
        )}

        {/* Mounted only when it holds something, so an empty hub's notice meets the rule below and its own hairline
            stands for it (the grammar's `.sg-notice + .sg-rule`). */}
        {(items.length > 0 || hasMore) && (
        <div className="gx-results">
          {items.length > 0 && (
            <ul className="sg-cards">
              {items.map(item => (
                <GalleryListCard
                  key={item.id}
                  item={item}
                  onOpen={openDossier}
                  onVote={voteOn}
                  voting={voteBusyId === item.id}
                  voteFailed={voteFailedId === item.id}
                />
              ))}
            </ul>
          )}
          {hasMore && (
            <div className="gx-more">
              <ActionLine words="Show more" onClick={() => load(nextPage)} disabled={loading} />
              {moreFailed && <p role="alert" className="gx-fail">{t('errors.galleryMoreFail')}</p>}
            </div>
          )}
        </div>
        )}

        {/* The crawl mesh: every sibling hub, so an indexer (or reader) can walk
            the whole hub set from any entry point. */}
        <hr className="sg-rule" />
        <nav aria-label="More collections">
          <div className="sg-roll-group">More collections</div>
          <ul className="sg-roll">
            {HUBS_DRAWN.filter(h => h.id !== hub.id).map(h => (
              <li key={h.id}>
                <a
                  href={h.path}
                  onClick={(event) => {
                    // Real hrefs for crawlers; SPA navigation for readers.
                    event.preventDefault();
                    const [, facet, value] = h.path.split('/').slice(1); // ['gallery', facet, value?]
                    navigate('gallery', { params: { hub: { facet, ...(value ? { value } : {}) } } });
                  }}
                >
                  {/* The value alone ("Town", not "Towns"; "Plains", the tick's word): the chair's ruling of P2, SITE-PAGE GALLERY 9;
                      the named collections and each hub's own title unchanged. */}
                  {h.link}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
