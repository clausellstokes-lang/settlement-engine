import { useCallback, useEffect, useRef, useState } from 'react';

/** How often the list and the numbers are asked for again while Messages is open and in sight. */
export const MAIL_EVERY_MS = 60_000;

/** @typedef {import('../../../lib/privateMessages.js').normalizeMailRow} NormalizeMailRow */
/** @typedef {NonNullable<ReturnType<NormalizeMailRow>>} MailRow */

/** Is this row older than the page's last? By time, then by key, as the server orders them. @param {MailRow} row @param {MailRow} last */
const older = (row, last) => {
  const by = Date.parse(row.at) - Date.parse(last.at);
  return by < 0 || (by === 0 && row.key < last.key);
};

/**
 * useMailList: ONE FOLDER OF THE MESSAGES PAGE (MESSAGES 2). Its first page when the folder is shown, further pages on the press at
 * its foot, the first page again on the window's focus and every 60 seconds while the page is in sight. An answer for a folder no
 * longer shown, or asked for before a row was changed here, is not drawn.
 * @param {{ mail: any, folder: string, source: string|null, onAgain: () => void }} ask
 */
export default function useMailList({ mail, folder, source, onAgain }) {
  const place = `${folder} ${source ?? ''}`;
  const [box, setBox] = useState(() => ({ place, rows: /** @type {MailRow[]} */ ([]), next: /** @type {any} */ (null), read: false, busy: true, more: false, failed: /** @type {null|'list'|'more'} */ (null) }));
  const request = useRef(0);
  const moreBusy = useRef(false);

  const load = useCallback(async () => {
    const mine = ++request.current;
    moreBusy.current = false;
    setBox(b => (b.place === place ? { ...b, busy: true, more: false, failed: null }
      : { place, rows: [], next: null, read: false, busy: true, more: false, failed: null }));
    try {
      const page = await mail.listMyMail({ folder, source });
      if (request.current !== mine) return;
      setBox(b => {
        // pages already opened below stay open, where this page did not reach the end
        const last = page.rows.at(-1);
        const kept = page.next && last ? b.rows.filter(r => older(r, last)) : [];
        return { place, rows: [...page.rows, ...kept], next: kept.length ? b.next : page.next, read: true, busy: false, more: false, failed: null };
      });
    } catch (caught) {
      console.error('Messages:', caught);
      if (request.current === mine) setBox(b => ({ ...b, busy: false, failed: 'list' }));
    }
  }, [folder, mail, place, source]);

  const loadMore = useCallback(async () => {
    if (!box.next || box.busy || moreBusy.current) return;
    const mine = request.current;
    moreBusy.current = true;
    setBox(b => ({ ...b, more: true, failed: null }));
    try {
      const page = await mail.listMyMail({ folder, source, before: box.next });
      if (request.current !== mine) return;
      setBox(b => {
        const known = new Set(b.rows.map(r => r.key));
        return { ...b, rows: [...b.rows, ...page.rows.filter((/** @type {MailRow} */ r) => !known.has(r.key))], next: page.next, more: false };
      });
    } catch (caught) {
      console.error('Messages:', caught);
      if (request.current === mine) setBox(b => ({ ...b, more: false, failed: 'more' }));
    } finally {
      if (request.current === mine) moreBusy.current = false;
    }
  }, [box.busy, box.next, folder, mail, source]);

  /** Change rows here at once; an answer already asked for is dropped. @type {(change: (rows: MailRow[]) => MailRow[]) => void} */
  const change = useCallback((fn) => {
    request.current += 1;
    moreBusy.current = false;
    setBox(b => ({ ...b, rows: fn(b.rows), busy: false, more: false }));
  }, []);

  useEffect(() => { load(); return () => { request.current += 1; }; }, [load]);

  const again = useRef(() => {});
  useEffect(() => { again.current = () => { load(); onAgain(); }; });
  useEffect(() => {
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    const timer = setInterval(() => { if (document.visibilityState === 'visible') again.current(); }, MAIL_EVERY_MS);
    return () => { window.removeEventListener('focus', onFocus); clearInterval(timer); };
  }, [load]);

  const shown = box.place === place;
  return {
    rows: shown ? box.rows : [], hasMore: shown && !!box.next, read: shown && box.read,
    busy: !shown || box.busy, loadingMore: shown && box.more, failed: shown ? box.failed : null,
    load, loadMore, change,
  };
}
