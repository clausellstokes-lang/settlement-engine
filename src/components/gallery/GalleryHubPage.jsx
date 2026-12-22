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
import { useEffect, useState, useCallback } from 'react';
import { GALLERY_HUBS, resolveHub } from '../../lib/galleryHubs.js';
import { fetchPublicGallery, toggleGalleryVote } from '../../lib/gallery.js';
import { setGalleryHubMeta } from '../../lib/seoDossier.js';
import { setViewStateNotFound, setViewStateTitle } from '../../lib/seo.js';
import { navigate } from '../../hooks/useRoute.js';
import { t } from '../../copy/index.js';
import { useStore } from '../../store/index.js';
import GalleryListCard from './GalleryListCard.jsx';
import Button from '../primitives/Button.jsx';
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
  const auth = useStore(s => s.auth);
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [voteBusyId, setVoteBusyId] = useState(null);
  const [notice, setNotice] = useState(null);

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

  useEffect(() => {
    if (!hub) return undefined;
    let ignore = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- page/hub fetch begins a new loading phase
    setLoading(true); setError(null);
    fetchPublicGallery({
      page,
      pageSize: PAGE_SIZE,
      // Hubs list EVERY matching public dossier, curated included.
      excludeCurated: false,
      sort: hub.query.sort || 'relevant',
      filters: hub.query.filters || {},
    })
      .then((r) => {
        if (ignore) return;
        setItems(current => page === 0 ? (r.items || []) : [...current, ...(r.items || [])]);
        setTotal(Number(r.total) || 0);
        setHasMore(!!r.hasMore);
      })
      // The hub's own house line, never the backend's words (P10/P11). This arm
      // only became REACHABLE when the list fetchers stopped swallowing their RPC
      // errors (src/lib/gallery.js, the list-fetch failure contract); until then
      // a failed hub read looked like an empty collection, and `e?.message` would
      // now have put a raw PostgREST/transport string on a crawlable page.
      .catch((e) => {
        console.error('[gallery] hub list fetch failed', e);
        if (!ignore) setError(t('errors.galleryLoadFail'));
      })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [hub, page]);

  const openDossier = useCallback((slug) => {
    if (slug) navigate('gallery', { params: { slug } });
  }, []);

  const voteOn = useCallback(async (item) => {
    if (!auth?.user) { setAuthModalOpen?.(true); return; } // the press opens the sign-in itself (the second pass, row 1047)
    if (!item?.id || voteBusyId) return;
    setVoteBusyId(item.id); setNotice(null);
    try {
      const result = await toggleGalleryVote(item.id);
      setItems(current => current.map(row => row.id === item.id ? { ...row, netVotes: result.netVotes, voted: result.voted } : row));
    } catch (err) {
      setNotice(t('errors.voteSaveFail'));
    } finally {
      setVoteBusyId(null);
    }
  }, [auth?.user, setAuthModalOpen, voteBusyId]);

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

        {/* Persistent polite region (SB5): the node stays MOUNTED so a notice is a
            text CHANGE inside an existing live region — a role=status inserted
            together with its text is announced inconsistently across screen
            readers. sr-only while idle; the notice when set. */}
        <div role="status" aria-live="polite" className={notice ? 'sg-notice' : 'sr-only'}>
          {notice || ''}
        </div>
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
                />
              ))}
            </ul>
          )}
          {hasMore && (
            <p className="gx-more">
              <Button variant="secondary" size="md" onClick={() => setPage(p => p + 1)} busy={loading}>
                {loading ? 'Loading settlements…' : 'Load more'}
              </Button>
            </p>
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
