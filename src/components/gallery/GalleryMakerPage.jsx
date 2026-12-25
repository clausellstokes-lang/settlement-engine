/**
 * GalleryMakerPage.jsx: A PERSON'S SETTLEMENTS BY THEIR PUBLIC NAME (MAKERS 1, (c); the owner's order of about 18:10 UTC on
 * 2026-12-21). `/gallery/by/<public name>`, in the exact form of a Gallery collection (GalleryHubPage.jsx): one link back
 * above the title, the title "Settlements by {name}" with the name in its stored form, the count, the list's own cards, the
 * loading, failed and empty lines in their existing words, and "Show more" as the list pages (migration 231's read, 20 a
 * page by a keyset). Under the title, where the person can be written to by this name (263) and the page is not one's own,
 * "Write a message": the account's writing page with the name filled in.
 *
 * A name that is not the public name of an active account (or breaks the public name's rule, never sent) is the site's page
 * not found, exactly as an unknown collection is. A person who has not chosen to be shown has the title and the empty line,
 * never a card. The head: robots noindex and no canonical (the head's one writer, lib/seo.js); no site map lists the page.
 * Loaded lazily by GalleryPage. Tests: tests/design/galleryMakerPage.test.jsx.
 */
import { useEffect, useState, useCallback, useRef } from 'react';
import { fetchByMaker, BY_MAKER_PAGE } from '../../lib/galleryByMaker.js';
import { setViewStateNotFound, setViewStateTitle } from '../../lib/seo.js';
import useLibraryPlace from '../../hooks/useLibraryPlace.js';
import { navigate, navigatePath } from '../../hooks/useRoute.js';
import { useStore } from '../../store/index.js';
import { t } from '../../copy/index.js';
import { MAIL_WORDS } from '../../copy/privateMessages.js';
import { INTENTS, clearPending, readPending, setPending } from '../../lib/authIntents.js';
import { readOwnPublicName } from '../../lib/publicName.js';
import { writeToPath } from '../../lib/routes.js';
import { useGalleryCardVote } from '../../hooks/useGalleryCardVote.js';
import GalleryListCard from './GalleryListCard.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import NotFoundPage from '../NotFoundPage.jsx';

export default function GalleryMakerPage({ routeMaker }) {
  // A move from one person's page to another's starts a fresh list (as a collection's page does).
  return <GalleryMakerContent key={routeMaker || ''} routeMaker={routeMaker} />;
}

function backToGallery(event) {
  event.preventDefault();
  navigate('gallery');
}

/** "Write a message" to the person of this page. Signed out it asks to sign in, as the Gallery's other actions do, and the writing page follows. */
function WriteToPerson({ name }) {
  const userId = useStore((s) => s.auth?.user?.id);
  const waiting = useStore((s) => s.auth?.loading === true);
  const asksToSignIn = useStore((s) => s.authModalOpen);
  const setAuthModalOpen = useStore((s) => s.setAuthModalOpen);
  const [own, setOwn] = useState(/** @type {{ of: string, name: string|null }|null} */ (null));
  useEffect(() => {
    if (!userId) return undefined;
    let live = true;
    readOwnPublicName(userId).then((mine) => { if (live) setOwn({ of: userId, name: mine }); });
    return () => { live = false; };
  }, [userId]);
  // the sign-in closed with nobody signed in: what was to follow it is let go
  const asked = useRef(false);
  useEffect(() => {
    if (asksToSignIn || !asked.current) return;
    asked.current = false;
    if (!userId && readPending()?.type === INTENTS.WRITE_MESSAGE) clearPending();
  }, [asksToSignIn, userId]);

  if (waiting || (userId && (own?.of !== userId || own.name?.toLowerCase() === name.toLowerCase()))) return null;
  const write = (event) => {
    event.preventDefault();
    if (userId) { navigatePath(writeToPath(name)); return; }
    // a settlement that waits to be saved at the sign-in is never written over
    if (readPending()?.type !== INTENTS.SAVE_SETTLEMENT) setPending(INTENTS.WRITE_MESSAGE, { name });
    asked.current = true;
    setAuthModalOpen?.(true);
  };
  return <p className="gx-write"><a href={writeToPath(name)} onClick={write}>{MAIL_WORDS.write}</a></p>;
}

function GalleryMakerContent({ routeMaker }) {
  const [name, setName] = useState(null);
  const [takesMessages, setTakesMessages] = useState(false);
  const [missing, setMissing] = useState(false);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [moreFailed, setMoreFailed] = useState(false);
  const busy = useRef(false);

  const load = useCallback(async (last) => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true); setError(null); setMoreFailed(false);
    try {
      const r = await fetchByMaker(routeMaker, last);
      if (!r.found) { setMissing(true); return; }
      setName(r.name);
      setTakesMessages(r.takesMessages);
      setTotal(r.count);
      setItems(current => {
        if (!last) return r.items;
        const seen = new Set(current.map(tile => tile.slug));
        return [...current, ...r.items.filter(tile => !seen.has(tile.slug))];
      });
      setHasMore(r.items.length >= BY_MAKER_PAGE);
    } catch (e) {
      console.error('[gallery] maker list fetch failed', e);
      if (last) setMoreFailed(true); else setError(t('errors.galleryLoadFail'));
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [routeMaker]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the first page's fetch begins the loading phase
  useEffect(() => { load(null); }, [load]);

  // The head: robots noindex and no canonical while the page shows (as the page not found's head says), and its title.
  useEffect(() => {
    setViewStateNotFound('gallery', true);
    return () => { setViewStateNotFound('gallery', false); };
  }, []);
  useEffect(() => {
    const title = missing ? t('notFound.title') : (name ? `Settlements by ${name}` : null);
    setViewStateTitle('gallery', title);
    return () => { setViewStateTitle('gallery', null); };
  }, [missing, name]);

  useLibraryPlace(items.length > 0, true);
  const openDossier = useCallback((slug) => {
    if (slug) navigate('gallery', { params: { slug } });
  }, []);

  const { voteOn, busyId: voteBusyId, failedId: voteFailedId } = useGalleryCardVote(setItems);

  if (missing) {
    return <NotFoundPage action={t('notFound.toGallery')} to="/gallery" />;
  }

  return (
    <div className="sg">
      <div className="sg-sheet">
        <p className="gx-back">
          <a href="/gallery" onClick={backToGallery}>{t('gallery.backToList')}</a>
        </p>
        {name && (
          <header className="sg-head">
            <h1>Settlements by {name}</h1>
            {takesMessages && <WriteToPerson name={name} />}
          </header>
        )}
        {total > 0 && (
          <p className="gx-count">{total} settlement{total === 1 ? '' : 's'}</p>
        )}

        {loading && items.length === 0 && <div className="sg-notice"><p>Loading settlements…</p></div>}
        {error && <div className="sg-notice"><p role="alert">{error}</p></div>}
        {!loading && !error && name && items.length === 0 && (
          <div className="sg-notice"><p>No settlements here yet.</p></div>
        )}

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
              <ActionLine words="Show more" onClick={() => load(items.at(-1))} disabled={loading} />
              {moreFailed && <p role="alert" className="gx-fail">{t('errors.galleryMoreFail')}</p>}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
