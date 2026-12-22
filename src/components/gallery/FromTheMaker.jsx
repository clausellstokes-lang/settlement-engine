/**
 * FromTheMaker.jsx: "FROM THE MAKER"'S CARDS, PAGED (GALLERY VISITOR 1; the owner's words of about 09:11 UTC on 2026-12-16; the
 * chair's rulings of 09:25 and 11:34 UTC). The maker's other listed settlements, most liked and viewed first, drawn as the
 * Gallery's own cards (no maker's name). The first page comes with the dossier; the next is asked for as the reader nears the
 * end of the list, and a "Show more" line stays at its end for a keyboard and in case loading stalls. Nothing scrolls inside a
 * window: the page itself grows.
 */
import React from 'react';
import GalleryListCard from './GalleryListCard.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import { t } from '../../copy/index.js';
import { useStore } from '../../store/index.js';
import { useGalleryCardVote } from '../../hooks/useGalleryCardVote.js';
import { fetchFromMakerAfter, FROM_MAKER_PAGE } from '../../lib/galleryFromMaker.js';

/** @param {{ slug: string, first: any[], onOpen?: (slug: string) => void }} props */
export default function FromTheMaker({ slug, first, onOpen }) {
  const [items, setItems] = React.useState(first);
  const [more, setMore] = React.useState(first.length >= FROM_MAKER_PAGE);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const setAuthModalOpen = useStore((s) => s.setAuthModalOpen);
  const signIn = React.useCallback(() => setAuthModalOpen?.(true), [setAuthModalOpen]);
  const { voteOn, busyId, failedId } = useGalleryCardVote(setItems, signIn);
  const busyRef = React.useRef(false);
  const end = React.useRef(null);
  const loadMore = React.useCallback(async () => {
    if (busyRef.current || !more) return;
    busyRef.current = true; setBusy(true); setFailed(false);
    const next = await fetchFromMakerAfter(slug, items.at(-1));
    if (Array.isArray(next)) {
      setItems((cur) => { const seen = new Set(cur.map((row) => row.slug)); return [...cur, ...next.filter((row) => row?.slug && !seen.has(row.slug))]; });
      setMore(next.length >= FROM_MAKER_PAGE);
    } else setFailed(true);
    busyRef.current = false; setBusy(false);
  }, [slug, items, more]);
  // the next page as the reader nears the list's end
  React.useEffect(() => {
    const el = end.current;
    if (!el || !more || typeof IntersectionObserver === 'undefined') return undefined;
    const seen = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) loadMore(); }, { rootMargin: '600px 0px' });
    seen.observe(el);
    return () => seen.disconnect();
  }, [loadMore, more]);
  return (
    <>
      <div className="sg gv-cards">
        <ul className="sg-cards">
          {items.map((item) => <GalleryListCard key={item.slug} item={item} onOpen={onOpen} onVote={voteOn}
            voting={busyId === item.id} voteFailed={failedId === item.id} />)}
        </ul>
      </div>
      {more && (
        <div className="gv-more">
          <ActionLine words="Show more" onClick={loadMore} disabled={busy} />
          {failed && <p role="alert" className="gv-fail">{t('errors.galleryMoreFail')}</p>}
        </div>
      )}
      <div ref={end} aria-hidden="true" />
    </>
  );
}
