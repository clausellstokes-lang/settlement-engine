import { useEffect, useRef, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import Section from '../AccountSection.jsx';
import { MAIL_WORDS as W, whoLine } from '../../../copy/privateMessages.js';
import { usedTool } from '../../../lib/usage.js';
import { Choice, Said, TALL } from './MailParts.jsx';

const WHO = /** @type {const} */ (['anyone', 'id', 'nobody']);

/**
 * MailSettings: THE PAGE'S FOOT (MESSAGES 2 and 3): who can write to one, one choice of three; one's own account ID; the people blocked.
 * @param {{ settings: null|{ messagesFrom: 'anyone'|'id'|'nobody', accountId: string, publicName: string }, failed: boolean, retry: () => void,
 *   onChoose: (from: 'anyone'|'id'|'nobody') => Promise<void>,
 *   blocks: Array<{ id: string, name: string }>, onUnblock: (id: string) => Promise<void> }} props
 */
export default function MailSettings({ settings, failed, retry, onChoose, blocks, onUnblock }) {
  const [copied, setCopied] = useState(false);
  const [bad, setBad] = useState(/** @type {null|'who'|'block'} */ (null));
  const [busy, setBusy] = useState(false);
  const timer = useRef(/** @type {any} */ (undefined));
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = async (/** @type {'who'|'block'} */ what, /** @type {() => Promise<void>} */ act) => {
    if (busy) return;
    setBusy(true);
    setBad(null);
    try { await act(); } catch (caught) {
      console.error('Messages, a setting:', caught);
      setBad(what);
    } finally { setBusy(false); }
  };
  // counted as the switch was: off at "No one", on again from it; between the other two nothing is counted
  const choose = async (/** @type {'anyone'|'id'|'nobody'} */ from) => {
    const before = settings?.messagesFrom;
    await onChoose(from);
    if (from === 'nobody') usedTool('messages', 'switched_off');
    else if (before === 'nobody') usedTool('messages', 'switched_on');
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(settings?.accountId || ''); usedTool('account', 'id_copied');
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch { /* the ID stands there to be selected by hand */ }
  };
  const fault = <Said said={{ words: W.notChanged, bad: true }} />;
  return (
    <div className="mail-foot">
      <Section part title={W.whoName}>
        {settings ? (
          <>
            <div role="group" aria-label={W.whoName} className="mail-choices" data-blot-set="">
              {WHO.map((from) => (
                <Choice key={from} on={settings.messagesFrom === from} onClick={() => { if (settings.messagesFrom !== from) run('who', () => choose(from)); }}>{W[from]}</Choice>
              ))}
            </div>
            <p className="mail-line" aria-live="polite">{whoLine(settings.messagesFrom, settings.publicName)}</p>
            {bad === 'who' && fault}
          </>
        ) : failed ? (
          <div role="alert" className="mail-acts mail-said--bad"><span>This setting did not load.</span><Button variant="secondary" onClick={retry} style={TALL}>{W.retry}</Button></div>
        ) : null}
      </Section>
      {settings?.accountId && (
        <Section part title={W.yourId}>
          <div className="mail-id">
            <span data-allow-copy className="mail-id__text">{settings.accountId}</span>
            <Button variant="secondary" onClick={copy} style={TALL}>{copied ? W.copied : W.copy}</Button>
          </div>
        </Section>
      )}
      {blocks.length > 0 && (
        <Section part title={W.blockedPeople}>
          <ul className="mail-blocks">
            {blocks.map((b) => (
              <li key={b.id}>
                <span>{b.name}</span>
                <Button variant="secondary" disabled={busy} aria-label={`${W.unblock} ${b.name}`} onClick={() => run('block', async () => { await onUnblock(b.id); usedTool('messages', 'unblocked'); })} style={TALL}>{W.unblock}</Button>
              </li>
            ))}
          </ul>
          {bad === 'block' && fault}
        </Section>
      )}
    </div>
  );
}
