/**
 * Separate mass-message composer. Audience v1 is deliberately fixed to all;
 * queueing requires the exact SEND TO ALL two-key ceremony and creates a
 * five-minute cancel window on the server.
 */
import { useCallback, useEffect, useId, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import Button from '../primitives/Button.jsx';
import AdminTwoKeyDialog from './AdminTwoKeyDialog.jsx';
import { INK, MUTED, BODY, RED, BORDER, BORDER2, CARD_HDR, sans, SP, FS, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const BROADCAST_CONFIRMATION_PHRASE = 'SEND TO ALL';

const BROADCAST_TEMPLATES = Object.freeze({
  product_update: {
    label: 'Product update',
    messageClass: 'announcement',
    subject: 'News from SettlementForge',
    body: '',
  },
  service_notice: {
    label: 'Service notice',
    messageClass: 'service',
    subject: 'A service notice from SettlementForge',
    body: '',
  },
});

const fieldStyle = {
  padding: `${SP.sm}px ${SP.md}px`,
  border: `1px solid ${BORDER}`,
  background: swatch.white,
  color: INK,
  fontFamily: sans,
  fontSize: FS.sm,
};

async function callAdmin(body) {
  const { data, error } = await supabase.functions.invoke('admin-actions', { body });
  throwIfFailed(error || data?.error);
  return data;
}

function asBroadcasts(data) {
  return Array.isArray(data?.broadcasts) ? data.broadcasts : [];
}

function cancelSeconds(row, nowMs) {
  const at = Date.parse(row?.sendAfter || row?.send_after || '');
  if (!Number.isFinite(at)) return 0;
  return Math.max(0, Math.ceil((at - nowMs) / 1000));
}

function formatCountdown(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function AdminBroadcastPanel() {
  const mobile = useIsMobile();
  const [template, setTemplate] = useState('product_update');
  const [subject, setSubject] = useState('News from SettlementForge');
  const [body, setBody] = useState('');
  const [twoKey, setTwoKey] = useState(null);
  const [broadcasts, setBroadcasts] = useState(/** @type {any[]|null} */ (null)); // null until a reading went well
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const templateId = useId();
  const subjectId = useId();
  const bodyId = useId();
  const selectedTemplate = BROADCAST_TEMPLATES[template]
    || BROADCAST_TEMPLATES.product_update;
  const messageClass = selectedTemplate.messageClass;

  const refresh = useCallback(async () => {
    if (!supabase) return;
    try {
      const data = await callAdmin({ action: 'list_operator_broadcasts' });
      setBroadcasts(asBroadcasts(data));
    } catch (err) {
      setError(err?.message || 'The earlier messages did not load. Reload the page.');
    }
  }, []);

  // Mount-load mirrors the existing admin panels. refresh owns the async state
  // transition; this effect only starts that external request.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    refresh();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [refresh]);
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const chooseTemplate = (key) => {
    const registeredKey = Object.prototype.hasOwnProperty.call(BROADCAST_TEMPLATES, key)
      ? key
      : 'product_update';
    const next = BROADCAST_TEMPLATES[registeredKey];
    setTemplate(registeredKey);
    setSubject(next.subject);
    setBody(next.body);
  };

  const valid = subject.trim().length > 0 && body.trim().length > 0;

  const queue = () => {
    if (!valid) return;
    setTwoKey({
      title: 'Send this message to every account?',
      body: 'It goes out in five minutes. Until then you can cancel it on this page.',
      expectedText: BROADCAST_CONFIRMATION_PHRASE,
      confirmationLabel: `Type ${BROADCAST_CONFIRMATION_PHRASE} to confirm`,
      confirmationAriaLabel: `Type ${BROADCAST_CONFIRMATION_PHRASE} to confirm`,
      confirmLabel: 'Send to everyone',
    });
  };

  const cancel = async (messageId) => {
    setBusy(true); setError(null); setStatus(null);
    try {
      await callAdmin({ action: 'cancel_operator_broadcast', messageId });
      setStatus('The message is cancelled. Nobody received it.');
      await refresh();
    } catch (err) {
      setError(err?.message || 'The message was not cancelled. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Messages to everyone">
      <AdminTwoKeyDialog
        config={twoKey}
        onCancel={() => setTwoKey(null)}
        onConfirmed={async ({ typedText }) => {
          setBusy(true); setError(null); setStatus(null);
          try {
            const data = await callAdmin({
              action: 'queue_operator_broadcast',
              audience: 'all',
              messageClass,
              subject: subject.trim(),
              messageBody: body.trim(),
              messageTemplate: template,
              confirm: { typedBroadcastPhrase: typedText },
            });
            setTwoKey(null);
            const count = data?.audienceCount ?? data?.audience_count;
            setStatus(`The message goes to ${Number.isFinite(Number(count)) ? `${count} accounts` : 'every account'} in five minutes. Until then you can cancel it below.`);
            setBody('');
            await refresh();
          } catch (err) {
            // the open dialog prints what it is handed: the same line, never that the password was not checked
            const said = err?.message || 'The message was not sent. Try again.';
            setError(said);
            throw new Error(said, { cause: err });
          } finally {
            setBusy(false);
          }
        }}
      />

      <p style={{ margin: `0 0 ${SP.md}px`, color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.5 }}>
        Every account gets it in Account, under “Messages”. A product update is emailed only to people who turned on “Product updates”. A service notice is emailed to every account that is not banned or disabled.
      </p>

      {error && <p role="alert" style={{ color: RED, fontFamily: sans, fontSize: FS.sm }}>{error}</p>}
      {status && <p role="status" style={{ color: BODY, fontFamily: sans, fontSize: FS.sm }}>{status}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: SP.lg }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
          {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id; nesting would break the editor layout */}
          <label htmlFor={templateId} style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700 }}>Kind of message</label>
          <select id={templateId} aria-label="Kind of message" value={template} onChange={(event) => chooseTemplate(event.target.value)} style={fieldStyle}>
            {TEMPLATES_DRAWN.map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select>

          {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id; nesting would break the editor layout */}
          <label htmlFor={subjectId} style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700 }}>Subject</label>
          <input id={subjectId} aria-label="Subject" maxLength={160} value={subject} onChange={(event) => setSubject(event.target.value)} style={fieldStyle} />

          {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id; nesting would break the editor layout */}
          <label htmlFor={bodyId} style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700 }}>Message</label>
          <textarea id={bodyId} aria-label="Message" maxLength={10000} rows={9} value={body} onChange={(event) => setBody(event.target.value)} style={{ ...fieldStyle, resize: 'vertical' }} />

          <Button variant="danger" size="sm" disabled={!valid || busy} onClick={queue}>Send to everyone</Button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
          <div aria-label="Account preview" style={{ padding: SP.md, border: `1px solid ${BORDER}`, background: CARD_HDR }}>
            <div style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, textTransform: 'uppercase' }}>Account preview</div>
            <div style={{ marginTop: SP.xs, color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 700 }}>{subject || 'Subject'}</div>
            <div style={{ marginTop: SP.xs, color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{body || 'Message'}</div>
          </div>
          <div aria-label="Email preview" style={{ padding: SP.md, border: `1px solid ${BORDER}`, background: swatch.white }}>
            <div style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, textTransform: 'uppercase' }}>Email preview</div>
            <div style={{ marginTop: SP.xs, color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 700 }}>{subject || 'Subject'}</div>
            <div style={{ marginTop: SP.xs, color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
              {body || 'Message'}
              {messageClass === 'announcement' ? '\n\nThe email ends with a link to unsubscribe.' : ''}
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: SP.lg, paddingTop: SP.md, borderTop: `1px solid ${BORDER2}` }}>
        <div style={{ color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 700, marginBottom: SP.sm }}>The last 25 messages to everyone</div>
        {broadcasts === null ? null : broadcasts.length === 0 ? (
          <p style={{ margin: 0, color: MUTED, fontFamily: sans, fontSize: FS.sm }}>No message has gone to everyone yet.</p>
        ) : broadcasts.map((row) => {
          const id = row.id || row.messageId || row.message_id;
          const remaining = cancelSeconds(row, nowMs);
          const canceled = Boolean(row.canceledAt || row.canceled_at || row.status === 'canceled');
          return (
            <div key={id} style={{ display: 'flex', alignItems: 'center', gap: SP.md, padding: `${SP.sm}px 0`, borderTop: `1px solid ${BORDER2}` }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 700 }}>{row.subject || 'Message'}</div>
                <div style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) }}>
                  {canceled ? 'Cancelled' : remaining > 0 ? `Goes out in ${formatCountdown(remaining)}` : row.status === 'sent' ? 'Sent' : 'Being sent'}
                </div>
              </div>
              {!canceled && remaining > 0 && <Button variant="secondary" size="sm" disabled={busy} onClick={() => cancel(id)}>Cancel</Button>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 176; at the end of the file, so no cited line moves
import { throwIfFailed } from './failedCall.js';

/** The template the box opens on first, then A to Z by label. */
const TEMPLATES_DRAWN = [['product_update', BROADCAST_TEMPLATES.product_update], ...orderByName(Object.entries(BROADCAST_TEMPLATES).filter(([key]) => key !== 'product_update'), ([, value]) => value.label)];
