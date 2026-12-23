import { useId, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import { t } from '../../../copy/index.js';
import { MAIL_WORDS as W, forwardedFrom, pausedWords, refusalWords } from '../../../copy/privateMessages.js';
import { accountDate } from '../../../lib/accountDates.js';
import { cleanMessage } from '../../../lib/messageHtml.js';
import { REPORT_REASON_OPTIONS } from '../../gallery/galleryUtils.js';
import { LINE_FIELD, PART_NAME } from '../accountTheme.js';

/** Every press of the page is a finger's height. */
export const TALL = Object.freeze({ minHeight: 44 });

/** One choice of a row: the shared Button's black blot while chosen. @param {{ on: boolean, onClick: () => void, children: any, label?: string }} props */
export function Choice({ on, onClick, children, label }) {
  return <Button variant="secondary" aria-pressed={on} aria-label={label} onClick={onClick} style={TALL}>{children}</Button>;
}

/** A failure, or a result that would not be seen: one plain line. @param {{ said: null|{ words: string, bad?: boolean } }} props */
export function Said({ said }) {
  if (!said) return null;
  return <p role={said.bad ? 'alert' : 'status'} className={said.bad ? 'mail-said mail-said--bad' : 'mail-said'}>{said.words}</p>;
}

/** While one's messages are paused: the line and the way to its ticket, in the place of what would send. @param {{ ticket: string, onTicket: () => void }} props */
export function Paused({ ticket, onTicket }) {
  const [before, after] = pausedWords(ticket).split(ticket);
  return (
    <div className="mail-acts">
      {/* the ticket's number is never broken in two at its hyphen */}
      <p role="status" className="mail-said">{before}<span style={{ whiteSpace: 'nowrap' }}>{ticket}</span>{after}</p>
      <Button variant="secondary" onClick={onTicket} style={TALL}>{W.openTicket}</Button>
    </div>
  );
}

/** A message's words, cleaned again as they are shown. @param {{ html: string }} props */
export function MailWords({ html }) {
  return <div className="mail-words" dangerouslySetInnerHTML={{ __html: cleanMessage(html) }} />;
}

/** A message forwarded, under the one it came with: who first wrote it, and its words; or that it is gone. @param {{ message: any }} props */
export function Forwarded({ message }) {
  const id = useId();
  if (message.gone) return <p className="mail-forwarded mail-quiet">{W.gone}</p>;
  return (
    <section aria-labelledby={id} className="mail-forwarded">
      <h4 id={id} style={PART_NAME}>{W.forwarded}</h4>
      <p className="mail-quiet">{forwardedFrom(message.from, accountDate(message.at))}</p>
      {message.subject && <p className="mail-forwarded__subject">{message.subject}</p>}
      {message.plain ? <p className="mail-words mail-words--plain">{message.body}</p> : <MailWords html={message.body} />}
    </section>
  );
}

/** A comment's report in the account's own fields: its reasons, its note. @param {{ send: (reason: string, note: string) => Promise<void>, onCancel: () => void }} props */
export function ReportMessage({ send, onCancel }) {
  const [reason, setReason] = useState('unsafe_content');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [fault, setFault] = useState(/** @type {string|null} */ (null));
  const id = useId();
  const submit = async (/** @type {any} */ e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setFault(null);
    try { await send(reason, note); } catch (caught) {
      console.error('A report was not sent:', caught);
      setFault(refusalWords(/** @type {any} */ (caught)?.code, t('errors.reportSendFail')));
      setBusy(false);
    }
  };
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape folds it, as a comment's report does
    <form className="mail-report" aria-label={W.report} onSubmit={submit}
      onKeyDown={(e) => { if (e.key === 'Escape' && !busy) { e.stopPropagation(); onCancel(); } }}>
      <label htmlFor={`${id}-r`} className="mail-field" style={PART_NAME}>{W.reason}
      {/* eslint-disable-next-line jsx-a11y/no-autofocus -- the form opens on a press, at its first field, as a settlement's report does */}
      <select id={`${id}-r`} aria-label={W.reason} autoFocus value={reason} onChange={(e) => setReason(e.target.value)} style={{ ...LINE_FIELD, ...TALL }}>
        {REPORT_REASON_OPTIONS.map(([key, words]) => <option key={key} value={key}>{words}</option>)}
      </select>
      </label>
      <label htmlFor={`${id}-n`} className="mail-field" style={PART_NAME}>{W.notes}
      <textarea id={`${id}-n`} aria-label={W.notes} value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000} style={{ ...LINE_FIELD, resize: 'vertical' }} />
      </label>
      <Said said={fault ? { words: fault, bad: true } : null} />
      <div className="mail-acts">
        <Button type="submit" variant="primary" busy={busy} disabled={busy} style={TALL}>{W.sendReport}</Button>
        <Button variant="secondary" onClick={onCancel} disabled={busy} style={TALL}>{W.cancel}</Button>
      </div>
    </form>
  );
}
