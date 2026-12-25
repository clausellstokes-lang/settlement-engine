import { useCallback, useEffect, useMemo, useRef, useState } from 'react'; import { sendReason } from '../lib/usageReasons.js'; import { usedTool, endedAction } from '../lib/usage.js';

import {
  fetchPublicDossier,
  fetchPartyLinkDossier,
  fetchPublicGallery,
  fetchMyGallery,
  fetchMyUnlistedDossiers,
  fetchFeaturedGallery,
  fetchUnlistedCampaign,
  reportGalleryDossier,
  toggleGalleryVote,
  toggleGalleryReaction,
} from '../lib/gallery.js';
import { navigate } from './useRoute.js';
import { tellBroken } from '../lib/brokenDossier.js';
import { useStore } from '../store/index.js';
import { wholeListKey } from '../components/gallery/galleryUtils.js';
import { useEnsureSavedSettlementsLoaded } from './useOwnerScopedSaves.js';
import usePartyLiveRefresh from './usePartyLiveRefresh.js';
import { t } from '../copy/index.js';
import { DOOR, doorClosed } from '../lib/underDevelopment.js';

// A SETTLEMENT THAT DOES NOT OPEN (GALLERY VISITOR 1, (55); the twenty-first chair's order of 12:21 UTC on 2026-12-16): one page on
// every road, never a word taken from an error: a miss and a refusal in the same words, a read that failed or never ended in its own. While both share doors are closed, that state's own line stands for it.
export const NOT_AVAILABLE = 'This settlement is not available.';
// (56): the page's title on every road on which a settlement does not open (the chair's order of 12:38 UTC on 2026-12-16)
export const NOT_OPEN_TITLE = 'This settlement is unavailable';
/** The title where the read itself failed or came too late: never told as a settlement that is not there, and no line about its maker. */
export const READ_FAILED_TITLE = 'This settlement did not open';
/** Under that title: the likeliest reasons, which send the reader to its maker; with the doors open it stands alone. */
export const NOT_OPEN_WHY = 'Its maker may have stopped sharing it or made a new link.';
export const SHARE_LINK_NOT_AVAILABLE = `${NOT_OPEN_WHY} Shared maps and campaigns are under development.`;
/** The same line once shared maps and campaigns open: its first sentence stays, the second goes (NEW WORDS 4, row 264). */
export const SHARE_ENDED = NOT_OPEN_WHY;
/** The longest a settlement's open is waited for before it is the same as any other that does not open. */
export const OPEN_WAIT_MS = 20000;
const notOpenLine = () => (doorClosed(DOOR.SHARE_MAPS) && doorClosed(DOOR.SHARE_CAMPAIGN) ? SHARE_LINK_NOT_AVAILABLE : SHARE_ENDED);
/** A read that settles within OPEN_WAIT_MS or is refused. */
const waited = (promise) => {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error('the open waited too long'), { code: 'open_waited' })), OPEN_WAIT_MS); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
};

/** LIVE: the players' page's notice after it took the game master's change in place. */
export const LIVE_UPDATED_NOTICE = 'Updated just now.';
const LIVE_NOTICE_MS = 8000;

export const EMPTY_GALLERY_FILTERS = Object.freeze({
  tier: [],
  terrain: [],
  magicLevel: [],
  // Bounded-vocab facets the server list RPC actually honors (migration 063).
  // governmentType/stability were dropped: the engine writes free-text values no
  // sidebar vocabulary can match, and the RPC never filtered on them.
  culture: [],
  prosperity: [],
  hasImage: false,
  hasComments: false,
  curatedOnly: false,
  // V-13 — "Featured only": the admin-featured hero set (hidden-until-occupied:
  // when nothing is featured, the feed is simply empty). Swaps to
  // list_featured_dossiers.
  featuredOnly: false,
  // Owner import opt-in + patron-deity presence facets (migrations 047/063).
  importable: false,
  hasDeity: false,
  // §5 — "My Settlements": client-only filter that swaps the feed for the
  // owner-scoped list_my_gallery_dossiers RPC (ignored by the public feed's
  // server-side filter normalizer, which allowlists keys).
  mine: false,
  // V-20 — "My Unlisted": the PRIVATE/UNLISTED filter (owner amendment). Swaps
  // the feed for list_my_unlisted_dossiers — the ONLY listing path that ever
  // surfaces the owner's unlisted rows (every other listing excludes them).
  unlistedMine: false,
});

const PAGE_SIZE = 24;

// THE OWNER'S REDIRECT (the owner's word, 2026-11-09, SW-B7 row (f)): "If the DM is
// logged in that owns the settlement they simply go the the normal library view of
// it." A party link the signed-in viewer owns never renders the players' page.
// Ownership is the server's word first (get_unlisted_dossier's is_owner, migration
// 209), the viewer's saves matched by id as the fallback — never by slug (a party
// link carries the unlisted slug, which no save's public_slug ever matches). The
// public listing page is not redirected: it carries the owner's listing editor.
function ownsPartyLink(dossier, userId, saves) {
  if (!userId || !dossier?.unlisted) return false;
  if (dossier.isOwner === true) return true;
  return dossier.id != null && (saves || []).some(sv => sv?.id != null && String(sv.id) === String(dossier.id));
}

function routeOwnerToLibrary(dossier) {
  navigate('settlements', { params: { id: String(dossier.id) }, replace: true });
}

export function useGalleryPageState(routeSlug = null) {
  const auth = useStore(s => s.auth);
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  useEnsureSavedSettlementsLoaded(auth?.user?.id);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);
  // A next page that failed: told at the list's foot, beside "Show more"; the pages already read stand.
  const [moreFailed, setMoreFailed] = useState(false);
  const [sort, setSort] = useState('relevant');
  const [search, setSearch] = useState(() => wordsInHash()); useWordsReadOnce(); // the words the site's search hands on (lib/searchHash.js), else none
  // `search` mirrors the input for immediate display; `debouncedSearch` is what
  // the fetch query keys on, so typing a word fires one request rather than one
  // per character. Clearing to empty propagates immediately (see effect below).
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [filters, setFilters] = useState(() => ({ ...EMPTY_GALLERY_FILTERS }));
  const [activeSlug, setActiveSlug] = useState(routeSlug || null);
  const [dossier, setDossier] = useState(null);
  const [dossierLoading, setDossierLoading] = useState(() => !!routeSlug);
  const [dossierError, setDossierError] = useState(null);
  // V-25b — an unlisted party link may resolve to a CAMPAIGN (map_with_campaign)
  // rather than a settlement dossier; when it does, the detail area renders the
  // read-only player face instead of the settlement not-found note.
  const [unlistedCampaign, setUnlistedCampaign] = useState(null);
  const [voteBusyId, setVoteBusyId] = useState(null);
  // The card whose like failed: the line stands under it.
  const [voteFailedId, setVoteFailedId] = useState(null);
  // Reactions (GALLERY-2 phase 2) — busy key is `${id}:${reactionKey}` so one
  // in-flight chip never locks the other five.
  const [reactionBusyKey, setReactionBusyKey] = useState(null);
  const [reportBusyId, setReportBusyId] = useState(null);
  const [importBusyId, setImportBusyId] = useState(null);
  const [importedSlugs, setImportedSlugs] = useState(() => new Set());
  const [actionError, setActionError] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);
  // Which press the line belongs to on a settlement's page ('like', 'pick', 'report', 'import'), so it stands beside it.
  const [actionAt, setActionAt] = useState(null);

  // Debounce search → query propagation so a fetch fires once typing settles,
  // not on every keystroke. An empty search (clear / backspace-to-empty) skips
  // the delay so resetting the feed feels instant.
  useEffect(() => {
     
    if (search === '') { setDebouncedSearch(''); return undefined; }
    const id = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(id);
  }, [search]);

  const galleryQuery = useMemo(
    () => ({ sort, search: debouncedSearch, filters }),
    [sort, debouncedSearch, filters],
  );

  // Generation token: bumped on every query change so an in-flight loadMore
  // (which isn't bound to this effect's lifecycle) can detect a stale query and
  // bail instead of appending stale-query pages onto a fresh result set.
  const queryGenRef = useRef(0);

  // THE ONE LIST LOADER, shared by the query effect and the reader's "Try again"
  // so the two can never drift apart. Every call takes the next generation
  // token: a superseded call may still settle, but it may not write.
  const loadList = useCallback(function load(query, quietly = false) {
    const gen = ++queryGenRef.current;
    // ⛔ CLEAR THE ERROR ON ENTRY, or a repeat failure is SILENT. `role="alert"`
    // announces when the node is inserted or its text changes; a second identical
    // failure re-renders the same node with the same sentence, so a reader using
    // a screen reader hears nothing at all and the page looks frozen. Dropping
    // the line for the duration of the attempt makes the next failure a fresh
    // insertion, and it is also the truth: nothing has failed yet.
    setListError(null);
    setMoreFailed(false);
    if (!quietly) setListLoading(true); // show the spinner immediately on a query change
    // Owner/featured lists each return their whole set at once (no pagination).
    const whole = wholeListKey(query.filters);
    const oneShot = !!whole;
    let run;
    if (whole === 'unlistedMine') run = fetchMyUnlistedDossiers().then(list => ({ items: list, hasMore: false, total: list.length }));
    else if (whole === 'featuredOnly') run = fetchFeaturedGallery().then(list => ({ items: list, hasMore: false, total: list.length }));
    else if (whole === 'mine') run = fetchMyGallery();
    else run = fetchPublicGallery({ page: 0, pageSize: PAGE_SIZE, excludeCurated: false, ...query });
    return run
      .then(res => {
        if (queryGenRef.current !== gen) return;
        setItems(res.items);
        setTotal(res.total ?? res.items.length);
        setHasMore(oneShot ? false : res.hasMore);
        setPage(0);
        setListError(null);
        // The first search did not wait for the words that belong to the typed ones: asked again with them, while the same words stand.
        void /** @type {{ later?: Promise<boolean> }} */ (res).later?.then((there) => { if (there && queryGenRef.current === gen) void load(query, true); });
      })
      .catch(err => {
        // The RAW backend message is a DIAGNOSTIC, never reader copy (P10/P11):
        // it went straight onto the page as "Could not load the gallery: <PGRST…>".
        // The console gets the whole error; `listError` stays truthy so the list
        // can branch, and GalleryList renders the house line (gallery.loadError).
        console.error('[gallery] list fetch failed', err);
        if (queryGenRef.current !== gen || quietly) return; // the answer that stands is true still
        setListError(err?.message || String(err));
        // ⛔ AND THE PREVIOUS QUERY'S RESULT GOES WITH IT. Those tiles and that
        // count answer a question the reader is no longer asking: left standing
        // under the error line they read as a successful result for the NEW
        // query — a filter that was never applied, a search that never ran. A
        // failed load has no rows; the error is the whole state. (A failed
        // loadMore is the opposite case — see the note in loadMore below.)
        setItems([]);
        setTotal(0);
        setHasMore(false);
        setPage(0);
      })
      .finally(() => {
        if (queryGenRef.current === gen) setListLoading(false);
      });
  }, []);

  useEffect(() => {
    void loadList(galleryQuery);
    // Cleanup bumps the token, and THAT is what retires an in-flight load on a
    // query change or an unmount: a superseded promise finds `gen` behind the
    // current one and writes nothing. It replaces the old local `cancelled`
    // flag and covers loadMore's snapshot by the same rule.
    return () => { queryGenRef.current += 1; };
  }, [galleryQuery, loadList]);

  // The slug whose dossier is currently open or in-flight. The route-sync
  // effect reads this to avoid re-fetching a dossier openDossier just opened:
  // a card click calls openDossier (one fetch) AND navigate(), and that navigate
  // bumps routeSlug → re-runs the effect, which would otherwise fire a second
  // identical fetch. Kept in a ref so it's current synchronously, without
  // re-triggering the effect.
  const openSlugRef = useRef(null);
  // Every open owns a generation. A superseded request may settle, reject, or
  // run its finally block, but none may write over the newer detail view.
  const dossierRequestGenRef = useRef(0);

  const openDossier = useCallback(async (slug, options = {}) => {
    if (!slug) return;
    const requestGen = ++dossierRequestGenRef.current;
    if (openSlugRef.current !== slug) usedTool('gallery', 'open'); openSlugRef.current = slug;
    setActiveSlug(slug);
    setDossierLoading(true);
    setDossierError(null);
    setUnlistedCampaign(null);
    setActionError(null);
    setActionNotice(null);
    if (!options.replace) navigate('gallery', { params: { slug } });
    try {
      const next = await waited(fetchPublicDossier(slug, { throwOnError: true }));
      if (dossierRequestGenRef.current !== requestGen) return;
      // V-25b — a settlement miss may be an unlisted CAMPAIGN party link. Resolve it
      // to its read-only player face before declaring the slug unavailable.
      if (!next) {
        // THE DOORS (lib/underDevelopment.js): while BOTH share doors are closed the page asks the
        // server for nothing of a share; it cannot tell a map's link from a campaign's, nor a
        // share's link from a settlement's that is gone, so it says so conditionally (the chair's
        // N-136 point 2 (d)). While either is open the share is asked for, as before.
        if (doorClosed(DOOR.SHARE_MAPS) && doorClosed(DOOR.SHARE_CAMPAIGN)) {
          setDossier(null);
          setDossierError(notOpenLine());
          return;
        }
        const campaign = await waited(fetchUnlistedCampaign(slug));
        if (dossierRequestGenRef.current !== requestGen) return;
        // THE DOOR (lib/underDevelopment.js): while share campaign is closed, nothing of the
        // answer is kept but the fact that the address is a campaign.
        if (campaign) { setUnlistedCampaign(doorClosed(DOOR.SHARE_CAMPAIGN) ? true : campaign); setDossier(null); }
        else { setDossier(null); setDossierError(notOpenLine()); }
      } else if (ownsPartyLink(next, useStore.getState().auth?.user?.id, useStore.getState().savedSettlements)) {
        setDossier(null);
        routeOwnerToLibrary(next);
      } else {
        const { beside, ...rest } = next;
        const page = beside ? rest : next; // the players' page has nothing beside it: its own copy stands, which a re-read is held against
        setDossier(page);
        // what stands beside the settlement comes when it comes; a like or a reaction pressed meanwhile is newer than the answer on its way
        for (const fact of beside || []) {
          void fact.then((/** @type {Record<string, any>} */ said) => {
            if (dossierRequestGenRef.current !== requestGen) return;
            setDossier((shown) => (shown && shown.id === page.id && Object.keys(said).every((key) => shown[key] === page[key]) ? { ...shown, ...said } : shown));
          });
        }
      }
    } catch (err) {
      if (dossierRequestGenRef.current !== requestGen) return; // the reader is elsewhere: nothing is said of it, and nothing told
      if (globalThis.navigator?.onLine !== false) tellBroken('open.shared', err, null);
      // (55): never a word taken from the error; a read that failed or came too late says that it did not open
      console.error('[gallery] a settlement did not open', err);
      setDossierError(READ_FAILED_TITLE);
      setDossier(null);
    } finally {
      if (dossierRequestGenRef.current === requestGen) setDossierLoading(false);
    }
  }, []);

  useEffect(() => {
    if (routeSlug) {
      // Already open (or loading) for this slug — e.g. openDossier just
      // navigate()'d here. Don't fire a duplicate fetch for what's on screen.
      if (openSlugRef.current === routeSlug) return;
      void Promise.resolve().then(() => {
        if (openSlugRef.current !== routeSlug) {
          return openDossier(routeSlug, { replace: true });
        }
        return undefined;
      });
      return;
    }
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    if (slug) {
      if (openSlugRef.current === slug) return;
      void Promise.resolve().then(() => {
        if (openSlugRef.current !== slug) {
          return openDossier(slug, { replace: true });
        }
        return undefined;
      });
      return;
    }
    // No slug in the route (e.g. browser Back from /gallery/:slug → /gallery):
    // close the open dossier so the view matches the URL.
    dossierRequestGenRef.current += 1;
    openSlugRef.current = null;
     
    setActiveSlug(null);
    setDossier(null);
    setDossierLoading(false);
    setDossierError(null);
    setUnlistedCampaign(null);
  }, [routeSlug, openDossier]);

  // LIVE (migration 215): THE PLAYERS' PAGE FOLLOWS THE GAME MASTER'S SAVES, when the game master
  // turned "Update open pages live" on. The stamp's poll (usePartyLiveRefresh) runs only for a party
  // link whose read said `liveUpdates`; when the stamp moves, the page re-reads through the party
  // link's own read (fetchPartyLinkDossier) and takes the new copy IN PLACE: no loading state and no
  // remount, so the tab, an open card and the scroll stay where the player left them. A failed
  // re-read keeps the page as it is; a link that no longer resolves shows today's "not available".
  const dossierRef = useRef(dossier);
  useEffect(() => { dossierRef.current = dossier; }, [dossier]);
  const liveNoticeTimerRef = useRef(null);
  useEffect(() => () => { if (liveNoticeTimerRef.current) clearTimeout(liveNoticeTimerRef.current); }, []);
  const refreshDossier = useCallback(async () => {
    const slug = openSlugRef.current;
    if (!slug) return;
    const requestGen = dossierRequestGenRef.current;
    let next;
    try {
      next = await fetchPartyLinkDossier(slug, { throwOnError: true });
    } catch {
      return;
    }
    if (dossierRequestGenRef.current !== requestGen || openSlugRef.current !== slug) return;
    if (!next) {
      // a players' page that opened and whose link no longer resolves: today's line for that state, as it stood
      setDossier(null);
      setDossierError(NOT_AVAILABLE);
      return;
    }
    if (ownsPartyLink(next, useStore.getState().auth?.user?.id, useStore.getState().savedSettlements)) {
      setDossier(null);
      routeOwnerToLibrary(next);
      return;
    }
    // Amendment I: what a player can see keys on what the page prints, never on the stamp or the
    // re-read. The same printed copy changes nothing visible; only the poll's own switch is taken.
    const prev = dossierRef.current;
    const printed = (d) => JSON.stringify({ ...d, liveUpdates: undefined });
    if (prev && printed(prev) === printed(next)) {
      if (prev.liveUpdates !== next.liveUpdates) setDossier({ ...prev, liveUpdates: next.liveUpdates });
      return;
    }
    setDossier(next);
    setActionNotice(LIVE_UPDATED_NOTICE);
    if (liveNoticeTimerRef.current) clearTimeout(liveNoticeTimerRef.current);
    liveNoticeTimerRef.current = setTimeout(() => {
      liveNoticeTimerRef.current = null;
      setActionNotice((n) => (n === LIVE_UPDATED_NOTICE ? null : n));
    }, LIVE_NOTICE_MS);
  }, []);
  const liveSlug = dossier?.unlisted && dossier.liveUpdates === true ? activeSlug : null;
  usePartyLiveRefresh(liveSlug, refreshDossier);

  // Row (f), signed out → signed in on the players' page: re-resolve the slug, so the
  // server's is_owner answers for the new viewer and the owner is routed home.
  const viewerId = auth?.user?.id || null;
  const lastViewerRef = useRef(viewerId);
  useEffect(() => {
    if (lastViewerRef.current === viewerId) return;
    lastViewerRef.current = viewerId;
    if (viewerId && dossier?.unlisted && activeSlug) void Promise.resolve().then(() => openDossier(activeSlug, { replace: true }));
  }, [viewerId, dossier, activeSlug, openDossier]);
  // Row (f), the fallback: the viewer's saves arrive after the dossier; a save whose
  // id is the dossier's routes the owner home all the same.
  const savedSettlements = useStore(s => s.savedSettlements);
  useEffect(() => {
    if (ownsPartyLink(dossier, viewerId, savedSettlements)) routeOwnerToLibrary(dossier);
  }, [dossier, viewerId, savedSettlements]);

  const loadMore = useCallback(async () => {
    if (wholeListKey(galleryQuery.filters)) return; // owner/featured lists return all at once
    const nextPage = page + 1;
    const gen = queryGenRef.current; // snapshot the query generation
    // Same reason as loadList: a repeat failure must be a fresh insertion or the
    // alert is announced once and never again.
    setMoreFailed(false);
    setListLoading(true);
    try {
      const res = await fetchPublicGallery({ page: nextPage, pageSize: PAGE_SIZE, excludeCurated: false, ...galleryQuery });
      // The query changed mid-flight — discard this page rather than appending
      // it onto a now-unrelated result set.
      if (queryGenRef.current !== gen) return;
      setItems(prev => [...prev, ...res.items]);
      setTotal(res.total ?? total);
      setHasMore(res.hasMore);
      setPage(nextPage);
    } catch (err) {
      console.error('[gallery] list page fetch failed', err);
      // The rows already on screen belong to THIS query and are still true, so
      // a failed NEXT page keeps them and is told at their foot. Only
      // a failed query change (loadList) clears the result, because only there
      // do the rows answer a question the reader has stopped asking.
      if (queryGenRef.current !== gen) return;
      // `page` was NOT advanced, so the next press asks for this same page.
      setMoreFailed(true);
    } finally {
      if (queryGenRef.current === gen) setListLoading(false);
    }
  }, [galleryQuery, page, total]);

  // THE READER'S RECOVERY from a failed query ("Try again"): the current query through the same loader the effect uses. A failed
  // NEXT page has its own, "Show more" at the list's foot, which asks for that same page. House copy only.
  const retryList = useCallback(() => { void loadList(galleryQuery); }, [loadList, galleryQuery]);

  const backToList = useCallback(() => {
    dossierRequestGenRef.current += 1;
    openSlugRef.current = null;
    setActiveSlug(null);
    setDossier(null);
    setDossierLoading(false);
    setDossierError(null);
    setUnlistedCampaign(null);
    setActionError(null);
    setActionNotice(null);
    navigate('gallery');
  }, []);

  const toggleArrayFilter = useCallback((key, option) => { usedTool('gallery', 'filter');
    setFilters(current => {
      const set = new Set(current[key] || []);
      if (set.has(option)) set.delete(option);
      else set.add(option);
      return { ...current, [key]: [...set] };
    });
  }, []);

  const toggleBoolFilter = useCallback((key, value) => { usedTool('gallery', 'filter');
    setFilters(current => ({ ...current, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => { usedTool('gallery', 'filter');
    setFilters({ ...EMPTY_GALLERY_FILTERS });
  }, []);

  const voteOn = useCallback(async (item) => {
    if (!auth?.user) {
      setAuthModalOpen?.(true); // a press that needs an account opens the sign-in, as on a settlement's own page
      return;
    }
    if (!item?.id || voteBusyId || item.voteState === null) return; // null: the reader's own like has not come, and a press would turn it over
    setVoteBusyId(item.id);
    setVoteFailedId(null);
    setActionAt('like');
    setActionError(null);
    setActionNotice(null);
    try {
      const result = await toggleGalleryVote(item.id); usedTool('shared_page', 'liked');
      setItems(current => current.map(row => row.id === item.id ? { ...row, netVotes: result.netVotes, voted: result.voted } : row));
      setDossier(current => current?.id === item.id
        ? { ...current, netVotes: result.netVotes, voteState: { netVotes: result.netVotes, voted: result.voted } }
        : current);
    } catch (err) {
      setVoteFailedId(item.id); usedTool('shared_page', 'failed');
      // the settlement's own page has no card to stand under: its line stands at the page's head
      if (openSlugRef.current) setActionError(t('errors.voteSaveFail'));
    } finally {
      setVoteBusyId(null);
    }
  }, [auth?.user, voteBusyId, setAuthModalOpen]);

  // Toggle one of the six structured reactions (mirrors voteOn: guard → RPC →
  // patch the list tile AND the open dossier from the returned full state).
  const reactOn = useCallback(async (item, reactionKey) => {
    if (!auth?.user) {
      setActionAt('pick');
      setActionError('Sign in to react.');
      setActionNotice(null);
      return;
    }
    if (!item?.id || !reactionKey || reactionBusyKey || item.reactionState === null) return;
    setReactionBusyKey(`${item.id}:${reactionKey}`);
    setActionAt('pick');
    setActionError(null);
    setActionNotice(null);
    try {
      const result = await toggleGalleryReaction(item.id, reactionKey); usedTool('shared_page', 'phrase_picked');
      setItems(current => current.map(row => row.id === item.id ? { ...row, reactions: result.counts } : row));
      setDossier(current => current?.id === item.id
        ? { ...current, reactionState: result }
        : current);
    } catch (err) {
      setActionError('Your pick was not saved. Try again.'); usedTool('shared_page', 'failed');
    } finally {
      setReactionBusyKey(null);
    }
  }, [auth?.user, reactionBusyKey]);

  const reportOn = useCallback(async (item, reason = 'other', body = '') => {
    if (!auth?.user) {
      setAuthModalOpen?.(true);
      return false;
    }
    if (!item?.id || reportBusyId) return false;
    setReportBusyId(item.id);
    setActionAt('report');
    setActionError(null);
    setActionNotice(null);
    try {
      await reportGalleryDossier(item.id, reason, body);
      setActionNotice('Report sent.'); usedTool('shared_page', 'reported');
      return true;
    } catch {
      usedTool('shared_page', 'failed'); return false; // the form says it, once, beside its own press (NEW WORDS 4, row 238)
    } finally {
      setReportBusyId(null);
    }
  }, [auth?.user, reportBusyId, setAuthModalOpen]);

  const importDossier = useCallback(async (item) => {
    if (!auth?.user) {
      setActionAt('import');
      setActionError('Sign in to import settlements into your library.'); endedAction('import', 'refused', { reason: 'signed_out' });
      setActionNotice(null);
      return;
    }
    const slug = item?.slug;
    if (!slug || importBusyId) return;
    setImportBusyId(slug);
    setActionAt('import');
    setActionError(null);
    setActionNotice(null);
    try {
      await useStore.getState().importGallerySettlement(slug, item.maker?.name);
      setImportedSlugs(prev => new Set(prev).add(slug));
      setActionNotice('Imported to your Library.'); usedTool('gallery', 'import'); endedAction('import', 'done', { reason: 'gallery' });
    } catch (err) {
      endedAction('import', err?.refusal ? 'refused' : 'failed', { reason: sendReason(err) }); // a refusal keeps its own words; a failure is one line, never the machine's
      if (!err?.refusal) { console.error('[gallery] import failed', err); tellBroken('open.import', err, null); }
      setActionError(err?.refusal ? err.message : 'The settlement was not imported. Try again.');
    } finally {
      setImportBusyId(null);
    }
  }, [auth?.user, importBusyId]);

  const setDossierCommentCount = useCallback((count) => {
    const nextCount = Math.max(0, Number(count) || 0);
    setDossier(current => current ? { ...current, commentCount: nextCount } : current);
    setItems(current => current.map(row => row.id === dossier?.id ? { ...row, commentCount: nextCount } : row));
  }, [dossier?.id]);

  return {
    auth,
    items,
    total,
    hasMore,
    listLoading,
    listError,
    moreFailed,
    sort,
    setSort,
    search,
    setSearch,
    filters,
    activeSlug,
    dossier,
    dossierLoading,
    dossierError,
    unlistedCampaign,
    voteBusyId,
    voteFailedId,
    reactionBusyKey,
    reportBusyId,
    importBusyId,
    importedSlugs,
    actionError,
    actionNotice,
    actionAt,
    loadMore,
    retryList,
    openDossier,
    backToList,
    toggleArrayFilter,
    toggleBoolFilter,
    clearFilters,
    voteOn,
    reactOn,
    reportOn,
    importDossier,
    setDossierCommentCount,
  };
}
import { useWordsReadOnce, wordsInHash } from '../lib/searchHash.js'; // at the end of the file, so no cited line moves
