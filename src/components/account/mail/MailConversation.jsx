import { useCallback, useEffect, useRef, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import Pill from '../../primitives/Pill.jsx';
import InPlaceQuestion from '../../primitives/InPlaceQuestion.jsx';
import { ActionLine } from '../../organic/ActionLine.jsx';
import { BODY, CARD_HDR, GOLD_SOFT, GOLD_TXT } from '../../theme.js';
import { MAIL_WORDS as W, blockWords, byNameWords, deleteWords, blockedWords, refusalWords, waitsWords } from '../../../copy/privateMessages.js';
import { accountDate } from '../../../lib/accountDates.js';
import { usedTool } from '../../../lib/usage.js';
import { GHOST_LINE } from '../accountTheme.js';
import MailWriting from './MailWriting.jsx';
import { Forwarded, MailWords, Paused, ReportMessage, Said, TALL } from './MailParts.jsx';

/**
 * MailConversation: A CONVERSATION OPENED, OR ONE MESSAGE OF THE SITE (MESSAGES 2). Opening it marks it read. The conversation
 * stands oldest message first, "Reply" its chief action (while one's messages are paused, `paused` the ticket's number, its line in the place of Reply and Forward), and says where one of the two waits for the other's answer; the site's message keeps its look and "Reply in Support".
 * @param {{ mail: any, readSiteMessage: (id: string) => Promise<any>, open: { source: string, id: string, unread: boolean, archived: boolean },
 *   act: (source: string, ids: string[], state: string) => Promise<void>, messagesOn: boolean|null, paused: string|null, onTicket: () => void, onPaused: () => Promise<void>, leaveRef: { current: any },
 *   onBack: () => void, onForward: (forward: any) => void, onAnswered: (sent: any) => void, onBlocked: () => void,
 *   onReplyInSupport?: (message: any) => void }} props
 */
export default function MailConversation({ mail, readSiteMessage, open, act, messagesOn, paused, onTicket, onPaused, leaveRef, onBack, onForward, onAnswered, onBlocked, onReplyInSupport }) {
  const site = open.source === 'site';
  const [shown, setShown] = useState(/** @type {any} */ (null));
  const [failed, setFailed] = useState(false);
  const [said, setSaid] = useState(/** @type {null|{ words: string, bad?: boolean }} */ (null));
  const [answering, setAnswering] = useState(false);
  const [asking, setAsking] = useState(/** @type {null|'delete'|'block'} */ (null));
  const [reporting, setReporting] = useState(/** @type {string|null} */ (null));
  const [busy, setBusy] = useState(false);
  const request = useRef(0);
  const head = useRef(/** @type {HTMLHeadingElement|null} */ (null));

  const load = useCallback(async () => {
    const mine = ++request.current;
    setFailed(false);
    try {
      const got = site ? await readSiteMessage(open.id) : await mail.getMyMailThread(open.id);
      if (request.current !== mine) return false;
      if (!got) { setFailed(true); return false; }
      setShown(got);
      return true;
    } catch (caught) {
      console.error('A message did not load:', caught);
      if (request.current === mine) setFailed(true);
      return false;
    }
  }, [mail, open.id, readSiteMessage, site]);

  // read once it stands open; a message that did not load stays unread
  const read = useRef(false);
  const actRef = useRef(act);
  useEffect(() => { actRef.current = act; });
  useEffect(() => {
    load().then((ok) => {
      if (!ok || read.current || !open.unread) return;
      read.current = true;
      actRef.current(open.source, [open.id], 'read').catch(() => {});
    });
    return () => { request.current += 1; };
  }, [load, open.id, open.source, open.unread]);
  const isShown = !!shown;
  useEffect(() => { if (isShown) head.current?.focus({ preventScroll: true }); }, [isShown]);

  const leave = (/** @type {() => void} */ go) => { if (leaveRef.current) leaveRef.current(go); else go(); };
  const forwardOn = (/** @type {any} */ forward) => { if (messagesOn === false) setSaid({ words: refusalWords('mail_off'), bad: true }); else onForward(forward); };
  const archived = site ? open.archived : shown?.archived === true;
  /** One act on the whole of it, then back to the list. @param {string} state */
  const finish = async (state) => {
    if (busy) return;
    setBusy(true);
    setSaid(null);
    try { await act(open.source, [open.id], state); onBack(); } catch {
      setSaid({ words: W.notChanged, bad: true });
      setBusy(false);
    }
  };
  const block = async () => {
    setAsking(null);
    setSaid(null);
    try {
      await mail.blockPersonInMail(open.id);
      usedTool('messages', 'blocked');
      setShown((/** @type {any} */ now) => ({ ...now, blocked: true, canWrite: false }));
      setAnswering(false);
      onBlocked();
    } catch (caught) {
      console.error('Nobody was blocked:', caught);
      setSaid({ words: W.notChanged, bad: true });
    }
  };

  const back = (
    <Button variant="ghost" onClick={() => leave(onBack)} style={{ alignSelf: 'flex-start', ...GHOST_LINE.md, ...TALL }}>{W.back}</Button>
  );
  if (!shown) {
    return (
      <div className="mail-open">
        {back}
        {failed
          ? <div className="mail-acts"><Said said={{ words: W.openFailed, bad: true }} /><Button variant="secondary" onClick={load} style={TALL}>{W.retry}</Button></div>
          : <p role="status" className="mail-quiet">{W.loading}</p>}
      </div>
    );
  }

  const acts = (
    <>
      <Button variant="secondary" disabled={busy} onClick={() => finish('unread')} style={TALL}>{W.markUnread}</Button>
      <Button variant="secondary" disabled={busy} onClick={() => finish(archived ? 'inbox' : 'archived')} style={TALL}>{archived ? W.toInbox : W.toArchive}</Button>
      <Button variant="secondary" disabled={busy} onClick={() => setAsking('delete')} style={TALL}>{W.remove}</Button>
    </>
  );
  const question = asking === 'delete'
    ? <InPlaceQuestion tall {...deleteWords(1, !site)} cancelLabel={W.cancel} confirmLabel={W.remove} onCancel={() => setAsking(null)} onConfirm={() => { setAsking(null); finish('deleted'); }} />
    : asking === 'block'
      ? <InPlaceQuestion tall tone="plain" {...blockWords(shown.name)} cancelLabel={W.cancel} confirmLabel={W.block} onCancel={() => setAsking(null)} onConfirm={block} />
      : null;

  if (site) {
    const announcement = shown.messageClass === 'announcement';
    return (
      <article className="mail-open" aria-labelledby="mail-subject">
        {back}
        <div className="mail-message">
          <div className="mail-message__head">
            <Pill bg={announcement ? GOLD_SOFT : CARD_HDR} color={announcement ? GOLD_TXT : BODY}>{announcement ? 'Announcement' : 'Service'}</Pill>
            <span className="mail-quiet">{accountDate(shown.createdAt || shown.deliveredAt)}</span>
          </div>
          <p className="mail-quiet">{W.site}</p>
          <h3 id="mail-subject" ref={head} tabIndex={-1} className="mail-subject">{shown.subject}</h3>
          <div className="mail-words mail-words--plain">{shown.body}</div>
        </div>
        <Said said={said} />
        {paused && !question && <Paused ticket={paused} onTicket={onTicket} />}
        {question || (
          <div className="mail-acts">
            {shown.kind === 'direct' && <Button variant="primary" onClick={() => onReplyInSupport?.(shown)} style={TALL}>Reply in Support</Button>}
            {!paused && <Button variant="secondary" onClick={() => forwardOn({
              source: 'site', id: shown.id, subject: shown.subject,
              shown: { from: W.site, at: shown.createdAt || shown.deliveredAt, subject: shown.subject, body: shown.body, plain: true },
            })} style={TALL}>{W.forward}</Button>}
            {acts}
          </div>
        )}
      </article>
    );
  }

  const cannot = shown.blocked ? blockedWords(shown.name) : paused ? null
    : shown.waits ? waitsWords(shown.name)
      : !shown.canWrite ? refusalWords(messagesOn === false ? 'mail_off' : 'mail_closed') : null;
  return (
    <article className="mail-open" aria-labelledby="mail-subject">
      {back}
      <h3 id="mail-subject" ref={head} tabIndex={-1} className="mail-subject">{shown.subject}</h3>
      <ol className="mail-thread">
        {shown.messages.map((/** @type {any} */ m) => (
          <li key={m.id} className="mail-message">
            <div className="mail-message__head">
              <strong>{m.mine ? W.you : shown.name}</strong>
              <span className="mail-quiet">{accountDate(m.at)}</span>
            </div>
            <MailWords html={m.body} />
            {m.forwarded && <Forwarded message={m.forwarded} />}
            {reporting === m.id ? (
              <ReportMessage onCancel={() => setReporting(null)} send={async (reason, note) => {
                await mail.reportPrivateMessage(m.id, reason, note);
                usedTool('messages', 'reported');
                setReporting(null);
                setShown((/** @type {any} */ now) => ({ ...now, messages: now.messages.map((/** @type {any} */ x) => (x.id === m.id ? { ...x, reported: true } : x)) }));
              }} />
            ) : (
              <div className="mail-message__acts">
                {!paused && <ActionLine words={W.forward} onClick={() => leave(() => forwardOn({
                  source: 'person', id: m.id, subject: shown.subject,
                  // the copy of a copy keeps the first writer; where that copy is gone, the message's own words go, as the server sends them.
                  // A person's message goes without its subject (it is the opener's of the conversation), as the server keeps it.
                  shown: m.forwarded && !m.forwarded.gone ? m.forwarded : { from: m.mine ? W.you : shown.name, at: m.at, subject: '', body: m.body },
                }))} />}
                {!m.mine && !m.reported && <ActionLine words={W.report} onClick={() => setReporting(m.id)} />}
              </div>
            )}
            {m.reported && <Said said={{ words: W.reportedSaid }} />}
          </li>
        ))}
      </ol>
      <Said said={said} />
      {answering && !paused ? (
        <MailWriting mail={mail} thread={open.id} leaveRef={leaveRef} onPaused={onPaused} onCancel={() => setAnswering(false)}
          onSent={(sent) => { leaveRef.current = null; setAnswering(false); setSaid({ words: W.sentSaid }); onAnswered(sent); load(); }} />
      ) : question || (
        <>
          {shown.byName && !shown.blocked && <Said said={{ words: byNameWords(shown.name) }} />}
          {paused && <Paused ticket={paused} onTicket={onTicket} />}
          {cannot && <Said said={{ words: cannot }} />}
          <div className="mail-acts">
            {!paused && shown.canWrite && !shown.waits && !shown.blocked && <Button variant="primary" onClick={() => { setSaid(null); setAnswering(true); }} style={TALL}>{W.answer}</Button>}
            {acts}
            {!shown.blocked && <Button variant="secondary" disabled={busy} onClick={() => setAsking('block')} style={TALL}>{W.block}</Button>}
          </div>
        </>
      )}
    </article>
  );
}
