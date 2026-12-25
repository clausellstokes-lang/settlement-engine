import { useEffect, useRef, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import InPlaceQuestion from '../../primitives/InPlaceQuestion.jsx';
import { GOLD } from '../../theme.js';
import { EMPTY_WORDS, MAIL_WORDS as W, deleteWords, noticeWords } from '../../../copy/privateMessages.js';
import { accountDate } from '../../../lib/accountDates.js';
import { viewToPath } from '../../../lib/routes.js';
import { navigate } from '../../../hooks/useRoute.js';
import { Said, TALL } from './MailParts.jsx';

/** A click the page's links take for themselves: the main button, no modifier key. */
const plainClick = (/** @type {any} */ e) => !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
const TICK = Object.freeze({ accentColor: GOLD, width: 18, height: 18, margin: 0, cursor: 'pointer' });
/** The shared button drawn as a row's words: no inset, at the left, in the row's own weight. */
const ROW = Object.freeze({ display: 'block', width: '100%', padding: 0, border: 0, background: 'transparent', textAlign: 'left', whiteSpace: 'normal', fontWeight: 'inherit' });

/** A reply to a comment, or an @name, says where it was written; every other row its own subject. @param {any} row */
const lineOf = (row) => (row.source === 'reply' ? noticeWords(row.kind, row.settlementName) : row.subject);
const nameOf = (/** @type {any} */ row) => (row.source === 'reply' ? `${row.who} ${lineOf(row)}` : `${row.who}: ${lineOf(row)}`);

/** @param {{ row: any, sent: boolean, ticked: boolean, onTick: () => void, onOpen: () => void }} props */
function Row({ row, sent, ticked, onTick, onOpen }) {
  const unread = row.unread && !sent;
  const day = accountDate(row.at, { time: false }); // on a phone the day alone
  const words = (
    <span className="mail-row__words">
      <span className="mail-row__who">{row.who}</span>
      <span className="mail-row__what">
        <span className="mail-row__subject">{lineOf(row)}</span>
        {row.excerpt && <span className="mail-row__excerpt">{row.excerpt}</span>}
      </span>
      <span className="mail-row__when">{unread && <strong>{W.unread}</strong>}<span>{day}<span className="mail-row__time">{accountDate(row.at).slice(day.length)}</span></span></span>
    </span>
  );
  const said = `${nameOf(row)}${unread ? ', unread' : ''}`;
  return (
    <li className={unread ? 'mail-row mail-row--unread' : 'mail-row'}>
      <label className="mail-tick" htmlFor={`mail-tick-${row.key}`}>
        <input id={`mail-tick-${row.key}`} type="checkbox" aria-label={nameOf(row)} checked={ticked} onChange={onTick} style={TICK} />
      </label>
      {row.source === 'reply' ? (
        <a id={`mail-row-${row.key}`} className="mail-row__open" aria-label={said} href={viewToPath('gallery', { slug: row.settlementSlug })}
          onClick={(e) => {
            if (!plainClick(e)) return;
            e.preventDefault();
            onOpen();
            navigate('gallery', { params: { slug: row.settlementSlug } });
          }}>{words}</a>
      ) : (
        <Button id={`mail-row-${row.key}`} variant="ghost" className="mail-row__open" style={ROW} aria-label={said} onClick={onOpen}>{words}</Button>
      )}
    </li>
  );
}

/**
 * MailList: ONE FOLDER'S LIST (MESSAGES 2): a row a thing, a hairline between two; what is ticked is acted on together. The ticks
 * are of what is shown: a row that leaves the list leaves them too.
 * @param {{ folder: string, list: any, act: (source: string, ids: string[], state: string) => Promise<void>, onOpen: (row: any) => void }} props
 */
export default function MailList({ folder, list, act, onOpen }) {
  const { rows, hasMore, read, busy, loadingMore, failed, load, loadMore } = list;
  const [ticks, setTicks] = useState(() => new Set());
  const [asking, setAsking] = useState(false);
  const [working, setWorking] = useState(false);
  const [bad, setBad] = useState(false);
  const all = useRef(/** @type {HTMLInputElement|null} */ (null));
  const ticked = rows.filter((/** @type {any} */ r) => ticks.has(r.key));
  const conversations = ticked.filter((/** @type {any} */ r) => r.source === 'person').length; // each is a whole conversation
  const every = rows.length > 0 && ticked.length === rows.length;
  useEffect(() => { if (all.current) all.current.indeterminate = ticked.length > 0 && !every; });

  const tick = (/** @type {string} */ key) => {
    setAsking(false);
    setTicks((now) => { const next = new Set(now); if (!next.delete(key)) next.add(key); return next; });
  };
  const run = async (/** @type {string} */ state) => {
    if (working) return;
    setAsking(false);
    setWorking(true);
    setBad(false);
    const by = new Map();
    for (const r of ticked) by.set(r.source, [...(by.get(r.source) || []), r.id]);
    const done = await Promise.allSettled([...by].map(([source, ids]) => act(source, ids, state)));
    setWorking(false);
    if (done.some((d) => d.status === 'rejected')) setBad(true);
    else setTicks(new Set());
  };

  const failure = failed && (
    <div role="alert" className="mail-acts mail-said--bad">
      <span>{failed === 'list' ? W.loadFailed : W.earlierFailed}</span>
      <Button variant="secondary" onClick={failed === 'list' ? load : loadMore} style={TALL}>{W.retry}</Button>
    </div>
  );
  if (!rows.length) {
    if (failure) return failure;
    if (busy && !read) return <p role="status" className="mail-quiet">{W.loading}</p>;
    return <p className="mail-quiet">{EMPTY_WORDS[/** @type {keyof typeof EMPTY_WORDS} */ (folder)]}</p>;
  }
  const verb = (/** @type {string} */ words, /** @type {string} */ state) => (
    <Button key={state} variant="secondary" disabled={working} onClick={() => run(state)} style={TALL}>{words}</Button>
  );
  return (
    <div className="mail-list">
      {failed === 'list' && failure}
      <div className="mail-list__head">
        <label className="mail-all" htmlFor="mail-all">
          <input id="mail-all" ref={all} type="checkbox" aria-label={W.selectAll} checked={every} style={TICK}
            onChange={() => { setAsking(false); setTicks(every ? new Set() : new Set(rows.map((/** @type {any} */ r) => r.key))); }} />
          {W.selectAll}
        </label>
        {ticked.length > 0 && (asking ? (
          <InPlaceQuestion tall {...deleteWords(ticked.length, conversations === ticked.length || (conversations > 0 && 'some'))} cancelLabel={W.cancel} confirmLabel={W.remove}
            onCancel={() => setAsking(false)} onConfirm={() => run('deleted')} />
        ) : (
          <div className="mail-acts">
            {folder !== 'sent' && [verb(W.markRead, 'read'), verb(W.markUnread, 'unread'), folder === 'archive' ? verb(W.toInbox, 'inbox') : verb(W.toArchive, 'archived')]}
            <Button id="mail-delete" variant="secondary" disabled={working} onClick={() => setAsking(true)} style={TALL}>{W.remove}</Button>
          </div>
        ))}
        <Said said={bad ? { words: W.notChanged, bad: true } : null} />
      </div>
      <ul className="mail-rows">
        {rows.map((/** @type {any} */ row) => (
          <Row key={row.key} row={row} sent={folder === 'sent'} ticked={ticks.has(row.key)} onTick={() => tick(row.key)} onOpen={() => onOpen(row)} />
        ))}
      </ul>
      {failed === 'more' && failure}
      {hasMore && (
        <Button variant="secondary" disabled={busy || loadingMore} onClick={loadMore} style={{ alignSelf: 'center', ...TALL }}>{loadingMore ? W.loadingEarlier : W.earlier}</Button>
      )}
    </div>
  );
}
