/**
 * FeedbackWidget.jsx — the floating in-app feedback affordance (Wave 4d owner
 * item). A labelled bottom-right button opens a small panel; a submission files
 * a support ticket through the SAME `support_messages` seam the Account support
 * form uses, tagged with the current generation-id spine id (generation_ref) so
 * an operator triaging in the Support queue sees WHICH generated settlement the
 * feedback was about.
 *
 * Contract:
 *   • category is 'other' — the 055 support_messages CHECK constraint allows
 *     general|billing|bug|account|gallery|feature|other (NOT a 'feedback' value),
 *     so general product feedback lands in 'other'. (Bug reports still route
 *     through the Account support form with a chosen category.)
 *   • generation_ref = the store's generationId (the deriveGenerationId spine id),
 *     best-effort — null when no settlement is active.
 *   • Signed-in users submit with their account email; anonymous visitors provide
 *     one. Fire-and-forget: a failure surfaces inline and never blocks the app.
 *
 * K1, A PAGE (POP-UPS 7, unit (5); the owner's order of 13:01:52 UTC on 2026-12-20, the sign-in the one pop-up kept):
 * this is the page of the view 'feedback' (`/feedback`, AppViews.jsx), reached by the footer's "Feedback & support"
 * link as the footer's other pages are. It draws the old corner panel's heading, fields and words in the page's own
 * sheet: no corner layer, no dialog, no torn paper, no Close (the way back is the page's). Self-contained (reads the
 * store, owns its submit state). Styling uses this tree's theme vocabulary only — no new raw colors.
 */
import { t } from '../copy/index.js';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { useStore } from '../store/index.js';
import { supabase, isConfigured } from '../lib/supabase.js';
import { deriveGenerationId } from '../lib/generationTelemetry.js';
import { INK, BODY, BORDER, sans, SP, FS, swatch } from './theme.js';
import Button from './primitives/Button.jsx';

export default function FeedbackWidget() {
  const auth = useStore(s => s.auth);
  const generationId = useStore(s => s.generationId);
  const lastSeed = useStore(s => s.lastSeed);
  const generatedAt = useStore(s => s.generatedAt);

  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);

  const reset = () => { setMessage(''); setEmail(''); setError(null); setSent(false); };

  const signedIn = Boolean(auth?.user);
  const effectiveEmail = signedIn ? (auth.user.email || '') : email.trim();
  const canSubmit = message.trim().length > 0 && effectiveEmail.length > 0 && !sending;

  // Best-effort generation context: the store-held spine id, else derive it from
  // the active seed + generatedAt (matches recordGenerationMilestone), else null.
  const generationRef = generationId
    || (lastSeed != null || generatedAt != null ? deriveGenerationId(lastSeed, generatedAt) : null);


  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSending(true);
    setError(null);
    try {
      // RULED-9 FW3: the sent line follows only a write that did not fail. With no
      // server set up there is no write, so the panel says the note was not sent.
      if (!isConfigured || !supabase) throw new Error('');
      const { error: insErr } = await supabase.from('support_messages').insert({
        user_id: auth?.user?.id || null,
        email: effectiveEmail,
        subject: 'Message from the Support page',
        message: message.trim(),
        category: 'other',
        generation_ref: generationRef,
      });
      if (insErr) throw insErr;
      setSent(true);
      setMessage('');
    } catch {
      setError(t('errors.feedbackSendFail'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading" style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
      <div className="sg-head">
        {/* K1: the panel's own name, now the page's heading */}
        <h1>Support</h1>
      </div>

      {sent ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP.sm, padding: SP.md }}>
          <Check size={28} color={swatch.success} />
          <div style={{ fontSize: FS.sm, color: BODY, textAlign: 'center', lineHeight: 1.5 }}>
            Message sent.
          </div>
          <Button variant="secondary" size="sm" onClick={reset}>Send another</Button>
        </div>
      ) : (
        <>
          {error && (
            <div role="alert" style={{ padding: `${SP.sm}px ${SP.md}px ${SP.sm}px ${SP.md + 3}px`, fontSize: FS.sm, color: swatch.danger }}>{/* on the paper (CARDS 2): no ground, no side bar; its 3 px join the left padding */}
              {error}
            </div>
          )}

          {!signedIn && (
            <label htmlFor="sf-feedback-email" style={{ display: 'flex', flexDirection: 'column', gap: SP.xs, fontFamily: sans, fontSize: FS['14'], color: INK }}>
            <span>Email</span>
            <input
              id="sf-feedback-email"
              aria-label="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{
                width: '100%', padding: `${SP.sm + 2}px ${SP.md}px`,
                border: `1px solid ${BORDER}`,
                fontSize: FS.sm, fontFamily: sans, outline: 'none', boxSizing: 'border-box',
              }}
            />
            </label>
          )}

          <label htmlFor="sf-feedback-message" style={{ display: 'flex', flexDirection: 'column', gap: SP.xs, fontFamily: sans, fontSize: FS['14'], color: INK }}>
          <span>Message</span>
          <textarea
            id="sf-feedback-message"
            aria-label="Message"
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={4}
            style={{
              width: '100%', padding: `${SP.sm + 2}px ${SP.md}px`,
              border: `1px solid ${BORDER}`,
              fontSize: FS.sm, fontFamily: sans, outline: 'none',
              resize: 'vertical', boxSizing: 'border-box',
            }}
          />
          </label>

          {generationRef && (
            <div style={{ fontSize: FS['14'], color: swatch['#6B5340'], lineHeight: 1.5 }}>
              Sent with a reference to the settlement you are viewing.
            </div>
          )}

          {/* Auto-ID (W2-a-REVISED): a signed-in submission carries the account's
              unique id (auth.user.id → the support_messages.user_id column, already
              on the payload above), disclosed in the same microcopy voice. Anonymous
              submitters send with just their email and no account id. */}
          {signedIn && (
            <div style={{ fontSize: FS['14'], color: swatch['#6B5340'], lineHeight: 1.5 }}>
              Sent with your account’s ID and email address.
            </div>
          )}

          <Button variant="primary" size="md" fullWidth busy={sending} disabled={!canSubmit} onClick={handleSubmit}>
            {sending ? 'Sending…' : 'Send'}
          </Button>
        </>
      )}
      </div>
    </div>
  );
}
