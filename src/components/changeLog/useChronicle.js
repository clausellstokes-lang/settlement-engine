/**
 * changeLog/useChronicle.js: THE CHRONICLE OF ONE SETTLEMENT, READ A PAGE AT A TIME (CHRONICLE 2): the table's own rows (lib/settlementChanges.js), what
 * waits in this browser to be sent, and what is written while the page stands open, one list. While another choice is read the list before it stays, so
 * that nothing jumps. Nothing here writes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { listChanges, readChange } from '../../lib/settlementChanges.js';
import { waitingIn } from '../../lib/changesWaiting.js';
import { viewerOf } from '../../store/lastChangeReads.js';
import { useStore } from '../../store/index.js';
import { oneList, startOf } from './changeLogView.js';
import { onEntry } from './changeLogNews.js';

/** @typedef {import('../../domain/changeLog/changeLog.js').Head} Head */
/** @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry */
/** @typedef {import('./changeLogView.js').Choice} Choice */
/** @typedef {{ key: string, choice: Choice, rows: Head[], next: { at: string, id: string } | null }} Read */

const keyOf = (/** @type {string} */ saveId, /** @type {Choice} */ c) => [saveId, c.from, c.to, c.kind].join('|');

/** @param {string} saveId @param {Choice} choice */
export function useChronicle(saveId, choice) {
  const ownerId = useStore((/** @type {any} */ s) => viewerOf(s));
  const [read, setRead] = useState(/** @type {Read | null} */ (null));
  const [failedKey, setFailedKey] = useState(/** @type {string | null} */ (null));
  const [further, setFurther] = useState(false);
  const [news, setNews] = useState(/** @type {Entry[]} */ ([]));
  const asked = useRef('');
  const key = keyOf(saveId, choice);
  const { from, to, kind } = choice;

  useEffect(() => onEntry((id, entry) => { if (id === String(saveId)) setNews((list) => [...list.filter((e) => e.id !== entry.id), entry]); }), [saveId]);

  const fetchPage = useCallback(async (/** @type {Read | null} */ onto) => {
    const { entries, next } = await listChanges(saveId, { kind: kind === 'all' ? null : kind, from: from ? startOf(from) : null, to: to ? startOf(to, 1) : null, before: onto?.next ?? null });
    return { key, choice: { from, to, kind }, rows: onto ? [...onto.rows, ...entries] : entries, next };
  }, [key, saveId, from, to, kind]);
  useEffect(() => {
    let here = true;
    asked.current = key;
    fetchPage(null).then((got) => { if (here) { setFailedKey(null); setRead(got); } }, () => { if (here) setFailedKey(key); });
    return () => { here = false; };
  }, [fetchPage, key]);

  const shown = read;
  // once an entry has been sent it is in the table's own list, which was read before: what was told while the page stood open stays with it
  const entries = useMemo(() => {
    const waiting = waitingIn('sending', ownerId).filter((x) => x.saveId === String(saveId) && x.entry).map((x) => x.entry);
    return shown ? oneList([news, waiting, shown.rows], shown.choice, shown.next) : [];
  }, [shown, news, ownerId, saveId]);

  /** What one entry opens to. @type {(id: string) => Promise<Entry | null>} */
  const open = useCallback(async (id) => news.find((e) => e.id === id && e.things) || waitingIn('sending', ownerId).find((x) => x.saveId === String(saveId) && x.entry?.id === id && x.entry.things)?.entry || readChange(saveId, id), [news, ownerId, saveId]);
  const failed = failedKey === key;
  /** The page after, or the same once more where it could not be read. */
  const go = () => {
    setFurther(true);
    setFailedKey(null);
    fetchPage(shown?.key === key ? shown : null).then((got) => { if (asked.current === key) setRead(got); }, () => { if (asked.current === key) setFailedKey(key); }).finally(() => setFurther(false));
  };
  const whole = shown !== null && shown.next === null;
  return { entries, read: shown !== null, choice: shown?.choice ?? choice, whole, more: !!shown?.next, busy: further || (shown?.key !== key && !failed), failed, go, open };
}
