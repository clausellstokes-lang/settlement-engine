/**
 * OperatorMessagesProvider.jsx: THE ONE TRUTH OF WHAT IS UNREAD, for the arrow, the account menu and the Messages page (MESSAGES 2;
 * the owner's order of 2026-12-23). At a page's load it asks for the counts alone, once, and again on the window's focus; the lists
 * are the Messages page's own (account/mail/useMailList.js). What a page changes drops from the number at once (`drop`), and an
 * answer asked for before that never brings it back. Owner changes clear the published counts immediately; request generations
 * prevent a late response for account A reaching account B.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { authSessionIdentity } from '../../lib/authSessionFence.js';
import * as privateMessages from '../../lib/privateMessages.js';
import { getMyOperatorMessage } from '../../lib/operatorMessages.js';

const NONE = Object.freeze({ people: 0, site: 0, replies: 0 });
/** The count a source's things are counted in. */
const COUNT_OF = Object.freeze({ person: 'people', site: 'site', reply: 'replies' });

const EMPTY_VALUE = Object.freeze({
  counts: NONE,
  unreadCount: 0,
  epoch: 0,
  refresh: async () => {},
  drop: () => {},
  mail: privateMessages,
  readSiteMessage: getMyOperatorMessage,
});

const OperatorMessagesContext = createContext(/** @type {any} */ (EMPTY_VALUE));

export function useOperatorMessages() {
  return useContext(OperatorMessagesContext);
}

/** @param {{ children?: any, mail?: any, readSiteMessage?: (id: string) => Promise<any> }} props */
export default function OperatorMessagesProvider({ children, mail = privateMessages, readSiteMessage = getMyOperatorMessage }) {
  const auth = useStore(state => state.auth);
  const ownerId = auth?.user?.id || null;
  const waiting = auth?.loading === true;
  const sessionKey = authSessionIdentity(auth) || ownerId;
  const requestRef = useRef(0);
  const flightRef = useRef(/** @type {Promise<void>|null} */ (null));
  const epochRef = useRef(0);
  const boundaryRef = useRef({ ownerId, sessionKey, waiting });
  const before = boundaryRef.current;
  if (before.ownerId !== ownerId || before.sessionKey !== sessionKey || before.waiting !== waiting) {
    // Ref-only invalidation is safe during render and must precede child effects: a child's request for the new owner may run
    // before this provider's own effect.
    requestRef.current += 1;
    epochRef.current += 1;
    flightRef.current = null;
    boundaryRef.current = { ownerId, sessionKey, waiting };
  }
  const epoch = epochRef.current;
  const [snapshot, setSnapshot] = useState({ epoch: -1, counts: NONE });

  /** Ask for the counts; `anew` where something was just changed, so an answer already on its way is not enough. */
  const refresh = useCallback(async ({ anew = false } = {}) => {
    if (!ownerId || waiting) return;
    if (flightRef.current && !anew) { await flightRef.current; return; }
    const request = ++requestRef.current;
    const flight = (async () => {
      try {
        const counts = await mail.getMyMailCounts();
        if (requestRef.current === request) setSnapshot({ epoch, counts });
      } catch (caught) {
        console.error('Messages, the counts:', caught);
      } finally {
        if (flightRef.current === flight) flightRef.current = null;
      }
    })();
    flightRef.current = flight;
    await flight;
  }, [epoch, mail, ownerId, waiting]);

  /** Things of a source are read, moved or gone: the number falls at once. @type {(source: string, by?: number) => void} */
  const drop = useCallback((source, by = 1) => {
    const name = COUNT_OF[/** @type {keyof typeof COUNT_OF} */ (source)];
    if (!name || by < 1) return;
    requestRef.current += 1;
    flightRef.current = null;
    setSnapshot(now => (now.epoch !== epoch ? now
      : { ...now, counts: { ...now.counts, [name]: Math.max(0, now.counts[name] - by) } }));
  }, [epoch]);

  useEffect(() => {
    if (!ownerId || waiting) return undefined;
    refresh();
    const onFocus = () => { refresh(); };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [ownerId, refresh, waiting]);

  useEffect(() => () => { requestRef.current += 1; }, []);

  const counts = ownerId && !waiting && snapshot.epoch === epoch ? snapshot.counts : NONE;
  const value = useMemo(() => ({
    counts,
    unreadCount: counts.people + counts.site + counts.replies,
    owner: ownerId, epoch, refresh, drop, mail, readSiteMessage,
  }), [counts, drop, epoch, mail, ownerId, readSiteMessage, refresh]);

  return <OperatorMessagesContext.Provider value={value}>{children}</OperatorMessagesContext.Provider>;
}
