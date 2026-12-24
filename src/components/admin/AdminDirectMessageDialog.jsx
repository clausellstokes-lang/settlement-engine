/** Direct operator notice composer for the selected redacted user record. */
import { useEffect, useId, useState } from 'react';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import { INK, MUTED, BODY, BORDER, CARD_HDR, sans, SP, FS, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

export const DIRECT_MESSAGE_TEMPLATES = Object.freeze({
  moderation_notice: {
    label: 'Moderation notice',
    messageClass: 'service',
    subject: 'A notice about your SettlementForge account',
    body: 'This notice is about something done from your SettlementForge account. If any of it is unclear, write to Support.',
  },
  report_outcome: {
    label: 'Report outcome',
    messageClass: 'service',
    subject: 'Update on a report',
    body: 'The report has been read, and this message says what was decided. To reply, write to Support.',
  },
  avatar_removed: {
    label: 'Profile image removed',
    messageClass: 'service',
    subject: 'Your profile image was removed',
    body: 'Your profile image was removed after a review. A circle with your initial stands in its place. If this is wrong, write to Support.',
  },
  display_name_reset: {
    label: 'Display name changed',
    messageClass: 'service',
    subject: 'Your display name was changed',
    body: 'Your display name was changed after a review. You can choose another in Account, under Profile. If this is wrong, write to Support.',
  },
  custom_service: {
    label: 'Service notice',
    messageClass: 'service',
    subject: 'A message from SettlementForge',
    body: '',
  },
  custom_announcement: {
    label: 'Product update',
    messageClass: 'announcement',
    subject: 'News from SettlementForge',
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

export default function AdminDirectMessageDialog({ open, recipientLabel, onCancel, onSend }) {
  const mobile = useIsMobile();
  const [template, setTemplate] = useState('moderation_notice');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const templateId = useId();
  const subjectId = useId();
  const bodyId = useId();
  const selectedTemplate = DIRECT_MESSAGE_TEMPLATES[template]
    || DIRECT_MESSAGE_TEMPLATES.moderation_notice;
  const messageClass = selectedTemplate.messageClass;

  useEffect(() => {
    if (!open) return;
    /* eslint-disable react-hooks/set-state-in-effect -- each opening is a fresh composer; reset stale draft state synchronously */
    const initial = DIRECT_MESSAGE_TEMPLATES.moderation_notice;
    setTemplate('moderation_notice');
    setSubject(initial.subject);
    setBody(initial.body);
    setBusy(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [open]);

  const selectTemplate = (key) => {
    const registeredKey = Object.prototype.hasOwnProperty.call(DIRECT_MESSAGE_TEMPLATES, key)
      ? key
      : 'custom_service';
    const next = DIRECT_MESSAGE_TEMPLATES[registeredKey];
    setTemplate(registeredKey);
    setSubject(next.subject);
    setBody(next.body);
  };

  const valid = subject.trim().length > 0 && body.trim().length > 0;

  return (
    <ConfirmDialog
      open={open}
      heading={`Send a message to ${recipientLabel || 'this person'}`}
      body="It stands in this person’s Messages and is emailed to them. A product update is emailed only if they turned on “Product updates”."
      tone="default"
      confirmLabel="Send message"
      confirmDisabled={!valid || busy}
      onCancel={() => { if (!busy) onCancel?.(); }}
      onConfirm={async () => {
        if (!valid || busy) return;
        setBusy(true);
        try {
          await onSend?.({
            messageClass,
            subject: subject.trim(),
            messageBody: body.trim(),
            messageTemplate: template,
          });
        } finally {
          setBusy(false);
        }
      }}
      extra={(
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, marginBottom: SP.md }}>
          {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id; nesting would break the composer layout */}
          <label htmlFor={templateId} style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700 }}>
            Kind of message
          </label>
          <select id={templateId} aria-label="Kind of message" value={template} onChange={(event) => selectTemplate(event.target.value)} style={fieldStyle}>
            {TEMPLATES_DRAWN.map(([key, value]) => (
              <option key={key} value={key}>{value.label}</option>
            ))}
          </select>

          {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id; nesting would break the composer layout */}
          <label htmlFor={subjectId} style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700 }}>
            Subject
          </label>
          <input id={subjectId} aria-label="Subject" maxLength={160} value={subject} onChange={(event) => setSubject(event.target.value)} style={fieldStyle} />

          {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id; nesting would break the composer layout */}
          <label htmlFor={bodyId} style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700 }}>
            Message
          </label>
          <textarea id={bodyId} aria-label="Message" maxLength={10000} rows={7} value={body} onChange={(event) => setBody(event.target.value)} style={{ ...fieldStyle, resize: 'vertical' }} />

          <div aria-label="Account preview" style={{ padding: SP.md, border: `1px solid ${BORDER}`, background: CARD_HDR }}>
            <div style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, textTransform: 'uppercase' }}>Account preview</div>
            <div style={{ marginTop: SP.xs, color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 700 }}>{subject || 'Subject'}</div>
            <div style={{ marginTop: SP.xs, color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{body || 'Message'}</div>
          </div>
        </div>
      )}
    />
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 176; at the end of the file, so no cited line moves

/** The template the box opens on first, then A to Z by label. */
const TEMPLATES_DRAWN = [['moderation_notice', DIRECT_MESSAGE_TEMPLATES.moderation_notice], ...orderByName(Object.entries(DIRECT_MESSAGE_TEMPLATES).filter(([key]) => key !== 'moderation_notice'), ([, value]) => value.label)];
