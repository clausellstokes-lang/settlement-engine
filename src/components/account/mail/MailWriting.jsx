import { useEffect, useId, useRef, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import InPlaceQuestion from '../../primitives/InPlaceQuestion.jsx';
import DescriptionOnPaper from '../../gallery/DescriptionOnPaper.jsx';
import '../../gallery/makerSharing.css';
import { MAIL_WORDS as W, refusalWords } from '../../../copy/privateMessages.js';
import { MESSAGE_LIMIT, SUBJECT_LIMIT, cleanMessage, cleanMessageWriting, forwardedSubject } from '../../../lib/messageHtml.js';
import { visibleText } from '../../GalleryDescriptionEditor.jsx';
import { usedTool } from '../../../lib/usage.js';
import { setLeaveGuard } from '../../../hooks/useRoute.js';
import { LINE_FIELD, PART_NAME } from '../accountTheme.js';
import { Forwarded, Said, TALL } from './MailParts.jsx';

const WRITING = Object.freeze({ name: W.message, clean: cleanMessage, written: cleanMessageWriting, quotes: true, tall: true });

/**
 * MailWriting: WHERE A MESSAGE IS WRITTEN (MESSAGES 2), on the paper: an answer (its words alone, `thread`), a new message or a
 * forwarded one (to whom, by public name or account ID; the subject; the words). A draft half written asks before it is left, whichever way it is
 * left: `leaveRef` is handed the page's own ways out. A name the page was opened with (`begin`) stands in the field, looked up once. The same words sent again after a failure carry the same key, so nothing is
 * sent twice; other words carry a new one.
 * @param {{ mail: any, thread?: string|null, forward?: null|{ source: string, id: string, shown: any, subject: string }, begin?: string, off?: boolean, leaveRef: { current: null|((go: () => void) => void) },
 *   onSent: (sent: any) => void, onPaused: () => Promise<void>, onCancel: () => void }} props
 */
export default function MailWriting({ mail, thread = null, forward = null, begin = '', off = false, leaveRef, onSent, onPaused, onCancel }) {
  const id = useId();
  const [to, setTo] = useState(begin);
  const [name, setName] = useState(/** @type {string|null} */ (null));
  const [finding, setFinding] = useState(false);
  const [noOne, setNoOne] = useState(/** @type {string|null} */ (null));
  const begun = forwardedSubject(forward?.subject || '');
  const [subject, setSubject] = useState(begun);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [fault, setFault] = useState(/** @type {string|null} */ (null));
  const [asking, setAsking] = useState(/** @type {null|(() => void)} */ (null));
  const lookup = useRef(0);
  const first = useRef(/** @type {HTMLDivElement|null} */ (null));
  const sentKey = useRef({ print: '', key: '' });
  const words = visibleText(body).trim();
  const dirty = !!words || (!thread && ((!!to.trim() && to.trim() !== begin) || subject !== begun));

  useEffect(() => { /** @type {HTMLElement|null|undefined} */ (first.current?.querySelector('input, [contenteditable]'))?.focus(); }, []);

  useEffect(() => {
    leaveRef.current = dirty ? (go) => setAsking(() => go) : null;
    if (!dirty) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { clear(); go(); }); return false; });
    return () => { clear(); leaveRef.current = null; };
  }, [dirty, leaveRef]);

  const find = async (/** @type {any} */ e) => {
    e?.preventDefault?.();
    if (finding || !to.trim()) return;
    const mine = ++lookup.current;
    setFinding(true);
    setNoOne(null);
    try {
      const found = await mail.findPersonToWrite(to);
      if (lookup.current !== mine) return;
      setName(found);
      if (!found) setNoOne(W.noOne);
    } catch (caught) {
      console.error('Nobody was looked up:', caught);
      if (lookup.current === mine) setNoOne(refusalWords(/** @type {any} */ (caught)?.code, 'The search did not finish. Try again.'));
    } finally {
      if (lookup.current === mine) setFinding(false);
    }
  };

  const findRef = useRef(find);
  useEffect(() => { findRef.current = find; });
  useEffect(() => {
    if (begin) findRef.current(null);
    return () => { lookup.current += 1; };
  }, [begin]);

  const send = async () => {
    if (busy) return;
    setFault(null);
    if (!thread && (!subject.trim() || subject.trim().length > SUBJECT_LIMIT)) { setFault(refusalWords('mail_subject')); return; }
    if (!words) { setFault(refusalWords('mail_body')); return; }
    const message = { body, to: thread ? null : to.trim(), thread, subject: thread ? null : subject.trim(), forward: forward && { source: forward.source, id: forward.id } };
    const print = JSON.stringify(message);
    if (sentKey.current.print !== print) sentKey.current = { print, key: crypto.randomUUID() };
    setBusy(true);
    try {
      const sent = await mail.sendPrivateMessage({ ...message, key: sentKey.current.key });
      usedTool('messages', thread ? 'answered' : forward ? 'forwarded' : 'sent');
      onSent(sent);
    } catch (caught) {
      console.error('A message was not sent:', caught);
      // paused since the page was read: the page asks for the ticket's number, and its line takes the place of this
      if (/** @type {any} */ (caught)?.code === 'mail_paused') await onPaused();
      setFault(refusalWords(/** @type {any} */ (caught)?.code));
      setBusy(false);
    }
  };

  return (
    <div className="mail-writing" ref={first}>
      {!thread && (
        <>
          <form onSubmit={find} className="mail-field">
            {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id */}
            <label htmlFor={`${id}-to`} style={PART_NAME}>{W.to}</label>
            <div className="mail-find">
              <input id={`${id}-to`} aria-label={W.to} value={to} placeholder={W.toHint} autoComplete="off" autoCapitalize="none" spellCheck={false}
                onChange={(e) => { setTo(e.target.value); setName(null); setNoOne(null); setFinding(false); lookup.current += 1; }}
                style={{ ...LINE_FIELD, ...TALL, flex: '1 1 10rem', minWidth: 0 }} />
              <Button type="submit" variant="secondary" busy={finding} disabled={finding || !to.trim()} style={TALL}>{W.find}</Button>
            </div>
            <p role="status" className="mail-found">{name}</p>
            <Said said={noOne ? { words: off && noOne === W.noOne ? refusalWords('mail_off') : noOne, bad: true } : null} />
          </form>
          <div className="mail-field">
            <label htmlFor={`${id}-s`} className="mail-field" style={PART_NAME}>
              {W.subject}
              <input id={`${id}-s`} aria-label={W.subject} aria-describedby={`${id}-n`} value={subject} maxLength={SUBJECT_LIMIT} autoComplete="off"
                onChange={(e) => setSubject(e.target.value)} style={{ ...LINE_FIELD, ...TALL }} />
            </label>
            {/* its count, in the words' own form (DescriptionOnPaper) */}
            <span id={`${id}-n`} className="ms-count">
              <span aria-live="polite">{subject.length >= SUBJECT_LIMIT && <>The limit is {SUBJECT_LIMIT} characters. Anything past it is cut. </>}</span>
              {subject.length} / {SUBJECT_LIMIT}
            </span>
          </div>
        </>
      )}
      <DescriptionOnPaper onChange={setBody} maxLength={MESSAGE_LIMIT} writing={WRITING} />
      {forward && <Forwarded message={forward.shown} />}
      <Said said={fault ? { words: fault, bad: true } : null} />
      {asking ? (
        <InPlaceQuestion tall title={W.leaveTitle} body={W.leaveBody} cancelLabel={W.keep} confirmLabel={W.discard}
          onCancel={() => setAsking(null)} onConfirm={() => { const go = asking; setAsking(null); leaveRef.current = null; go(); }} />
      ) : (
        <div className="mail-acts">
          <Button variant="primary" busy={busy} disabled={busy || (!thread && !name)} onClick={send} style={TALL}>{busy ? W.sending : W.send}</Button>
          <Button variant="secondary" disabled={busy} onClick={() => { if (dirty) setAsking(() => onCancel); else onCancel(); }} style={TALL}>{W.cancel}</Button>
        </div>
      )}
    </div>
  );
}
