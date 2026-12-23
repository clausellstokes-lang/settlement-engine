import { useEffect, useRef, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import Section from '../AccountSection.jsx';
import { MAIL_WORDS as W } from '../../../copy/privateMessages.js';
import { usedTool } from '../../../lib/usage.js';
import { Choice, Said, TALL } from './MailParts.jsx';

/**
 * MailSettings: THE PAGE'S FOOT (MESSAGES 2): the one switch, for both directions; one's own account ID; the people blocked.
 * @param {{ settings: null|{ messagesOn: boolean, accountId: string }, failed: boolean, retry: () => void, onSwitch: (on: boolean) => Promise<void>,
 *   blocks: Array<{ id: string, name: string }>, onUnblock: (id: string) => Promise<void> }} props
 */
export default function MailSettings({ settings, failed, retry, onSwitch, blocks, onUnblock }) {
  const [copied, setCopied] = useState(false);
  const [bad, setBad] = useState(/** @type {null|'switch'|'block'} */ (null));
  const [busy, setBusy] = useState(false);
  const timer = useRef(/** @type {any} */ (undefined));
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = async (/** @type {'switch'|'block'} */ what, /** @type {() => Promise<void>} */ act) => {
    if (busy) return;
    setBusy(true);
    setBad(null);
    try { await act(); } catch (caught) {
      console.error('Messages, a setting:', caught);
      setBad(what);
    } finally { setBusy(false); }
  };
  const turn = async (/** @type {boolean} */ on) => { await onSwitch(on); usedTool('messages', on ? 'switched_on' : 'switched_off'); };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(settings?.accountId || '');
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch { /* the ID stands there to be selected by hand */ }
  };
  const fault = <Said said={{ words: W.notChanged, bad: true }} />;
  return (
    <div className="mail-foot">
      <Section part title={W.switchName}>
        {settings ? (
          <>
            <div role="group" aria-label={W.switchName} className="mail-choices">
              <Choice on={settings.messagesOn} onClick={() => { if (!settings.messagesOn) run('switch', () => turn(true)); }}>{W.yes}</Choice>
              <Choice on={!settings.messagesOn} onClick={() => { if (settings.messagesOn) run('switch', () => turn(false)); }}>{W.no}</Choice>
            </div>
            <p className="mail-line" aria-live="polite">{settings.messagesOn ? W.switchOn : W.switchOff}</p>
            {bad === 'switch' && fault}
          </>
        ) : failed ? (
          <div role="alert" className="mail-acts mail-said--bad"><span>{W.loadFailed}</span><Button variant="secondary" onClick={retry} style={TALL}>{W.retry}</Button></div>
        ) : null}
      </Section>
      {settings?.accountId && (
        <Section part title={W.yourId}>
          <div className="mail-id">
            <span data-allow-copy className="mail-id__text">{settings.accountId}</span>
            <Button variant="secondary" onClick={copy} style={TALL}>{copied ? W.copied : W.copy}</Button>
          </div>
          <p className="mail-line">{W.yourIdUse}</p>
        </Section>
      )}
      {blocks.length > 0 && (
        <Section part title={W.blockedPeople}>
          <ul className="mail-blocks">
            {blocks.map((b) => (
              <li key={b.id}>
                <span>{b.name}</span>
                <Button variant="secondary" disabled={busy} aria-label={`${W.unblock} ${b.name}`} onClick={() => run('block', () => onUnblock(b.id))} style={TALL}>{W.unblock}</Button>
              </li>
            ))}
          </ul>
          {bad === 'block' && fault}
        </Section>
      )}
    </div>
  );
}
